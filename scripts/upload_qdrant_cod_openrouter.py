import json
import os
import sys
import time
from pathlib import Path
import requests
from dotenv import load_dotenv
from rich.console import Console
from tqdm import tqdm

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

load_dotenv(override=True)
console = Console()

def run_openrouter_qdrant_cod():
    openrouter_key = os.getenv("OPENROUTER_API_KEY", "").strip().strip("'\"")
    qdrant_url = os.getenv("QDRANT_URL", "").rstrip("/")
    qdrant_key = os.getenv("QDRANT_API_KEY", "")
    collection_name = os.getenv("QDRANT_COLLECTION_NAME", "digital_marketing_knowledge")
    
    if not openrouter_key:
        console.print("[red]OPENROUTER_API_KEY missing.[/red]")
        return
        
    chunks_file = BASE_DIR / "output" / "cod_knowledge_chunks.json"
    if not chunks_file.exists():
        console.print("[red]cod_knowledge_chunks.json not found![/red]")
        return
        
    chunks = json.loads(chunks_file.read_text(encoding="utf-8"))
    console.print(f"[cyan]Total COD chunks to check in Qdrant: {len(chunks)}[/cyan]")
    
    qd_headers = {"Content-Type": "application/json"}
    if qdrant_key:
        qd_headers["api-key"] = qdrant_key
        
    # Check existing in Qdrant
    existing_ids = set()
    all_ids = [c["id"] for c in chunks]
    for i in range(0, len(all_ids), 200):
        batch_ids = all_ids[i:i + 200]
        try:
            r = requests.post(
                f"{qdrant_url}/collections/{collection_name}/points",
                json={"ids": batch_ids, "with_payload": False, "with_vector": False},
                headers=qd_headers,
                timeout=20
            )
            if r.status_code == 200:
                for p in r.json().get("result", []):
                    existing_ids.add(p["id"])
        except Exception:
            pass
            
    pending = [c for c in chunks if c["id"] not in existing_ids]
    console.print(f"[bold yellow]Existing in Qdrant: {len(existing_ids)} / {len(chunks)}. Missing to backfill: {len(pending)}[/bold yellow]")
    
    if not pending:
        console.print("[bold green]✓ All COD chunks already in Qdrant![/bold green]")
        return
        
    or_headers = {
        "Authorization": f"Bearer {openrouter_key}",
        "Content-Type": "application/json"
    }
    
    batch_size = 20
    with tqdm(total=len(pending), desc="OpenRouter Backfill -> Qdrant", unit="chunk") as pbar:
        for i in range(0, len(pending), batch_size):
            batch = pending[i:i + batch_size]
            texts = [c["content"][:8000] for c in batch]
            
            vectors = []
            for attempt in range(4):
                try:
                    or_res = requests.post(
                        "https://openrouter.ai/api/v1/embeddings",
                        headers=or_headers,
                        json={
                            "model": "google/gemini-embedding-001",
                            "input": texts
                        },
                        timeout=40
                    )
                    if or_res.status_code == 200:
                        data = or_res.json().get("data", [])
                        data_sorted = sorted(data, key=lambda x: x.get("index", 0))
                        vectors = [d.get("embedding") for d in data_sorted]
                        break
                    elif or_res.status_code == 429:
                        time.sleep(3)
                except Exception:
                    time.sleep(2)
                    
            if not vectors or len(vectors) != len(batch):
                console.print(f"[red]Failed batch at {i}[/red]")
                pbar.update(len(batch))
                continue
                
            points = []
            for chunk, vec in zip(batch, vectors):
                if not vec:
                    continue
                points.append({
                    "id": chunk["id"],
                    "vector": vec,
                    "payload": {
                        "chunk_id": chunk["id"],
                        "course_title": chunk["course_title"],
                        "section": chunk["section"],
                        "lecture": chunk["lecture"],
                        "category": chunk["category"],
                        "is_framework": chunk["is_framework"],
                        "content": chunk["content"],
                        "word_count": chunk["word_count"],
                        "token_count": chunk["token_count"],
                        "chunk_index": chunk["chunk_index"],
                        "video_url": chunk.get("video_url", "")
                    }
                })
                
            if points:
                requests.put(
                    f"{qdrant_url}/collections/{collection_name}/points?wait=true",
                    json={"points": points},
                    headers=qd_headers,
                    timeout=30
                )
            pbar.update(len(batch))
            time.sleep(0.3)
            
    console.print("[bold green]✓ OpenRouter backfill complete![/bold green]")

if __name__ == "__main__":
    run_openrouter_qdrant_cod()
