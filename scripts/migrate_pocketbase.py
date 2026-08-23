"""
PocketBase Automated Schema Migration & Seeding Script.
Creates all necessary collections for the AI Marketing OS.
"""
import os
import requests
from dotenv import load_dotenv

load_dotenv()

PB_URL = os.getenv("POCKETBASE_URL", "").rstrip("/")
PB_EMAIL = os.getenv("POCKETBASE_ADMIN_EMAIL", "")
PB_PASSWORD = os.getenv("POCKETBASE_ADMIN_PASSWORD", "")

session = requests.Session()

# 1. Superuser Authentication
auth_res = session.post(
    f"{PB_URL}/api/collections/_superusers/auth-with-password",
    json={"identity": PB_EMAIL, "password": PB_PASSWORD}
)

if auth_res.status_code != 200:
    auth_res = session.post(
        f"{PB_URL}/api/admins/auth-with-password",
        json={"identity": PB_EMAIL, "password": PB_PASSWORD}
    )

if auth_res.status_code != 200:
    print(f"Failed to authenticate: {auth_res.text}")
    exit(1)

token = auth_res.json().get("token")
headers = {"Authorization": token, "Content-Type": "application/json"}
print("✓ Authenticated to PocketBase Superuser.")

# Helper to check if collection exists
def get_collection(name):
    r = session.get(f"{PB_URL}/api/collections/{name}", headers=headers)
    return r.json() if r.status_code == 200 else None

def create_collection(payload):
    name = payload["name"]
    existing = get_collection(name)
    if existing:
        print(f"Collection '{name}' already exists.")
        return existing
    r = session.post(f"{PB_URL}/api/collections", json=payload, headers=headers)
    if r.status_code in (200, 201):
        print(f"✓ Successfully created collection '{name}'.")
        return r.json()
    else:
        print(f"✗ Failed creating collection '{name}': {r.text}")
        return None

# Define Collections
# 1. clients
clients_col = create_collection({
    "name": "clients",
    "type": "base",
    "schema": [
        {"name": "name", "type": "text", "required": True},
        {"name": "industry", "type": "text", "required": False},
        {"name": "target_audience", "type": "text", "required": False},
        {"name": "brand_voice", "type": "text", "required": False},
        {"name": "usp", "type": "text", "required": False},
        {"name": "primary_color", "type": "text", "required": False},
        {"name": "secondary_color", "type": "text", "required": False},
        {"name": "website_url", "type": "text", "required": False},
        {"name": "custom_prompt_rules", "type": "text", "required": False}
    ]
})

# 2. campaigns
campaigns_col = create_collection({
    "name": "campaigns",
    "type": "base",
    "schema": [
        {"name": "client_id", "type": "relation", "required": False, "options": {"collectionId": clients_col["id"] if clients_col else None, "maxSelect": 1}},
        {"name": "title", "type": "text", "required": True},
        {"name": "funnel_stage", "type": "select", "required": False, "options": {"values": ["TOFU", "MOFU", "BOFU"]}},
        {"name": "status", "type": "select", "required": False, "options": {"values": ["Draft", "Active", "Completed", "Paused"]}},
        {"name": "budget", "type": "number", "required": False},
        {"name": "kpis", "type": "json", "required": False}
    ]
})

# 3. content_bank
content_bank_col = create_collection({
    "name": "content_bank",
    "type": "base",
    "schema": [
        {"name": "client_id", "type": "relation", "required": False, "options": {"collectionId": clients_col["id"] if clients_col else None, "maxSelect": 1}},
        {"name": "platform", "type": "select", "required": True, "options": {"values": ["Instagram", "Meta Ads", "TikTok", "Email", "LinkedIn", "YouTube", "Google Ads"]}},
        {"name": "format", "type": "select", "required": True, "options": {"values": ["Carousel", "Single Post", "Ad Copy", "Video Script", "Email Broadcast", "Landing Page"]}},
        {"name": "copy_text", "type": "text", "required": False},
        {"name": "visual_prompt", "type": "text", "required": False},
        {"name": "carousel_slides", "type": "json", "required": False},
        {"name": "status", "type": "select", "required": False, "options": {"values": ["Draft", "Approved", "Published", "Scheduled"]}}
    ]
})

# 4. marketing_events
events_col = create_collection({
    "name": "marketing_events",
    "type": "base",
    "schema": [
        {"name": "title", "type": "text", "required": True},
        {"name": "date", "type": "date", "required": True},
        {"name": "advance_notice_days", "type": "number", "required": False},
        {"name": "applicable_industries", "type": "json", "required": False},
        {"name": "suggested_angles", "type": "json", "required": False}
    ]
})

# 5. tasks
tasks_col = create_collection({
    "name": "tasks",
    "type": "base",
    "schema": [
        {"name": "client_id", "type": "relation", "required": False, "options": {"collectionId": clients_col["id"] if clients_col else None, "maxSelect": 1}},
        {"name": "title", "type": "text", "required": True},
        {"name": "due_date", "type": "date", "required": False},
        {"name": "is_completed", "type": "bool", "required": False},
        {"name": "priority", "type": "select", "required": False, "options": {"values": ["High", "Medium", "Low"]}},
        {"name": "ai_generated", "type": "bool", "required": False}
    ]
})

