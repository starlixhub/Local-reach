"""
Lambda handler for POST /creators and GET /creators
F4: Creator Register — 1 minute
"""
import json
import uuid
import os
from datetime import datetime, timezone

try:
    from db import response, get_dynamo_resource
except ImportError:
    from .db import response, get_dynamo_resource

VALID_CITIES = [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Aurangabad (Chhatrapati Sambhajinagar)",
    "Kolhapur"
]
VALID_LANGUAGES = ["Marathi", "Hindi", "English"]
VALID_CATEGORIES = ["Food", "Fashion", "Local Services", "Education", "Grocery / Daily Needs", "Salon / Beauty"]

_MEMORY_CREATORS = []

def load_seed_creators():
    global _MEMORY_CREATORS
    if not _MEMORY_CREATORS:
        current_dir = os.path.dirname(os.path.abspath(__file__))
        seed_path = os.path.join(current_dir, "..", "seed", "creators.json")
        if os.path.exists(seed_path):
            with open(seed_path, "r", encoding="utf-8") as f:
                _MEMORY_CREATORS = json.load(f)
    return _MEMORY_CREATORS

def lambda_handler(event, context):
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "GET")
    
    if http_method == "OPTIONS":
        return response(200, {"message": "OK"})

    if http_method == "POST":
        return register_creator(event)
    elif http_method == "GET":
        return list_creators(event)
    else:
        return response(405, {"error": f"Method {http_method} not allowed"})

def register_creator(event):
    try:
        body = json.loads(event.get("body", "{}") or "{}")
    except Exception:
        return response(400, {"error": "Invalid JSON payload."})

    name = str(body.get("name", "")).strip()[:80]
    handle = str(body.get("handle", "")).strip()[:60]
    phone = str(body.get("phone", "")).strip()[:15]
    city = str(body.get("city", "")).strip()
    language = str(body.get("language", "")).strip()
    category = str(body.get("category", "")).strip()
    platform = str(body.get("platform", "Instagram")).strip()[:30]
    followers = body.get("followers")
    engagement_rate = body.get("engagement_rate")
    rate_reel = body.get("rate_reel")
    bio = str(body.get("bio", "")).strip()[:200]

    if not name or not handle:
        return response(400, {"error": "Name and social handle are required."})
    if not city or city not in VALID_CITIES:
        return response(400, {"error": f"City must be one of {VALID_CITIES}."})
    if not language or language not in VALID_LANGUAGES:
        return response(400, {"error": f"Language must be one of {VALID_LANGUAGES}."})
    if not category or category not in VALID_CATEGORIES:
        return response(400, {"error": f"Category must be one of {VALID_CATEGORIES}."})
    
    try:
        followers = int(followers)
    except (ValueError, TypeError):
        return response(400, {"error": "Followers must be a number."})

    if followers < 1000 or followers > 100000:
        return response(400, {"error": "Followers must be between 1,000 and 100,000 (Nano/Micro)."})

    try:
        engagement_rate = float(engagement_rate) if engagement_rate is not None else 3.5
    except (ValueError, TypeError):
        engagement_rate = 3.5

    # Compute default rates if not specified
    if not rate_reel:
        rate_reel = 1000 if followers <= 10000 else 2000
    else:
        try:
            rate_reel = int(rate_reel)
        except (ValueError, TypeError):
            rate_reel = 1000

    rate_story = int(rate_reel * 0.4)

    creator_id = f"cr_{uuid.uuid4().hex[:10]}"
    created_at = datetime.now(timezone.utc).isoformat()

    new_creator = {
        "creator_id": creator_id,
        "name": name,
        "handle": handle if handle.startswith("@") else f"@{handle}",
        "phone": phone,
        "city": city,
        "language": language,
        "category": category,
        "platform": platform or "Instagram",
        "followers": followers,
        "engagement_rate": engagement_rate,
        "rate_reel": rate_reel,
        "rate_story": rate_story,
        "bio": bio or f"Content creator based in {city}",
        "created_at": created_at,
        "source": "registered"
    }

    # Save to DynamoDB
    saved = False
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            table_name = os.environ.get("CREATORS_TABLE", "creators")
            table = dynamo.Table(table_name)
            table.put_item(Item=new_creator)
            saved = True
        except Exception:
            saved = False

    # Also keep in memory
    load_seed_creators()
    _MEMORY_CREATORS.insert(0, new_creator)

    return response(201, {
        "creator_id": creator_id,
        "confirmation": "You're live! You will now appear in local shop matches.",
        "creator": new_creator
    })

def list_creators(event):
    params = event.get("queryStringParameters") or {}
    city = params.get("city")
    language = params.get("language")
    category = params.get("category")

    creators = []
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            table_name = os.environ.get("CREATORS_TABLE", "creators")
            table = dynamo.Table(table_name)
            res = table.scan()
            creators = res.get("Items", [])
        except Exception:
            creators = []

    if not creators:
        creators = load_seed_creators()

    if city:
        creators = [c for c in creators if c.get("city", "").lower() == city.lower()]
    if language:
        creators = [c for c in creators if c.get("language", "").lower() == language.lower()]
    if category:
        creators = [c for c in creators if c.get("category", "").lower() == category.lower()]

    # Mask phone numbers in public creator directory responses
    safe_creators = []
    for c in creators:
        c_copy = dict(c)
        if c_copy.get("phone"):
            raw_p = str(c_copy["phone"])
            c_copy["phone"] = (raw_p[:-4] + "****") if len(raw_p) >= 4 else "****"
        safe_creators.append(c_copy)

    return response(200, {
        "count": len(safe_creators),
        "creators": safe_creators
    })
