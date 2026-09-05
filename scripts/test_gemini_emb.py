import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv('GEMINI_API_KEY', '').strip().strip('\'\"')
model = "models/gemini-embedding-001"

url = f"https://generativelanguage.googleapis.com/v1beta/{model}:batchEmbedContents?key={api_key}"
payload = {
    "requests": [
        {"model": model, "content": {"parts": [{"text": "Hello world"}]}},
        {"model": model, "content": {"parts": [{"text": "Marketing strategy"}]}},
        {"model": model, "content": {"parts": [{"text": "SWOT analysis"}]}}
    ]
}

r = requests.post(url, json=payload)
print("batch status:", r.status_code)
if r.status_code == 200:
    embeddings = r.json().get("embeddings", [])
    print(f"Received {len(embeddings)} embeddings, dimensions: {[len(e['values']) for e in embeddings]}")
else:
    print("batch error:", r.text[:300])
