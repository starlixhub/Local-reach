"""
Lambda handler for POST /briefs and GET /briefs/{id}
F1: Shop Brief — 1 minute
"""
import json
import uuid
from datetime import datetime, timezone
import os

try:
    from db import response, get_dynamo_resource
except ImportError:
    from .db import response, get_dynamo_resource

VALID_CITIES = ["Indore", "Coimbatore", "Guwahati", "Nagpur", "Jaipur", "Lucknow"]
VALID_LANGUAGES = ["Hindi", "Tamil", "Marathi", "Bengali", "Kannada", "Telugu", "English"]
VALID_CATEGORIES = ["Food", "Fashion", "Local Services", "Education", "Grocery / Daily Needs", "Salon / Beauty"]
VALID_DELIVERABLES = ["Reel", "Story", "WhatsApp video"]

# In-memory store fallback when running without live DynamoDB
_MEMORY_BRIEFS = {}

def lambda_handler(event, context):
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "POST")
    
    if http_method == "OPTIONS":
        return response(200, {"message": "OK"})

    if http_method == "POST":
        return create_brief(event)
    elif http_method == "GET":
        return get_brief(event)
    else:
        return response(405, {"error": f"Method {http_method} not allowed"})

def create_brief(event):
    try:
        body = json.loads(event.get("body", "{}") or "{}")
    except Exception:
        return response(400, {"error": "Invalid JSON in request body."})

    shop_name = body.get("shop_name", "").strip()
    city = body.get("city", "").strip()
    language = body.get("language", "").strip()
    category = body.get("category", "").strip()
    budget = body.get("budget")
    deliverable_type = body.get("deliverable_type", "Reel").strip()
    date_needed = body.get("date_needed", "").strip()
    offer = body.get("offer", "").strip()
    phone = body.get("phone", "").strip()

    # Validation
    if not shop_name:
        return response(400, {"error": "Shop name is required."})
    if not city or city not in VALID_CITIES:
        return response(400, {"error": f"City must be one of {VALID_CITIES}."})
    if not language or language not in VALID_LANGUAGES:
        return response(400, {"error": f"Language must be one of {VALID_LANGUAGES}."})
    if not category or category not in VALID_CATEGORIES:
        return response(400, {"error": f"Category must be one of {VALID_CATEGORIES}."})
    
    try:
        budget = int(budget)
    except (ValueError, TypeError):
        return response(400, {"error": "Budget must be a valid number."})

    if budget < 2000:
        return response(400, {"error": "Minimum budget is Rs 2,000."})
    
    if deliverable_type not in VALID_DELIVERABLES:
        deliverable_type = "Reel"

    brief_id = f"br_{uuid.uuid4().hex[:12]}"
    created_at = datetime.now(timezone.utc).isoformat()

    brief_item = {
        "brief_id": brief_id,
        "shop_name": shop_name,
        "city": city,
        "language": language,
        "category": category,
        "budget": budget,
        "deliverable_type": deliverable_type,
        "date_needed": date_needed,
        "offer": offer,
        "phone": phone,
        "created_at": created_at,
        "status": "active"
    }

    # Save to DynamoDB or memory fallback
    saved = False
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            table_name = os.environ.get("BRIEFS_TABLE", "briefs")
            table = dynamo.Table(table_name)
            table.put_item(Item=brief_item)
            saved = True
        except Exception:
            saved = False

    if not saved:
        _MEMORY_BRIEFS[brief_id] = brief_item

    return response(201, {
        "brief_id": brief_id,
        "match_url": f"/match?brief_id={brief_id}",
        "brief": brief_item
    })

def get_brief(event):
    params = event.get("queryStringParameters") or {}
    brief_id = params.get("brief_id")
    if not brief_id:
        path_params = event.get("pathParameters") or {}
        brief_id = path_params.get("brief_id")

    if not brief_id:
        return response(400, {"error": "brief_id parameter is required."})

    brief_item = None
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            table_name = os.environ.get("BRIEFS_TABLE", "briefs")
            table = dynamo.Table(table_name)
            res = table.get_item(Key={"brief_id": brief_id})
            brief_item = res.get("Item")
        except Exception:
            pass

    if not brief_item:
        brief_item = _MEMORY_BRIEFS.get(brief_id)

    if not brief_item:
        return response(404, {"error": f"Brief with id '{brief_id}' not found."})

    return response(200, brief_item)
