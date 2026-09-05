import json
import os
import sys
import time
from pathlib import Path
from typing import List
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

load_dotenv()

from src.config import ETLConfig
from src.parser import SubtitleParser
from src.normalizer import TextNormalizer
from src.classifier import ContentClassifier
from src.chunker import RecursiveChunker, KnowledgeChunk
from src.uploader import CloudDatabaseUploader

BASE_DIR = Path(__file__).resolve().parent.parent
MBA_SECTIONS_DIR = BASE_DIR / "sections" / "دبلومة التسويق 3في1، أهم ما في ماجستير إدارة الأعمال MBA"
OUTPUT_DIR = BASE_DIR / "output"
ALL_CHUNKS_FILE = OUTPUT_DIR / "knowledge_chunks.json"
MBA_CHUNKS_FILE = OUTPUT_DIR / "mba_knowledge_chunks.json"

def run_mba_ingestion():
    print("=" * 80)
    print("Starting MBA Course Ingestion & Cloud DB Sync Pipeline")
    print(f"Reading sections from: {MBA_SECTIONS_DIR}")
    print("=" * 80)

    config = ETLConfig()
    parser = SubtitleParser(default_course_title="دبلومة التسويق 3في1 - ماجستير إدارة الأعمال MBA")
    normalizer = TextNormalizer(config=config)
    classifier = ContentClassifier(config=config)
    chunker = RecursiveChunker(config=config)

    # 1. Discover all 30 section files
    section_files = sorted([
        f for f in MBA_SECTIONS_DIR.glob("*.txt")
        if f.is_file() and not f.name.startswith(".") and f.name.startswith("MBA_S")
    ])
    print(f"Found {len(section_files)} MBA section files.")

    all_mba_chunks: List[KnowledgeChunk] = []
    total_lectures = 0

    # 2. Parse & Chunk
    for sec_file in section_files:
        parsed_lectures = parser.parse_section_file(sec_file)
        total_lectures += len(parsed_lectures)
        
        for parsed in parsed_lectures:
            cleaned_text = normalizer.normalize(parsed.raw_lines)
            if not cleaned_text:
                continue

            category = classifier.classify_category(
                section_name=parsed.section_name,
                lecture_title=parsed.lecture_title,
                text_content=cleaned_text
            )

            chunks = chunker.create_chunks(
                course_title=parsed.course_title,
                section_name=parsed.section_name,
                lecture_title=parsed.lecture_title,
                category=category,
                cleaned_text=cleaned_text,
                section_number=parsed.section_number,
                lecture_number=parsed.lecture_number,
                framework_detector=classifier.is_framework
            )
            all_mba_chunks.extend(chunks)

    print(f"\nProcessing Complete:")
    print(f" • Total Sections: {len(section_files)}")
    print(f" • Total Lectures Processed: {total_lectures}")
    print(f" • Total Knowledge Chunks: {len(all_mba_chunks)}")

    # 3. Save Chunks JSON
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    mba_chunks_dict = [c.to_dict() for c in all_mba_chunks]
    MBA_CHUNKS_FILE.write_text(json.dumps(mba_chunks_dict, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved MBA chunks to: {MBA_CHUNKS_FILE}")

    # Also update output/knowledge_chunks.json
    existing_chunks = []
    if ALL_CHUNKS_FILE.exists():
        try:
            existing_chunks = json.loads(ALL_CHUNKS_FILE.read_text(encoding="utf-8"))
        except Exception:
            existing_chunks = []

    # Filter out any prior MBA chunks if re-run
    filtered_existing = [c for c in existing_chunks if "ماجستير إدارة الأعمال" not in c.get("course_title", "")]
    combined_chunks = filtered_existing + mba_chunks_dict
    ALL_CHUNKS_FILE.write_text(json.dumps(combined_chunks, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Updated global chunks in {ALL_CHUNKS_FILE} (Total: {len(combined_chunks)} chunks)")

    # 4. Upload to Cloud Databases (PocketBase & Qdrant)
    print("\nStarting Upload to Live Cloud Databases (PocketBase & Qdrant)...")
    uploader = CloudDatabaseUploader()
    upload_stats = uploader.upload_all(all_mba_chunks, batch_size=40, reset=False)

    print("\n" + "=" * 80)
    print("Ingestion & Upload Summary:")
    print(f" • PocketBase Records Uploaded: {upload_stats.get('pocketbase_uploaded', 0)}")
    print(f" • Qdrant Vectors Indexed: {upload_stats.get('qdrant_uploaded', 0)}")
    print("=" * 80)

if __name__ == "__main__":
    run_mba_ingestion()
