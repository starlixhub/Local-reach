"""
Lambda handler for POST /deals
F3: Ready DM + Deal Pack PDF generation
No Bedrock/Translate yet — pure deterministic templates per §6 F3.
"""
import json
import uuid
import os
from datetime import datetime, timezone

try:
    from db import response, get_dynamo_resource
    from brief import _MEMORY_BRIEFS
    from creator import load_seed_creators, _MEMORY_CREATORS
except ImportError:
    from .db import response, get_dynamo_resource
    from .brief import _MEMORY_BRIEFS
    from .creator import load_seed_creators, _MEMORY_CREATORS

_MEMORY_DEALS = {}

DM_TEMPLATES = {
    "Hindi": (
        "नमस्ते {creator_name}! 🙏\n\n"
        "मैं {shop_name} ({city}) से बात कर रहा हूँ। हमें आपका काम और कंटेंट बहुत पसंद आया।\n"
        "हम अपने ब्रांड के प्रचार के लिए आपके साथ 1 {deliverable} का कोलैबोरेशन करना चाहते हैं।\n\n"
        "💰 हमारा बजट: ₹{rate} (50% काम शुरू होने पर, 50% पोस्ट होने पर)\n"
        "🎁 अतिरिक्त लाभ: {offer}\n"
        "📅 अपेक्षित दिनांक: {date_needed}\n\n"
        "शर्तें और ASCI गाइडलाइन्स का पूरा विवरण हमारे रेडी डील पैक में है। क्या आप इस कोलैबोरेशन के लिए उपलब्ध हैं?\n"
        "जवाब दें, धन्यवाद!"
    ),
    "Tamil": (
        "வணக்கம் {creator_name}! 🙏\n\n"
        "நாங்கள் {shop_name} ({city}) இலிருந்து தொடர்பு கொள்கிறோம். உங்கள் உள்ளடக்கம் எங்களுக்கு மிகவும் பிடித்துள்ளது.\n"
        "எங்கள் கடைக்காக உங்களுடன் 1 {deliverable} ஒத்துழைப்பு செய்ய விரும்புகிறோம்.\n\n"
        "💰 கட்டணம்: ₹{rate} (50% முன்பணம், 50% பதிவிட்ட பிறகு)\n"
        "🎁 சலுகை: {offer}\n"
        "📅 தேதி: {date_needed}\n\n"
        "நீங்கள் இதற்கு ஆர்வமாக உள்ளீர்களா? தயவுசெய்து தெரிவிக்கவும்!"
    ),
    "Marathi": (
        "नमस्कार {creator_name}! 🙏\n\n"
        "मी {shop_name} ({city}) कडून बोलत आहे. तुमचे व्हिडिओ आणि रील्स आम्हाला खूप आवडले.\n"
        "आम्हाला आमच्या दुकानासाठी आपल्यासोबत 1 {deliverable} चे कोलॅबोरेशन करायचे आहे.\n\n"
        "💰 मानधन: ₹{rate} (50% ॲडव्हान्स, 50% पोस्ट केल्यानंतर)\n"
        "🎁 विशेष ऑफर: {offer}\n"
        "📅 तारीख: {date_needed}\n\n"
        "सर्व नियम ASCI नुसार पारदर्शक असतील. आपण यासाठी इच्छुक आहात का? नक्की कळवा!"
    ),
    "English": (
        "Hello {creator_name}! 👋\n\n"
        "We are reaching out from {shop_name} based in {city}. We love your authentic local content!\n"
        "We would love to partner with you for 1 {deliverable}.\n\n"
        "💰 Agreed Compensation: ₹{rate} (Standard 50% advance / 50% upon posting terms)\n"
        "🎁 Shop Perks: {offer}\n"
        "📅 Deliverable Date: {date_needed}\n\n"
        "Full transparent deal terms (usage rights, ASCI disclosure) are attached. Are you available for this collaboration?\n"
        "Looking forward to hearing from you!"
    )
}

