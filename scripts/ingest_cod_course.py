import hashlib
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Dict, List, Optional
import requests
from dotenv import load_dotenv
from rich.console import Console
from tqdm import tqdm

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

load_dotenv(override=True)
console = Console()

COD_SECTIONS_DIR = BASE_DIR / "sections" / "السلسلة المتكاملة للتجارة الالكترونية والدفع عند الاستلام"
OUTPUT_DIR = BASE_DIR / "output"
COD_CHUNKS_FILE = OUTPUT_DIR / "cod_knowledge_chunks.json"
ALL_CHUNKS_FILE = OUTPUT_DIR / "knowledge_chunks.json"

COURSE_TITLE = "السلسلة المتكاملة للتجارة الالكترونية بنظام الدفع عند الاستلام (COD) والدروبشيبنج"

VIDEO_METADATA = {
    1: {
        "section": "كورس الكوبي رايتنج وكتابة الإعلانات للتجارة الإلكترونية",
        "category": "Direct Response Copywriting & Psychology",
        "url": "https://www.youtube.com/watch?v=vYR5iTdW2Kc"
    },
    2: {
        "section": "كورس معايير واختيار المنتج الرابح (Winning Product)",
        "category": "Winning Product Research & Market Sizing",
        "url": "https://www.youtube.com/watch?v=kLDLa66-tT4"
    },
    3: {
        "section": "كورس صناعة الفيديو البيعي والسكريبتات الإعلانية",
        "category": "Video Sales Letters (VSL) & Ad Scripting",
        "url": "https://www.youtube.com/watch?v=MvndhzlQIJc"
    },
    4: {
        "section": "كورس إنشاء المتجر الإلكتروني وصفحات الهبوط البيعية عالية التحويل",
        "category": "E-commerce Store & Landing Page Conversion",
        "url": "https://www.youtube.com/watch?v=zbo-xcOyhQg"
    },
    5: {
        "section": "كورس إعلانات فيسبوك وإنستجرام للمبتدئين وإطلاق الحملات",
        "category": "Paid Meta Ads Fundamentals & Setup",
        "url": "https://www.youtube.com/watch?v=DlZoeFgPsiA"
    },
    6: {
        "section": "كورس إعلانات فيسبوك المتقدم وتكبير المبيعات (Scaling & Optimization)",
        "category": "Advanced Meta Ads Scaling & Media Buying",
        "url": "https://www.youtube.com/watch?v=rxNV7_5pxhk"
    },
    7: {
        "section": "كورس إدارة عمليات التجارة الإلكترونية والتأكيد والشحن (Operations & Fulfillment)",
        "category": "COD Operations, Call Center & Cashflow",
        "url": "https://www.youtube.com/watch?v=5epukQP-yMg"
    }
}

FRAMEWORK_KEYWORDS = [
    "مبدأ", "قاعدة", "معادلة", "إطار", "نموذج", "استراتيجية", "خطوات",
    "framework", "formula", "cbo", "abo", "hook", "aida", "pas", "roas", "cpa",
    "winning product", "copywriting", "scaling", "delivery rate", "نسبة التوصيل",
    "تأكيد الأوردرات", "الجمهور المستهدف", "المشاعر", "المشكلة والاحتياج"
]

def clean_transcript_text(raw_text: str) -> str:
    # Remove header metadata block
    lines = raw_text.splitlines()
    body_lines = []
    in_body = False
    for line in lines:
        if "تفريغ نصوص المحاضرة والشرح الكامل:" in line:
            in_body = True
            continue
        if in_body:
            # Strip timestamp like [00:27] or [12:45]
            cleaned_line = re.sub(r"\[\d{2}:\d{2}\]", "", line).strip()
            if cleaned_line:
                body_lines.append(cleaned_line)
    
    if not in_body:
        # Fallback if no header found
        body_lines = [re.sub(r"\[\d{2}:\d{2}\]", "", l).strip() for l in lines if l.strip()]
        
    return " ".join(body_lines)

def chunk_text(text: str, chunk_size_words: int = 400, overlap_words: int = 80) -> List[str]:
    words = text.split()
    if not words:
        return []
    
    chunks = []
    i = 0
    while i < len(words):
        chunk_words = words[i:i + chunk_size_words]
        chunk_str = " ".join(chunk_words).strip()
        if len(chunk_words) >= 40:  # Avoid trailing tiny fragments
            chunks.append(chunk_str)
        i += (chunk_size_words - overlap_words)
    return chunks

