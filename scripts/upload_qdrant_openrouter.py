import json
import os
import re
import sys
import time
from pathlib import Path
from dotenv import load_dotenv
import requests
from rich.console import Console
from tqdm import tqdm

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

console = Console()

def run_openrouter_qdrant_sync(batch_size: int = 50):
    # Reload .env cleanly
    env_path = BASE_DIR / ".env"
    load_dotenv(dotenv_path=env_path, override=True)

    # Check for OpenRouter API key with various common naming conventions
    openrouter_key = (
        os.getenv("OPENROUTER_API_KEY") or
        os.getenv("OPEN_ROUTER_API_KEY") or
        os.getenv("OPENROUTER_KEY") or
        os.getenv("OPENROUTER") or
        ""
    ).strip().strip("'\"")

    # If not found in env, look directly in file text for sk-or-v1
    if not openrouter_key and env_path.exists():
        raw_env = env_path.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r'(sk-or-v1-[a-zA-Z0-9_-]+)', raw_env)
        if m:
            openrouter_key = m.group(1).strip()

    if not openrouter_key:
        console.print("[bold red]لم يتم العثور على مفتاح OpenRouter في ملف .env بعد![/bold red]")
        console.print("[yellow]تأكد من الضغط على (Ctrl + S) لحفظ ملف .env بعد لصق المفتاح.[/yellow]")
        return False

    console.print(f"[bold green]✓ تم العثور على مفتاح OpenRouter بنجاح: {openrouter_key[:12]}...{openrouter_key[-4:]}[/bold green]")

    qdrant_url = os.getenv("QDRANT_URL", "http://qdrant-djkhca4iuunz8g27pjwi86p1.62.171.140.170.sslip.io").rstrip("/")
    qdrant_key = os.getenv("QDRANT_API_KEY", "")
    collection_name = os.getenv("QDRANT_COLLECTION_NAME", "digital_marketing_knowledge")

    qd_headers = {"Content-Type": "application/json"}
    if qdrant_key:
        qd_headers["api-key"] = qdrant_key

    # Load MBA chunks
    chunks_file = BASE_DIR / "output" / "mba_knowledge_chunks.json"
    if not chunks_file.exists():
        console.print(f"[red]الملف {chunks_file} غير موجود![/red]")
        return False

    chunks = json.loads(chunks_file.read_text(encoding="utf-8"))
    console.print(f"[cyan]إجمالي مقاطع الـ MBA المطلوب مزامنتها: {len(chunks)}[/cyan]")

    # Find existing chunks in Qdrant to skip them
    console.print("[cyan]جاري فحص المقاطع المرفوعة سابقاً في Qdrant لتخطيها...[/cyan]")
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
        except Exception as e:
            pass

    console.print(f"[bold green]✓ تم العثور على {len(existing_ids)} مقطع موجود بالفعل في Qdrant. سيتم تخطيها.[/bold green]")

    pending_chunks = [c for c in chunks if c["id"] not in existing_ids]
    console.print(f"[bold yellow]المقاطع المتبقية للرفع: {len(pending_chunks)} مقطع[/bold yellow]\n")

    if not pending_chunks:
        console.print("[bold green]جميع مقاطع الـ MBA موجودة بالكامل في Qdrant! لا يوجد ما ينقص.[/bold green]")
        return True

    or_headers = {
        "Authorization": f"Bearer {openrouter_key}",
        "Content-Type": "application/json"
    }

    uploaded_count = 0
    with tqdm(total=len(pending_chunks), desc="OpenRouter -> Qdrant", unit="chunk") as pbar:
        for i in range(0, len(pending_chunks), batch_size):
            batch = pending_chunks[i:i + batch_size]
            texts = [c["content"][:8000] for c in batch]

            # Generate embeddings via OpenRouter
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
                        # Sort by index to maintain order
                        data_sorted = sorted(data, key=lambda x: x.get("index", 0))
                        vectors = [d.get("embedding") for d in data_sorted]
                        break
                    elif or_res.status_code == 429:
                        time.sleep(3.0 * (attempt + 1))
                    else:
                        console.print(f"[red]OpenRouter error ({or_res.status_code}): {or_res.text[:200]}[/red]")
                        time.sleep(2.0)
                except Exception as e:
                    time.sleep(2.0)

            if not vectors or len(vectors) != len(batch):
                console.print(f"[red]فشل في جلب الفيكتور للدفعة {i}-{i+len(batch)}. تخطي مؤقت...[/red]")
                pbar.update(len(batch))
                continue

            points = []
            for chunk, vec in zip(batch, vectors):
                if vec and len(vec) == 3072:
                    points.append({
                        "id": chunk["id"],
                        "vector": vec,
                        "payload": {
                            "course_title": chunk["course_title"],
                            "section": chunk["section"],
                            "lecture": chunk["lecture"],
                            "category": chunk["category"],
                            "is_framework": chunk["is_framework"],
                            "content": chunk["content"],
                            "word_count": chunk["word_count"],
                            "token_count": chunk.get("token_count"),
                            "chunk_index": chunk.get("chunk_index", 0)
                        }
                    })

            if points:
                for retry in range(3):
                    try:
                        qd_res = requests.put(
                            f"{qdrant_url}/collections/{collection_name}/points",
                            json={"points": points},
                            headers=qd_headers,
                            timeout=30
                        )
                        if qd_res.status_code == 200:
                            uploaded_count += len(points)
                            break
                        else:
                            time.sleep(1.5)
                    except Exception:
                        time.sleep(1.5)

            pbar.update(len(batch))
            time.sleep(0.2)

    console.print(f"\n[bold green]✓ اكتمل الرفع بنجاح! تم إضافة {uploaded_count} مقطع جديد إلى Qdrant.[/bold green]")
    return True

if __name__ == "__main__":
    run_openrouter_qdrant_sync()
