"""
Live Cloud Uploader for Qdrant Vector DB & PocketBase Relational DB.
Handles automatic schema creation, Gemini 3072-dim embedding generation, and bulk indexing.
"""
import os
import time
from typing import Any, Dict, List, Optional
import requests
from rich.console import Console
from tqdm import tqdm
from dotenv import load_dotenv

from src.chunker import KnowledgeChunk

console = Console()
load_dotenv()


class CloudDatabaseUploader:
    """Manages upserts to remote Qdrant Vector Database and PocketBase Collection."""

    def __init__(
        self,
        qdrant_url: Optional[str] = None,
        qdrant_api_key: Optional[str] = None,
        qdrant_collection: Optional[str] = None,
        pocketbase_url: Optional[str] = None,
        pocketbase_email: Optional[str] = None,
        pocketbase_password: Optional[str] = None,
        pocketbase_collection: Optional[str] = None,
        gemini_api_key: Optional[str] = None,
        gemini_embedding_model: Optional[str] = None
    ):
        self.qdrant_url = (qdrant_url or os.getenv("QDRANT_URL", "")).rstrip("/")
        self.qdrant_api_key = qdrant_api_key or os.getenv("QDRANT_API_KEY", "")
        self.qdrant_collection = qdrant_collection or os.getenv("QDRANT_COLLECTION_NAME", "digital_marketing_knowledge")

        self.pb_url = (pocketbase_url or os.getenv("POCKETBASE_URL", "")).rstrip("/")
        self.pb_email = pocketbase_email or os.getenv("POCKETBASE_ADMIN_EMAIL", "")
        self.pb_password = pocketbase_password or os.getenv("POCKETBASE_ADMIN_PASSWORD", "")
        self.pb_collection = pocketbase_collection or os.getenv("POCKETBASE_COLLECTION_NAME", "marketing_knowledge_chunks")

        self.gemini_api_key = gemini_api_key or os.getenv("GEMINI_API_KEY", "")
        self.gemini_model = gemini_embedding_model or os.getenv("GEMINI_EMBEDDING_MODEL", "models/gemini-embedding-001")

        self.pb_token = None
        self.session = requests.Session()

    def authenticate_pocketbase(self) -> bool:
        """Authenticates with PocketBase Superuser endpoint."""
        if not self.pb_url or not self.pb_email or not self.pb_password:
            console.print("[yellow]PocketBase credentials not configured in .env. Skipping PocketBase upload.[/yellow]")
            return False

        endpoints = [
            f"{self.pb_url}/api/collections/_superusers/auth-with-password",
            f"{self.pb_url}/api/admins/auth-with-password"
        ]

        for ep in endpoints:
            try:
                r = self.session.post(ep, json={"identity": self.pb_email, "password": self.pb_password}, timeout=10)
                if r.status_code == 200:
                    data = r.json()
                    self.pb_token = data.get("token")
                    console.print("[green]✓ Successfully authenticated to PocketBase.[/green]")
                    return True
            except Exception as e:
                continue

        console.print("[red]✗ Failed to authenticate to PocketBase. Check credentials.[/red]")
        return False

    def ensure_pocketbase_collection(self, reset: bool = False) -> bool:
        """Ensures the target PocketBase collection exists with the required schema."""
        if not self.pb_token:
            return False

        headers = {"Authorization": self.pb_token, "Content-Type": "application/json"}
        check_url = f"{self.pb_url}/api/collections/{self.pb_collection}"

        # Check if collection exists
        try:
            r = self.session.get(check_url, headers=headers, timeout=10)
            if r.status_code == 200:
                if reset:
                    console.print(f"[yellow]Resetting existing PocketBase collection '{self.pb_collection}'...[/yellow]")
                    self.session.delete(check_url, headers=headers, timeout=10)
                else:
                    return True
        except Exception:
            pass

        # Create collection
        create_url = f"{self.pb_url}/api/collections"
        schema_payload = {
            "name": self.pb_collection,
            "type": "base",
            "schema": [
                {"name": "chunk_id", "type": "text", "required": False},
                {"name": "course_title", "type": "text", "required": False},
                {"name": "section", "type": "text", "required": False},
                {"name": "lecture", "type": "text", "required": False},
                {"name": "category", "type": "text", "required": False},
                {"name": "is_framework", "type": "bool", "required": False},
                {"name": "content", "type": "text", "required": False},
                {"name": "word_count", "type": "number", "required": False},
                {"name": "token_count", "type": "number", "required": False},
                {"name": "chunk_index", "type": "number", "required": False}
            ]
        }

        try:
            r_create = self.session.post(create_url, json=schema_payload, headers=headers, timeout=10)
            if r_create.status_code in (200, 201):
                console.print(f"[green]✓ Created clean PocketBase collection '{self.pb_collection}'.[/green]")
                return True
            else:
                console.print(f"[yellow]PocketBase collection notice: {r_create.text[:200]}[/yellow]")
        except Exception as e:
            console.print(f"[red]Error creating PocketBase collection: {e}[/red]")
        return False

    def ensure_qdrant_collection(self, vector_dim: int = 3072, reset: bool = False) -> bool:
        """Ensures the Qdrant collection exists with appropriate vector dimensions."""
        if not self.qdrant_url:
            console.print("[yellow]Qdrant URL not configured in .env. Skipping Qdrant upload.[/yellow]")
            return False

        headers = {"Content-Type": "application/json"}
        if self.qdrant_api_key:
            headers["api-key"] = self.qdrant_api_key

        url = f"{self.qdrant_url}/collections/{self.qdrant_collection}"
        try:
            r = self.session.get(url, headers=headers, timeout=10)
            if r.status_code == 200:
                if reset:
                    console.print(f"[yellow]Resetting existing Qdrant collection '{self.qdrant_collection}'...[/yellow]")
                    self.session.delete(url, headers=headers, timeout=10)
                    time.sleep(1)
                else:
                    console.print(f"[green]✓ Qdrant collection '{self.qdrant_collection}' is ready.[/green]")
                    return True

            payload = {
                "vectors": {
                    "size": vector_dim,
                    "distance": "Cosine"
                }
            }
            r_create = self.session.put(url, json=payload, headers=headers, timeout=10)
            if r_create.status_code in (200, 201):
                console.print(f"[green]✓ Created clean Qdrant collection '{self.qdrant_collection}' ({vector_dim}-dim Cosine).[/green]")
                return True
        except Exception as e:
            console.print(f"[red]Error checking/creating Qdrant collection: {e}[/red]")
        return False

    def generate_gemini_embedding(self, text: str) -> Optional[List[float]]:
        """Generates 3072-dimensional embedding using Google Gemini API."""
        if not self.gemini_api_key:
            return None

        url = f"https://generativelanguage.googleapis.com/v1beta/{self.gemini_model}:embedContent?key={self.gemini_api_key}"
        payload = {
            "model": self.gemini_model,
            "content": {
                "parts": [{"text": text[:8000]}]  # Safe context limit
            }
        }
        for attempt in range(3):
            try:
                r = self.session.post(url, json=payload, timeout=15)
                if r.status_code == 200:
                    return r.json().get("embedding", {}).get("values")
                elif r.status_code == 429:
                    time.sleep(1.5 * (attempt + 1))
                else:
                    break
            except Exception:
                time.sleep(1)
        return None

    def generate_gemini_embeddings_batch(self, texts: List[str]) -> List[Optional[List[float]]]:
        """Generates 3072-dimensional embeddings for a batch of texts using batchEmbedContents with exponential backoff."""
        if not self.gemini_api_key or not texts:
            return [None] * len(texts)

        url = f"https://generativelanguage.googleapis.com/v1beta/{self.gemini_model}:batchEmbedContents?key={self.gemini_api_key}"
        payload = {
            "requests": [
                {
                    "model": self.gemini_model,
                    "content": {"parts": [{"text": t[:8000]}]}
                }
                for t in texts
            ]
        }

        for attempt in range(6):
            try:
                r = self.session.post(url, json=payload, timeout=40)
                if r.status_code == 200:
                    embeddings_data = r.json().get("embeddings", [])
                    return [e.get("values") for e in embeddings_data]
                elif r.status_code == 429:
                    sleep_time = min(3.0 * (1.8 ** attempt), 30.0)
                    time.sleep(sleep_time)
                else:
                    time.sleep(2.0)
            except Exception:
                time.sleep(2.0)

        return [None] * len(texts)

    def upload_all(self, chunks: List[KnowledgeChunk], batch_size: int = 40, reset: bool = False) -> Dict[str, int]:
        """Uploads processed knowledge chunks to both PocketBase and Qdrant."""
        import concurrent.futures

        results = {"pocketbase_uploaded": 0, "qdrant_uploaded": 0}

        if not chunks:
            return results

        has_pb = self.authenticate_pocketbase()
        if has_pb:
            self.ensure_pocketbase_collection(reset=reset)

        has_qdrant = self.ensure_qdrant_collection(vector_dim=3072, reset=reset)
        has_gemini = bool(self.gemini_api_key)

        console.print(f"\n[bold cyan]Uploading {len(chunks)} Clean Knowledge Chunks to Live Cloud Databases...[/bold cyan]\n")

        qdrant_headers = {"Content-Type": "application/json"}
        if self.qdrant_api_key:
            qdrant_headers["api-key"] = self.qdrant_api_key

        pb_headers = {"Authorization": self.pb_token, "Content-Type": "application/json"} if self.pb_token else {}

        # 1. PocketBase Concurrent Ingestion
        if has_pb:
            console.print("[cyan]Uploading records to PocketBase in parallel...[/cyan]")
            def _insert_pb_chunk(chunk: KnowledgeChunk) -> bool:
                try:
                    pb_payload = {
                        "chunk_id": chunk.id,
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
                    r_pb = self.session.post(
                        f"{self.pb_url}/api/collections/{self.pb_collection}/records",
                        json=pb_payload,
                        headers=pb_headers,
                        timeout=15
                    )
                    return r_pb.status_code in (200, 201)
                except Exception:
                    return False

            with tqdm(total=len(chunks), desc="PocketBase Upload", unit="chunk") as pb_pbar:
                with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
                    futures = [executor.submit(_insert_pb_chunk, c) for c in chunks]
                    for fut in concurrent.futures.as_completed(futures):
                        if fut.result():
                            results["pocketbase_uploaded"] += 1
                        pb_pbar.update(1)

        # 2. Qdrant Batch Upsert with Fast Batch Embeddings
        if has_qdrant and has_gemini:
            console.print("\n[cyan]Generating Gemini Embeddings and Uploading to Qdrant...[/cyan]")
            with tqdm(total=len(chunks), desc="Qdrant Vector Upload", unit="chunk") as qd_pbar:
                for i in range(0, len(chunks), batch_size):
                    batch = chunks[i:i + batch_size]
                    texts = [c.content for c in batch]
                    embeddings = self.generate_gemini_embeddings_batch(texts)

                    qdrant_points = []
                    for chunk, vector in zip(batch, embeddings):
                        if vector:
                            qdrant_points.append({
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

                    if qdrant_points:
                        try:
                            r_qd = self.session.put(
                                f"{self.qdrant_url}/collections/{self.qdrant_collection}/points",
                                json={"points": qdrant_points},
                                headers=qdrant_headers,
                                timeout=25
                            )
                            if r_qd.status_code == 200:
                                results["qdrant_uploaded"] += len(qdrant_points)
                        except Exception as e:
                            console.print(f"[red]Qdrant batch error: {e}[/red]")

                    qd_pbar.update(len(batch))
                    time.sleep(0.5)

        console.print("\n[bold green]Cloud Database Upload Completed Successfully![/bold green]")
        console.print(f" • [cyan]PocketBase Records Created:[/cyan] {results['pocketbase_uploaded']}")
        console.print(f" • [cyan]Qdrant Vector Points Indexed:[/cyan] {results['qdrant_uploaded']}\n")

        return results