def build_cod_chunks() -> List[Dict]:
    files = sorted(COD_SECTIONS_DIR.glob("*.txt"))
    all_chunks = []
    
    for f in files:
        # Extract lecture number e.g. S03_L01
        m = re.search(r"S\d+_L0?(\d+)", f.name)
        lec_num = int(m.group(1)) if m else 1
        
        # Read file
        raw_text = f.read_text(encoding="utf-8")
        clean_content = clean_transcript_text(raw_text)
        
        # Determine title from line 1
        first_line = raw_text.splitlines()[0].replace("#", "").strip() if raw_text.splitlines() else f.stem
        meta = VIDEO_METADATA.get(lec_num, {
            "section": first_line,
            "category": "E-Commerce Strategy",
            "url": ""
        })
        
        text_chunks = chunk_text(clean_content, chunk_size_words=450, overlap_words=80)
        
        for idx, chunk_str in enumerate(text_chunks, start=1):
            chunk_id = hashlib.md5(f"COD_L{lec_num}_{idx}_{chunk_str[:40]}".encode('utf-8')).hexdigest()
            is_framework = any(kw.lower() in chunk_str.lower() for kw in FRAMEWORK_KEYWORDS)
            
            chunk_dict = {
                "id": chunk_id,
                "course_title": COURSE_TITLE,
                "section": meta["section"],
                "lecture": first_line,
                "category": meta["category"],
                "is_framework": is_framework,
                "content": chunk_str,
                "word_count": len(chunk_str.split()),
                "token_count": int(len(chunk_str.split()) * 1.3),
                "chunk_index": idx,
                "section_number": 3,
                "lecture_number": lec_num,
                "video_url": meta["url"]
            }
            all_chunks.append(chunk_dict)
            
    return all_chunks

def upload_to_pocketbase(chunks: List[Dict]):
    pb_url = os.getenv("POCKETBASE_URL", "").rstrip("/")
    pb_email = os.getenv("POCKETBASE_ADMIN_EMAIL", "")
    pb_password = os.getenv("POCKETBASE_ADMIN_PASSWORD", "")
    pb_collection = os.getenv("POCKETBASE_COLLECTION_NAME", "marketing_knowledge_chunks")
    
    if not pb_url or not pb_email or not pb_password:
        console.print("[yellow]PocketBase not configured, skipping PB upload.[/yellow]")
        return
        
    s = requests.Session()
    endpoints = [
        f"{pb_url}/api/collections/_superusers/auth-with-password",
        f"{pb_url}/api/admins/auth-with-password"
    ]
    token = None
    for ep in endpoints:
        try:
            r = s.post(ep, json={"identity": pb_email, "password": pb_password}, timeout=10)
            if r.status_code == 200:
                token = r.json().get("token")
                break
        except Exception:
            pass
            
    if not token:
        console.print("[red]Failed to authenticate with PocketBase.[/red]")
        return
        
    headers = {"Authorization": token, "Content-Type": "application/json"}
    
    console.print(f"[cyan]Uploading {len(chunks)} chunks to PocketBase collection '{pb_collection}'...[/cyan]")
    uploaded = 0
    with tqdm(total=len(chunks), desc="PocketBase Upload", unit="chunk") as pbar:
        for chunk in chunks:
            payload = {
                "chunk_id": chunk["id"],
                "course_title": chunk["course_title"],
                "section": chunk["section"],
                "lecture": chunk["lecture"],
                "category": chunk["category"],
                "is_framework": chunk["is_framework"],
                "content": chunk["content"],
                "word_count": chunk["word_count"],
                "token_count": chunk["token_count"],
                "chunk_index": chunk["chunk_index"]
            }
            try:
                res = s.post(f"{pb_url}/api/collections/{pb_collection}/records", json=payload, headers=headers, timeout=10)
                if res.status_code in (200, 201):
                    uploaded += 1
            except Exception:
                pass
            pbar.update(1)
    console.print(f"[bold green]✓ Successfully uploaded {uploaded} chunks to PocketBase![/bold green]")

