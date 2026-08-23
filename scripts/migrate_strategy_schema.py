import requests

PB_URL = 'http://pocketbase-ah5cdedvsgs5tup87hw357ao.62.171.140.170.sslip.io'

# Superuser auth
res = requests.post(f'{PB_URL}/api/collections/_superusers/auth-with-password', json={
    'identity': 'osama@osama.com',
    'password': '1234567890'
})
token = res.json().get('token')
headers = {'Authorization': token}

def create_or_update_collection(name, fields):
    col_res = requests.get(f'{PB_URL}/api/collections/{name}', headers=headers)
    if col_res.status_code == 200:
        data = col_res.json()
        data['fields'] = fields
        data['listRule'] = ""
        data['viewRule'] = ""
        data['createRule'] = ""
        data['updateRule'] = ""
        data['deleteRule'] = ""
        patch_res = requests.patch(f'{PB_URL}/api/collections/{name}', headers=headers, json=data)
        print(f"Updated existing collection '{name}': {patch_res.status_code}")
    else:
        new_col = {
            'name': name,
            'type': 'base',
            'listRule': "",
            'viewRule': "",
            'createRule': "",
            'updateRule': "",
            'deleteRule': "",
            'fields': fields
        }
        create_res = requests.post(f'{PB_URL}/api/collections', headers=headers, json=new_col)
        print(f"Created new collection '{name}': {create_res.status_code}")

# 1. marketing_strategies
create_or_update_collection('marketing_strategies', [
    {'name': 'client_id', 'type': 'text', 'required': False},
    {'name': 'title', 'type': 'text', 'required': False},
    {'name': 'summary', 'type': 'text', 'required': False},
    {'name': 'target_audience_insights', 'type': 'text', 'required': False},
    {'name': 'pricing_and_offers', 'type': 'text', 'required': False},
    {'name': 'competitor_moat', 'type': 'text', 'required': False},
    {'name': 'shooting_and_presentation', 'type': 'text', 'required': False},
    {'name': 'ad_angles_and_hooks', 'type': 'text', 'required': False},
    {'name': 'channels_and_budget', 'type': 'text', 'required': False},
    {'name': 'raw_strategy_json', 'type': 'text', 'required': False},
])

# 2. conversations
create_or_update_collection('conversations', [
    {'name': 'client_id', 'type': 'text', 'required': False},
    {'name': 'title', 'type': 'text', 'required': False},
    {'name': 'persona', 'type': 'text', 'required': False},
    {'name': 'module', 'type': 'text', 'required': False},
])

# 3. chat_messages
create_or_update_collection('chat_messages', [
    {'name': 'conversation_id', 'type': 'text', 'required': False},
    {'name': 'client_id', 'type': 'text', 'required': False},
    {'name': 'role', 'type': 'text', 'required': False},
    {'name': 'content', 'type': 'text', 'required': False},
    {'name': 'citations', 'type': 'text', 'required': False},
    {'name': 'module', 'type': 'text', 'required': False},
])

# 4. market_research
create_or_update_collection('market_research', [
    {'name': 'client_id', 'type': 'text', 'required': False},
    {'name': 'topic', 'type': 'text', 'required': False},
    {'name': 'competitors', 'type': 'text', 'required': False},
    {'name': 'market_insights', 'type': 'text', 'required': False},
    {'name': 'ad_ideas', 'type': 'text', 'required': False},
    {'name': 'notes', 'type': 'text', 'required': False},
])

# 5. content_plans
create_or_update_collection('content_plans', [
    {'name': 'client_id', 'type': 'text', 'required': False},
    {'name': 'title', 'type': 'text', 'required': False},
    {'name': 'pillars', 'type': 'text', 'required': False},
    {'name': 'cadence', 'type': 'text', 'required': False},
    {'name': 'scripts', 'type': 'text', 'required': False},
    {'name': 'notes', 'type': 'text', 'required': False},
])

print("All PocketBase collections migrated successfully!")
