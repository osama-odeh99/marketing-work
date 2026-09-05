import json
import os
import sys
import time
from pathlib import Path
from dotenv import load_dotenv
from rich.console import Console
from tqdm import tqdm

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

load_dotenv()

from src.chunker import KnowledgeChunk
from src.uploader import CloudDatabaseUploader

console = Console()

def run_qdrant_indexing(batch_size: int = 40):
    chunks_file = BASE_DIR / "output" / "mba_knowledge_chunks.json"
    if not chunks_file.exists():
        console.print(f"[red]File {chunks_file} not found![/red]")
        return

    raw_data = json.loads(chunks_file.read_text(encoding="utf-8"))
    chunks = [
        KnowledgeChunk(
            id=c["id"],
            course_title=c["course_title"],
            section=c["section"],
            lecture=c["lecture"],
            category=c["category"],
            is_framework=c["is_framework"],
            content=c["content"],
            word_count=c["word_count"],
            token_count=c.get("token_count"),
            chunk_index=c.get("chunk_index", 0)
        )
        for c in raw_data
    ]

    console.print(f"[bold cyan]Loaded {len(chunks)} MBA Knowledge Chunks for Qdrant Indexing.[/bold cyan]")

    uploader = CloudDatabaseUploader()
    if not uploader.ensure_qdrant_collection(vector_dim=3072, reset=False):
        console.print("[red]Failed to verify Qdrant collection.[/red]")
        return

    qdrant_headers = {"Content-Type": "application/json"}
    if uploader.qdrant_api_key:
        qdrant_headers["api-key"] = uploader.qdrant_api_key

    total_indexed = 0
    total_batches = (len(chunks) + batch_size - 1) // batch_size

    console.print(f"[cyan]Uploading {total_batches} batches (batch size {batch_size}) to Qdrant...[/cyan]\n")

    with tqdm(total=len(chunks), desc="Qdrant Indexing", unit="chunk") as pbar:
        for i in range(0, len(chunks), batch_size):
            batch = chunks[i:i + batch_size]
            texts = [c.content for c in batch]
            
            embeddings = uploader.generate_gemini_embeddings_batch(texts)
            points = []
            for chunk, vector in zip(batch, embeddings):
                if vector and len(vector) == 3072:
                    points.append({
                        "id": chunk.id,
                        "vector": vector,
                        "payload": {
                            "course_title": chunk.course_title,
                            "section": chunk.section,
                            "lecture": chunk.lecture,
                            "category": chunk.category,
                            "is_framework": chunk.is_framework,
                            "content": chunk.content,
                            "word_count": chunk.word_count,
                            "token_count": chunk.token_count,
                            "chunk_index": chunk.chunk_index
                        }
                    })

            if points:
                for retry in range(3):
                    try:
                        r = uploader.session.put(
                            f"{uploader.qdrant_url}/collections/{uploader.qdrant_collection}/points",
                            json={"points": points},
                            headers=qdrant_headers,
                            timeout=30
                        )
                        if r.status_code == 200:
                            total_indexed += len(points)
                            break
                        else:
                            time.sleep(2)
                    except Exception as e:
                        time.sleep(2)

            pbar.update(len(batch))
            time.sleep(0.4)

    console.print(f"\n[bold green]✓ Successfully indexed {total_indexed} points in Qdrant![/bold green]")

if __name__ == "__main__":
    run_qdrant_indexing()