def generate_dm_text(language, shop_name, creator_name, city, deliverable, rate, offer, date_needed):
    template = DM_TEMPLATES.get(language, DM_TEMPLATES["English"])
    regional = template.format(
        creator_name=creator_name,
        shop_name=shop_name,
        city=city,
        deliverable=deliverable,
        rate=f"{rate:,}",
        offer=offer or "Complimentary shop goodies/experience",
        date_needed=date_needed or "Within 7-10 days"
    )

    english_backup = DM_TEMPLATES["English"].format(
        creator_name=creator_name,
        shop_name=shop_name,
        city=city,
        deliverable=deliverable,
        rate=f"{rate:,}",
        offer=offer or "Complimentary shop goodies/experience",
        date_needed=date_needed or "Within 7-10 days"
    )

    if language == "English":
        return english_backup
    
    return f"{regional}\n\n--- [English Translation] ---\n{english_backup}"

def generate_deal_pack_data(deal_id, brief, creator, rate):
    return {
        "deal_id": deal_id,
        "brief_id": brief.get("brief_id"),
        "created_at": datetime.now(timezone.utc).strftime("%d %b %Y, %H:%M UTC"),
        "shop": {
            "name": brief.get("shop_name"),
            "city": brief.get("city"),
            "phone": brief.get("phone", "N/A"),
            "offer": brief.get("offer", "None")
        },
        "creator": {
            "name": creator.get("name"),
            "handle": creator.get("handle"),
            "city": creator.get("city"),
            "followers": creator.get("followers")
        },
        "deliverable": brief.get("deliverable_type", "Reel"),
        "date_needed": brief.get("date_needed") or "Within 7 days of confirmation",
        "total_amount": rate,
        "payment_terms": "50% advance upon concept approval, 50% balance within 24 hours of live link verification.",
        "usage_rights": "Shop retains digital non-exclusive organic reposting rights for 180 days with original creator tag.",
        "asci_disclosure": "Mandatory #Ad or #Collab tag in the caption and visual disclosure within first 3 seconds per ASCI influencer guidelines.",
        "red_flag_checks": [
            "No derogatory or defamatory content",
            "No copyright-infringing background music outside approved Instagram/YouTube audio library",
            "Honest representation of product/experience without unverifiable claims"
        ]
    }

def lambda_handler(event, context):
    http_method = event.get("httpMethod") or event.get("requestContext", {}).get("http", {}).get("method", "POST")

    if http_method == "OPTIONS":
        return response(200, {"message": "OK"})

    if http_method == "POST":
        return create_deal(event)
    elif http_method == "PATCH":
        return update_deal(event)
    else:
        return response(405, {"error": f"Method {http_method} not allowed"})

