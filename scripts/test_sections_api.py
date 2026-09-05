import requests

r = requests.get('http://localhost:3000/api/knowledge/sections')
print('GET /api/knowledge/sections:', r.status_code)
if r.status_code == 200:
    sections = r.json().get('sections', [])
    print(f'Total sections loaded: {len(sections)}')
    mba_secs = [s for s in sections if s['id'].startswith('MBA_')]
    print(f'MBA sections: {len(mba_secs)}')
    for s in mba_secs[:3]:
        print(f"  - {s['id']}: {s['title']} ({s['total_lectures']} lectures) [{s['category']}]")

# Test POST for MBA_S02 (الادارة المالية)
r_post = requests.post('http://localhost:3000/api/knowledge/sections', json={
    'sectionId': 'MBA_S02',
    'query': 'ما هي أهمية الإدارة المالية والميزانية وقائمة الدخل؟'
})
print('\nPOST /api/knowledge/sections status:', r_post.status_code)
if r_post.status_code == 200:
    res = r_post.json().get('response', '')
    print('AI Response preview (first 300 chars):')
    print(res[:300])
else:
    print('POST error:', r_post.text[:200])