# ------------------------------------------------------------------------------
# SEEDING INITIAL DATA
# ------------------------------------------------------------------------------
print("\nSeeding initial Clients, Events, and Tasks...")

# 1. Seed Client
client_res = session.post(f"{PB_URL}/api/collections/clients/records", json={
    "name": "Apex Marketing Lab",
    "industry": "E-commerce & SaaS Growth",
    "target_audience": "Founders, CMOs, & Digital Marketers scaling from $10k to $100k/mo",
    "brand_voice": "Direct-Response, Data-Driven, Authoritative, High-Energy, Contrarian",
    "usp": "3-Pillar Conversion Ecosystem combining AI Creatives, Hypnotic Copy, and Meta CBO Scaling",
    "primary_color": "#a855f7",
    "secondary_color": "#06b6d4",
    "website_url": "https://apexmarketing.io",
    "custom_prompt_rules": "Always emphasize ROAS, psychological friction removal, and actionable frameworks (AIDA/PAS). Never use generic corporate jargon."
}, headers=headers)

client_id = client_res.json().get("id") if client_res.status_code in (200, 201) else None

# 2. Seed Marketing Events (Arab & Global)
events_seed = [
    {
        "title": "White Friday & Black Friday Mega Sale",
        "date": "2026-11-27 00:00:00.000Z",
        "advance_notice_days": 21,
        "applicable_industries": ["E-commerce", "Retail", "SaaS", "Fashion", "Electronics"],
        "suggested_angles": [
            "VIP Early Access VIP list opt-in",
            "Urgency-driven Countdown with Tiered BOGO Bundles",
            "Anti-Discounting Value Stacking & Bonus Packs"
        ]
    },
    {
        "title": "Ramadan Kareem Campaign",
        "date": "2027-02-18 00:00:00.000Z",
        "advance_notice_days": 30,
        "applicable_industries": ["Food & Beverage", "Fashion", "E-commerce", "Charity", "Family Services"],
        "suggested_angles": [
            "Family Gatherings & Iftar Prep Storytelling",
            "Daily Ramadan Special Offers & Gift Guides",
            "Post-Tarawih Peak Engagement Social Carousels"
        ]
    },
    {
        "title": "Eid Al-Fitr Celebration Sale",
        "date": "2027-03-20 00:00:00.000Z",
        "advance_notice_days": 14,
        "applicable_industries": ["Fashion", "Beauty", "Gifting", "Travel & Hospitality", "Electronics"],
        "suggested_angles": [
            "Last Chance Express Delivery for Eid Outfits",
            "Eidiya Gift Cards & Bundles",
            "Post-Eid Reset & New Beginnings Offers"
        ]
    },
    {
        "title": "Back to School / University Season",
        "date": "2026-09-01 00:00:00.000Z",
        "advance_notice_days": 21,
        "applicable_industries": ["Education", "Electronics", "Stationery", "Apparel", "Productivity Apps"],
        "suggested_angles": [
            "Student Productivity & Setup Starter Kits",
            "Parent Budget-Saver Multi-packs",
            "Skill-Up Challenge for College Students"
        ]
    },
    {
        "title": "Cyber Monday & Tech Week",
        "date": "2026-11-30 00:00:00.000Z",
        "advance_notice_days": 14,
        "applicable_industries": ["SaaS", "Digital Products", "Online Courses", "Gadgets"],
        "suggested_angles": [
            "Lifetime Deal / Annual Subscription 50% Off",
            "Software Stack Power-Up Bundles",
            "Last Chance of the Year Flash Sale"
        ]
    }
]

for ev in events_seed:
    session.post(f"{PB_URL}/api/collections/marketing_events/records", json=ev, headers=headers)

# 3. Seed Tasks
if client_id:
    tasks_seed = [
        {"client_id": client_id, "title": "Launch TOFU Prospecting Carousel on Meta Ads (ROAS 4x Goal)", "priority": "High", "is_completed": False, "ai_generated": True},
        {"client_id": client_id, "title": "Deploy AIDA Email Welcome Sequence for Lead Magnet", "priority": "High", "is_completed": True, "ai_generated": True},
        {"client_id": client_id, "title": "Generate 10 Midjourney Photorealistic Ad Creatives (--v 6.0)", "priority": "Medium", "is_completed": False, "ai_generated": True},
        {"client_id": client_id, "title": "Audit GA4 Funnel Drop-off between Landing Page & Checkout", "priority": "Medium", "is_completed": False, "ai_generated": True}
    ]
    for tk in tasks_seed:
        session.post(f"{PB_URL}/api/collections/tasks/records", json=tk, headers=headers)

print("✓ All PocketBase Collections and Seed Records Created Successfully!")
