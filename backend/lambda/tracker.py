"""
Lambda handler for GET /tracker?phone=...
F5: Tracker without login
Summary row: Total budget, Spent, Paid, Pending, Posted count.
"""
import os
try:
    from db import response, get_dynamo_resource
    from dealpack import _MEMORY_DEALS
    from brief import _MEMORY_BRIEFS
except ImportError:
    from .db import response, get_dynamo_resource
    from .dealpack import _MEMORY_DEALS
    from .brief import _MEMORY_BRIEFS

def lambda_handler(event, context):
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "GET")

    if http_method == "OPTIONS":
        return response(200, {"message": "OK"})

    params = event.get("queryStringParameters") or {}
    phone = (params.get("phone") or "").strip()

    if not phone:
        return response(400, {"error": "Query parameter 'phone' is required."})

    dynamo = get_dynamo_resource()
    all_deals = []

    if dynamo:
        try:
            d_table = dynamo.Table(os.environ.get("DEALS_TABLE", "deals"))
            res = d_table.scan()
            all_deals = res.get("Items", [])
        except Exception:
            all_deals = []

    if not all_deals:
        all_deals = list(_MEMORY_DEALS.values())

    # Filter deals associated with this phone number (or matching shop briefs)
    # Also clean phone for robust matching (e.g. stripping spaces, dashes, +91)
    def clean_phone(p):
        return "".join(c for c in p if c.isdigit())[-10:]

    target_digits = clean_phone(phone)
    user_deals = [
        d for d in all_deals 
        if clean_phone(str(d.get("phone", ""))) == target_digits or clean_phone(str(phone)) in clean_phone(str(d.get("phone", "")))
    ]

    # If no deals yet matching phone, also check if there is an active brief with this phone
    brief_budget = 0
    shop_name = "My Shop"
    if dynamo:
        try:
            b_table = dynamo.Table(os.environ.get("BRIEFS_TABLE", "briefs"))
            res = b_table.scan()
            for b in res.get("Items", []):
                if clean_phone(str(b.get("phone", ""))) == target_digits:
                    brief_budget = max(brief_budget, int(b.get("budget", 0)))
                    shop_name = b.get("shop_name", shop_name)
        except Exception:
            pass

    if brief_budget == 0:
        for b in _MEMORY_BRIEFS.values():
            if clean_phone(str(b.get("phone", ""))) == target_digits:
                brief_budget = max(brief_budget, int(b.get("budget", 0)))
                shop_name = b.get("shop_name", shop_name)

    # Compute Summary row
    # Total budget, Spent, Paid, Pending, Posted count
    total_spent = sum(int(d.get("rate", 0)) for d in user_deals)
    if brief_budget == 0:
        brief_budget = max(5000, total_spent)

    total_paid = sum(int(d.get("rate", 0)) for d in user_deals if d.get("paid") is True or d.get("status") == "paid")
    total_pending = total_spent - total_paid
    posted_count = sum(1 for d in user_deals if d.get("status") in ["posted", "paid"])

    summary = {
        "total_budget": brief_budget,
        "spent": total_spent,
        "paid": total_paid,
        "pending": total_pending,
        "posted_count": posted_count,
        "deals_count": len(user_deals)
    }

    return response(200, {
        "phone": phone,
        "shop_name": shop_name,
        "summary": summary,
        "deals": user_deals
    })
