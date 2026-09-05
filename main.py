"""
Udemy Course Transcript ETL Pipeline CLI Entry Point.
Supports raw files, ZIP unpacking, JSON imports, automated downloads, and live cloud indexing to Qdrant & PocketBase.
"""
import argparse
import json
import os
import shutil
import sys
import zipfile
from pathlib import Path
from dotenv import load_dotenv

from src.config import ETLConfig
from src.pipeline import TranscriptETLPipeline
from src.mock_generator import MockDataGenerator
from src.downloader import UdemyDownloader
from src.uploader import CloudDatabaseUploader

load_dotenv()


def unpack_zip_archive(zip_path: Path, target_dir: Path):
    """Extracts a downloaded ZIP archive directly into target subtitle directory."""
    print(f"Unpacking ZIP archive '{zip_path}' into '{target_dir}'...")
    target_dir.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(zip_path, "r") as z:
        z.extractall(target_dir)
    print("Unpack completed successfully.")


def import_json_dump(json_path: Path, target_dir: Path):
    """Converts a browser-dumped udemy_all_transcripts.json into raw VTT folder structure."""
    print(f"Importing transcripts from JSON dump '{json_path}' into '{target_dir}'...")
    target_dir.mkdir(parents=True, exist_ok=True)
    data = json.loads(json_path.read_text(encoding="utf-8"))
    sections = data.get("sections", [])
    total_created = 0

    for sec in sections:
        sec_name = sec.get("section_name", "Section 01 - General")
        sec_dir = target_dir / sec_name
        sec_dir.mkdir(parents=True, exist_ok=True)

        for lec in sec.get("lectures", []):
            raw_content = lec.get("raw_content", "")
            if not raw_content:
                continue
            lec_num = lec.get("lecture_number", 1)
            lec_title = lec.get("lecture_title", f"Lecture {lec_num}")
            file_name = f"{lec_num:02d} - {lec_title}.vtt"
            (sec_dir / file_name).write_text(raw_content, encoding="utf-8")
            total_created += 1

    print(f"Created {total_created} transcript files from JSON dump.")


def main():
    default_input = "sections"

    parser = argparse.ArgumentParser(
        description="Production-Grade Udemy Course Transcript ETL Pipeline for Qdrant & PocketBase."
    )

    parser.add_argument(
        "--input", "-i",
        type=str,
        default=default_input,
        help=f"Root input directory containing course folders and .vtt/.srt/.txt files (default: {default_input})"
    )

    parser.add_argument(
        "--output", "-o",
        type=str,
        default="output",
        help="Output directory for structured JSON files (default: output)"
    )

    parser.add_argument(
        "--target-tokens",
        type=int,
        default=600,
        help="Target chunk size in tokens (default: 600)"
    )

    parser.add_argument(
        "--overlap-tokens",
        type=int,
        default=60,
        help="Chunk overlap in tokens (default: 60)"
    )

    parser.add_argument(
        "--course-title",
        type=str,
        default="Digital Marketing Strategy Course",
        help="Course title metadata (default: 'Digital Marketing Strategy Course')"
    )

    parser.add_argument(
        "--upload",
        action="store_true",
        help="Upload processed Knowledge Chunks to Qdrant Vector DB & PocketBase using Gemini Embeddings"
    )

    parser.add_argument(
        "--reset-db",
        action="store_true",
        help="Clean/reset target knowledge collections in PocketBase and Qdrant before uploading fresh data"
    )

    parser.add_argument(
        "--unpack",
        type=str,
        default=None,
        help="Path to a downloaded udemy_course_transcripts.zip file to unpack and process"
    )

    parser.add_argument(
        "--import-json",
        type=str,
        default=None,
        help="Path to udemy_all_transcripts.json dump to import and process"
    )

    parser.add_argument(
        "--generate-samples",
        action="store_true",
        help="Generate realistic test subtitle files (.vtt/.srt) across marketing and technical domains"
    )

    parser.add_argument(
        "--download",
        type=str,
        default=None,
        help="Udemy Course URL or Course ID to download captions for via API"
    )

    parser.add_argument(
        "--token",
        type=str,
        default=None,
        help="Udemy Bearer Access Token for authenticated curriculum download"
    )

    parser.add_argument(
        "--cookie",
        type=str,
        default=None,
        help="Udemy Session Cookie for authenticated curriculum download"
    )

    args = parser.parse_args()

    input_path = Path(args.input)

    # 1. Handle ZIP unpack
    if args.unpack:
        zip_file = Path(args.unpack)
        if zip_file.exists():
            unpack_zip_archive(zip_file, input_path)
        else:
            print(f"Error: ZIP file '{args.unpack}' not found.")
            sys.exit(1)

    # 2. Handle JSON dump import
    if args.import_json:
        json_file = Path(args.import_json)
        if json_file.exists():
            import_json_dump(json_file, input_path)
        else:
            print(f"Error: JSON file '{args.import_json}' not found.")
            sys.exit(1)

    # 3. Handle Mock Sample Generation
    if args.generate_samples:
        generator = MockDataGenerator(base_dir=input_path)
        created = generator.generate_all()
        print(f"Successfully generated {len(created)} sample subtitle files in '{args.input}'.")

    # 4. Handle Udemy Automated Downloader via API
    if args.download:
        downloader = UdemyDownloader(
            bearer_token=args.token,
            cookie=args.cookie,
            output_dir=input_path
        )
        downloader.download_course_subtitles(args.download)

    # 5. Run ETL Pipeline
    config = ETLConfig(
        input_dir=input_path,
        output_dir=Path(args.output),
        categories_output_dir=Path(args.output) / "categories",
        target_tokens=args.target_tokens,
        overlap_tokens=args.overlap_tokens,
        default_course_title=args.course_title
    )

    pipeline = TranscriptETLPipeline(config=config)
    result = pipeline.run()

    # 6. Handle Live Cloud Upload
    if args.upload and result.get("status") == "success":
        # Load generated knowledge chunks
        json_path = Path(args.output) / "knowledge_chunks.json"
        if json_path.exists():
            raw_chunks_data = json.loads(json_path.read_text(encoding="utf-8"))
            from src.chunker import KnowledgeChunk
            chunks_to_upload = [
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
                ) for c in raw_chunks_data
            ]
            uploader = CloudDatabaseUploader()
            uploader.upload_all(chunks_to_upload, reset=args.reset_db)


if __name__ == "__main__":
    main()