def upload_to_qdrant(chunks: List[Dict]):
    qdrant_url = os.getenv("QDRANT_URL", "").rstrip("/")
    qdrant_api_key = os.getenv("QDRANT_API_KEY", "")
    collection_name = os.getenv("QDRANT_COLLECTION_NAME", "digital_marketing_knowledge")
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip().strip('\'"')
    embedding_model = os.getenv("GEMINI_EMBEDDING_MODEL", "models/gemini-embedding-001")
    
    if not qdrant_url:
        console.print("[red]QDRANT_URL is not configured.[/red]")
        return
        
    qd_headers = {"Content-Type": "application/json"}
    if qdrant_api_key:
        qd_headers["api-key"] = qdrant_api_key
        
    # Check existing points in Qdrant
    console.print("[cyan]Checking existing chunk IDs in Qdrant...[/cyan]")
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
            
    pending_chunks = [c for c in chunks if c["id"] not in existing_ids]
    console.print(f"[yellow]Found {len(existing_ids)} already indexed, {len(pending_chunks)} chunks to embed and index into Qdrant.[/yellow]")
    
    if not pending_chunks:
        console.print("[green]All chunks are already present in Qdrant![/green]")
        return
        
    batch_size = 20
    with tqdm(total=len(pending_chunks), desc="Gemini -> Qdrant", unit="chunk") as pbar:
        for i in range(0, len(pending_chunks), batch_size):
            batch = pending_chunks[i:i + batch_size]
            texts = [c["content"][:8000] for c in batch]
            
            # Request Gemini batch embeddings
            gemini_url = f"https://generativelanguage.googleapis.com/v1beta/{embedding_model}:batchEmbedContents?key={gemini_key}"
            req_payload = {
                "requests": [
                    {"model": embedding_model, "content": {"parts": [{"text": t}]}}
                    for t in texts
                ]
            }
            
            vectors = []
            for attempt in range(5):
                try:
                    r = requests.post(gemini_url, json=req_payload, timeout=40)
                    if r.status_code == 200:
                        embs = r.json().get("embeddings", [])
                        vectors = [e.get("values") for e in embs]
                        break
                    elif r.status_code == 429:
                        time.sleep(2 * (attempt + 1))
                    else:
                        time.sleep(1)
                except Exception:
                    time.sleep(2)
                    
            if not vectors or len(vectors) != len(batch):
                console.print(f"[red]Failed to get embeddings for batch starting at {i}, skipping...[/red]")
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
                # Upsert to Qdrant
                try:
                    upsert_res = requests.put(
                        f"{qdrant_url}/collections/{collection_name}/points?wait=true",
                        json={"points": points},
                        headers=qd_headers,
                        timeout=30
                    )
                    if upsert_res.status_code not in (200, 201):
                        console.print(f"[red]Error upserting to Qdrant: {upsert_res.text[:200]}[/red]")
                except Exception as e:
                    console.print(f"[red]Exception upserting to Qdrant: {e}[/red]")
                    
            pbar.update(len(batch))
            time.sleep(0.5)

    console.print(f"[bold green]✓ Qdrant vector indexing complete for {len(pending_chunks)} chunks![/bold green]")

def main():
    console.print("[bold cyan]=== Starting COD Course Transcripts Ingestion ===[/bold cyan]")
    chunks = build_cod_chunks()
    console.print(f"[green]Extracted {len(chunks)} clean knowledge chunks from the 7 course videos.[/green]")
    
    # Save to json files
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    COD_CHUNKS_FILE.write_text(json.dumps(chunks, ensure_ascii=False, indent=2), encoding="utf-8")
    console.print(f"[cyan]Saved COD chunks to: {COD_CHUNKS_FILE}[/cyan]")
    
    # Update master knowledge_chunks.json
    all_chunks = []
    if ALL_CHUNKS_FILE.exists():
        try:
            all_chunks = json.loads(ALL_CHUNKS_FILE.read_text(encoding="utf-8"))
        except Exception:
            all_chunks = []
            
    filtered_existing = [c for c in all_chunks if "الدفع عند الاستلام" not in c.get("course_title", "")]
    combined = filtered_existing + chunks
    ALL_CHUNKS_FILE.write_text(json.dumps(combined, ensure_ascii=False, indent=2), encoding="utf-8")
    console.print(f"[cyan]Updated global knowledge_chunks.json (Total now: {len(combined)} chunks)[/cyan]")
    
    # 1. PocketBase
    upload_to_pocketbase(chunks)
    
    # 2. Qdrant
    upload_to_qdrant(chunks)
    
    console.print("[bold green]=== All COD Course Materials Successfully Ingested & Uploaded! ===[/bold green]")

if __name__ == "__main__":
    main()