def create_deal(event):
    try:
        body = json.loads(event.get("body", "{}") or "{}")
    except Exception:
        return response(400, {"error": "Invalid JSON body."})

    brief_id = body.get("brief_id")
    creator_id = body.get("creator_id")
    rate = body.get("rate")

    if not brief_id or not creator_id:
        return response(400, {"error": "Both brief_id and creator_id are required."})

    # Retrieve brief
    brief = None
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            b_table = dynamo.Table(os.environ.get("BRIEFS_TABLE", "briefs"))
            res = b_table.get_item(Key={"brief_id": brief_id})
            brief = res.get("Item")
        except Exception:
            pass

    if not brief:
        brief = _MEMORY_BRIEFS.get(brief_id)

    if not brief:
        # Synthesize fallback for demo resilience
        brief = {
            "brief_id": brief_id,
            "shop_name": body.get("shop_name", "Local Shop"),
            "city": body.get("city", "Indore"),
            "language": body.get("language", "Hindi"),
            "category": body.get("category", "Food"),
            "deliverable_type": body.get("deliverable_type", "Reel"),
            "phone": body.get("phone", "9826012345"),
            "offer": body.get("offer", "Complimentary gift pack"),
            "date_needed": body.get("date_needed", "Within 7 days")
        }

    # Retrieve creator
    creator = None
    if dynamo:
        try:
            c_table = dynamo.Table(os.environ.get("CREATORS_TABLE", "creators"))
            res = c_table.get_item(Key={"creator_id": creator_id})
            creator = res.get("Item")
        except Exception:
            pass

    if not creator:
        all_creators = load_seed_creators() + _MEMORY_CREATORS
        for c in all_creators:
            if c.get("creator_id") == creator_id:
                creator = c
                break

    if not creator:
        creator = {
            "creator_id": creator_id,
            "name": body.get("creator_name", "Creator"),
            "handle": body.get("creator_handle", "@creator"),
            "city": brief.get("city", "Indore"),
            "followers": 3000
        }

    deliverable = brief.get("deliverable_type", "Reel")
    if not rate:
        rate = creator.get("rate_reel", 1000) if deliverable == "Reel" else creator.get("rate_story", 400)
    rate = int(rate)

    deal_id = f"dl_{uuid.uuid4().hex[:12]}"
    now_iso = datetime.now(timezone.utc).isoformat()

    dm_text = generate_dm_text(
        language=brief.get("language", "Hindi"),
        shop_name=brief.get("shop_name"),
        creator_name=creator.get("name"),
        city=brief.get("city"),
        deliverable=deliverable,
        rate=rate,
        offer=brief.get("offer"),
        date_needed=brief.get("date_needed")
    )

    deal_pack = generate_deal_pack_data(deal_id, brief, creator, rate)

    # In production AWS, upload PDF bytes to S3 and generate presigned URL.
    # Deal pack S3 key:
    s3_key = f"dealpacks/{deal_id}.json"
    pdf_url = f"/api/dealpack-download/{deal_id}" # Presigned URL placeholder / endpoint

    deal_item = {
        "deal_id": deal_id,
        "brief_id": brief_id,
        "creator_id": creator_id,
        "shop_name": brief.get("shop_name"),
        "creator_name": creator.get("name"),
        "creator_handle": creator.get("handle"),
        "rate": rate,
        "deliverable": deliverable,
        "date": brief.get("date_needed", "Within 7 days"),
        "status": "contacted",
        "proof_link": "",
        "paid": False,
        "dm_text": dm_text,
        "deal_pack_s3_key": s3_key,
        "deal_pack_data": deal_pack,
        "phone": brief.get("phone", ""),
        "created_at": now_iso,
        "updated_at": now_iso
    }

    saved = False
    if dynamo:
        try:
            d_table = dynamo.Table(os.environ.get("DEALS_TABLE", "deals"))
            d_table.put_item(Item=deal_item)
            saved = True
        except Exception:
            saved = False

    _MEMORY_DEALS[deal_id] = deal_item

    return response(201, {
        "deal_id": deal_id,
        "dm_text": dm_text,
        "deal_pack_pdf_url": pdf_url,
        "deal_pack_data": deal_pack,
        "deal": deal_item
    })

def update_deal(event):
    path_params = event.get("pathParameters") or {}
    deal_id = path_params.get("deal_id")
    if not deal_id:
        # Check query parameters
        params = event.get("queryStringParameters") or {}
        deal_id = params.get("deal_id")

    if not deal_id:
        return response(400, {"error": "deal_id is required."})

    try:
        body = json.loads(event.get("body", "{}") or "{}")
    except Exception:
        return response(400, {"error": "Invalid JSON body."})

    deal = _MEMORY_DEALS.get(deal_id)
    dynamo = get_dynamo_resource()
    if dynamo:
        try:
            d_table = dynamo.Table(os.environ.get("DEALS_TABLE", "deals"))
            res = d_table.get_item(Key={"deal_id": deal_id})
            if "Item" in res:
                deal = res["Item"]
        except Exception:
            pass

    if not deal:
        return response(404, {"error": f"Deal '{deal_id}' not found."})

    status = body.get("status")
    proof_link = body.get("proof_link")
    paid = body.get("paid")

    if status:
        deal["status"] = status
    if proof_link is not None:
        deal["proof_link"] = proof_link
    if paid is not None:
        deal["paid"] = bool(paid)
        if deal["paid"] and deal.get("status") != "paid":
            deal["status"] = "paid"

    deal["updated_at"] = datetime.now(timezone.utc).isoformat()

    if dynamo:
        try:
            d_table = dynamo.Table(os.environ.get("DEALS_TABLE", "deals"))
            d_table.put_item(Item=deal)
        except Exception:
            pass

    _MEMORY_DEALS[deal_id] = deal

    return response(200, {
        "message": "Deal updated successfully",
        "deal": deal
    })
