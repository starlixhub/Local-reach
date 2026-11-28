"""
Lambda handler for GET /match?brief_id=...
F2: Deterministic match in seconds
"""
import json
import os
try:
    from db import response, get_dynamo_resource
    from creator import load_seed_creators, _MEMORY_CREATORS
    from brief import _MEMORY_BRIEFS
except ImportError:
    from .db import response, get_dynamo_resource
    from .creator import load_seed_creators, _MEMORY_CREATORS
    from .brief import _MEMORY_BRIEFS

# City state mappings for nearby relaxation (§6 F2)
CITY_STATE_MAP = {
    "Mumbai": "MH",
    "Pune": "MH",
    "Nagpur": "MH",
    "Nashik": "MH",
    "Aurangabad (Chhatrapati Sambhajinagar)": "MH",
    "Kolhapur": "MH"
}

def load_rate_table():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    path = os.path.join(current_dir, "..", "seed", "rate-table.json")
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}

def calculate_rate(creator, deliverable_type, rate_table):
    followers = creator.get("followers", 2000)
    category = creator.get("category", "Food")
    engagement = creator.get("engagement_rate", 3.0)

    # Base rate by tier
    if followers <= 10000:
        base = rate_table.get("tiers", {}).get("nano", {}).get("reel_base", 1000) if deliverable_type == "Reel" else rate_table.get("tiers", {}).get("nano", {}).get("story_base", 400)
    else:
        base = rate_table.get("tiers", {}).get("micro", {}).get("reel_base", 2000) if deliverable_type == "Reel" else rate_table.get("tiers", {}).get("micro", {}).get("story_base", 800)

    # Category multiplier
    cat_mul = rate_table.get("category_multipliers", {}).get(category, 1.0)

    # Engagement multiplier
    eng_mul = 1.0
    for rule in rate_table.get("engagement_multipliers", []):
        min_v = rule.get("min")
        max_v = rule.get("max")
        if min_v is not None and max_v is not None:
            if min_v <= engagement < max_v:
                eng_mul = rule.get("multiplier", 1.0)
                break
        elif min_v is not None:
            if engagement >= min_v:
                eng_mul = rule.get("multiplier", 1.0)
                break
        elif max_v is not None:
            if engagement < max_v:
                eng_mul = rule.get("multiplier", 1.0)
                break

    calculated = int(round(base * cat_mul * eng_mul))
    # Round to nearest 50
    return max(500, (calculated // 50) * 50)

def lambda_handler(event, context):
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "GET")
    
    if http_method == "OPTIONS":
        return response(200, {"message": "OK"})

    params = event.get("queryStringParameters") or {}
    brief_id = params.get("brief_id")

    if not brief_id:
        return response(400, {"error": "Missing required query parameter: brief_id"})

    brief = get_brief_data(brief_id)
    if not brief:
        return response(404, {"error": f"Brief '{brief_id}' not found."})

    match_result = execute_matching(brief)
    return response(200, match_result)

def get_brief_data(brief_id):
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            table_name = os.environ.get("BRIEFS_TABLE", "briefs")
            table = dynamo.Table(table_name)
            res = table.get_item(Key={"brief_id": brief_id})
            if "Item" in res:
                return res["Item"]
        except Exception:
            pass

    return _MEMORY_BRIEFS.get(brief_id)

def get_all_creators():
    dynamo = get_dynamo_resource()
    creators = []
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
    return creators

def execute_matching(brief):
    target_city = brief.get("city")
    target_lang = brief.get("language")
    target_cat = brief.get("category")
    budget = int(brief.get("budget", 5000))
    deliverable = brief.get("deliverable_type", "Reel")
    target_state = CITY_STATE_MAP.get(target_city, "")

    all_creators = get_all_creators()
    rate_table = load_rate_table()

    # Partition candidates by tiers of match per §6 F2
    exact_matches = []
    stage_a = [] # same city + language, any category
    stage_b = [] # same language + category, nearby city (same state)
    stage_c = [] # same language, any city
    other_pool = [] # all remaining

    for c in all_creators:
        c_city = c.get("city")
        c_lang = c.get("language")
        c_cat = c.get("category")
        c_state = CITY_STATE_MAP.get(c_city, "")

        if c_city == target_city and c_lang == target_lang and c_cat == target_cat:
            c_copy = dict(c)
            c_copy["match_type"] = "Exact match"
            c_copy["match_reason"] = f"Exact match: {c_city} · {c_lang} · {c_cat}"
            exact_matches.append(c_copy)
        elif c_city == target_city and c_lang == target_lang:
            c_copy = dict(c)
            c_copy["match_type"] = "Nearby match"
            c_copy["match_reason"] = f"City match: {c_city} ({c_lang}) · local audience"
            stage_a.append(c_copy)
        elif c_lang == target_lang and c_cat == target_cat and c_state == target_state and c_state != "":
            c_copy = dict(c)
            c_copy["match_type"] = "Nearby match"
            c_copy["match_reason"] = f"Regional match: {c_state} ({c_lang}) · {c_cat}"
            stage_b.append(c_copy)
        elif c_lang == target_lang:
            c_copy = dict(c)
            c_copy["match_type"] = "Nearby match"
            c_copy["match_reason"] = f"Language match: {c_lang} creator community"
            stage_c.append(c_copy)
        else:
            c_copy = dict(c)
            c_copy["match_type"] = "Broader match"
            c_copy["match_reason"] = f"Cross-region creator"
            other_pool.append(c_copy)

    # Sort each tier: engagement_rate desc, then followers asc
    def sort_key(cr):
        eng = float(cr.get("engagement_rate", 0))
        foll = int(cr.get("followers", 0))
        return (-eng, foll)

    exact_matches.sort(key=sort_key)
    stage_a.sort(key=sort_key)
    stage_b.sort(key=sort_key)
    stage_c.sort(key=sort_key)
    other_pool.sort(key=sort_key)

    candidates = exact_matches + stage_a + stage_b + stage_c + other_pool

    # Attach calculated rate
    for c in candidates:
        if deliverable == "Reel" and c.get("rate_reel"):
            c["calculated_rate"] = int(c["rate_reel"])
        elif deliverable == "Story" and c.get("rate_story"):
            c["calculated_rate"] = int(c["rate_story"])
        else:
            c["calculated_rate"] = calculate_rate(c, deliverable, rate_table)

    if not candidates:
        return {
            "brief_id": brief.get("brief_id"),
            "shop_name": brief.get("shop_name"),
            "budget": budget,
            "deliverable": deliverable,
            "creators": [],
            "total_cost": 0,
            "count": 0,
            "empty_state_message": f"No creators yet in {target_city}/{target_lang}. Be the first shop to invite creators — share this link."
        }

    # Select top 5 creators and ensure total cost <= budget
    selected = candidates[:5]

    # If total exceeds budget: drop most expensive creator and replace with next cheapest until fits or only 3 remain
    available_backup = candidates[5:]

    while len(selected) >= 3 and sum(c["calculated_rate"] for c in selected) > budget:
        # Find index of most expensive in selected
        max_idx = max(range(len(selected)), key=lambda i: selected[i]["calculated_rate"])
        current_sum = sum(c["calculated_rate"] for c in selected)
        
        # Look for cheaper replacement in backup
        replacement_found = False
        for b_idx, backup in enumerate(available_backup):
            if backup["calculated_rate"] < selected[max_idx]["calculated_rate"]:
                if current_sum - selected[max_idx]["calculated_rate"] + backup["calculated_rate"] <= budget:
                    selected[max_idx] = backup
                    available_backup.pop(b_idx)
                    replacement_found = True
                    break

        if not replacement_found:
            # If no replacement fits or backup empty, drop if still > 3
            if len(selected) > 3:
                selected.pop(max_idx)
            else:
                break

    total_cost = sum(c["calculated_rate"] for c in selected)
    summary_message = f"{len(selected)} creators fit your Rs {budget:,} budget"

    return {
        "brief_id": brief.get("brief_id"),
        "shop_name": brief.get("shop_name"),
        "city": target_city,
        "language": target_lang,
        "category": target_cat,
        "deliverable": deliverable,
        "budget": budget,
        "total_cost": total_cost,
        "count": len(selected),
        "summary": summary_message,
        "creators": selected
    }
