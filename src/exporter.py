"""
Multi-Format Exporter for Qdrant Vector DB, PocketBase Relational DB, and Domain Partitions.
"""
import json
import re
from pathlib import Path
from typing import Any, Dict, List
from src.chunker import KnowledgeChunk
from src.config import ETLConfig


class DataExporter:
    """Exports structured Knowledge Chunks into multi-format destinations and vector-ready payloads."""

    def __init__(self, config: ETLConfig):
        self.config = config

    def export_all(
        self,
        chunks: List[KnowledgeChunk],
        summary_stats: Dict[str, Any]
    ) -> Dict[str, Path]:
        """
        Executes all export targets:
        1. Unified knowledge_chunks.json
        2. PocketBase collection batch import JSON
        3. Qdrant vector point upsert payload JSON
        4. Category-partitioned JSON files
        5. ETL audit summary report JSON
        """
        # Ensure output directories exist
        self.config.output_dir.mkdir(parents=True, exist_ok=True)
        self.config.categories_output_dir.mkdir(parents=True, exist_ok=True)

        exported_files: Dict[str, Path] = {}

        # 1. Unified Knowledge Chunks JSON
        main_json_path = self.config.output_dir / "knowledge_chunks.json"
        main_data = [c.to_dict() for c in chunks]
        with open(main_json_path, "w", encoding="utf-8") as f:
            json.dump(main_data, f, indent=2, ensure_ascii=False)
        exported_files["knowledge_chunks"] = main_json_path

        # 2. PocketBase Ready JSON
        pb_path = self.config.output_dir / "pocketbase_ready.json"
        pb_records = []
        for c in chunks:
            pb_records.append({
                "chunk_id": c.id,
                "course_title": c.course_title,
                "section": c.section,
                "lecture": c.lecture,
                "category": c.category,
                "is_framework": c.is_framework,
                "content": c.content,
                "word_count": c.word_count,
                "token_count": c.token_count,
                "chunk_index": c.chunk_index
            })
        with open(pb_path, "w", encoding="utf-8") as f:
            json.dump({"collection": "course_knowledge", "records": pb_records}, f, indent=2, ensure_ascii=False)
        exported_files["pocketbase"] = pb_path

        # 3. Qdrant Ready JSON (Vector Payload Format)
        qdrant_path = self.config.output_dir / "qdrant_ready.json"
        qdrant_points = []
        for c in chunks:
            qdrant_points.append({
                "id": c.id,
                "payload": {
                    "course_title": c.course_title,
                    "section": c.section,
                    "lecture": c.lecture,
                    "category": c.category,
                    "is_framework": c.is_framework,
                    "content": c.content,
                    "word_count": c.word_count,
                    "token_count": c.token_count,
                    "chunk_index": c.chunk_index
                }
            })
        with open(qdrant_path, "w", encoding="utf-8") as f:
            json.dump({"points": qdrant_points}, f, indent=2, ensure_ascii=False)
        exported_files["qdrant"] = qdrant_path

        # 4. Partition by Category
        category_map: Dict[str, List[Dict[str, Any]]] = {}
        for c in chunks:
            cat_slug = self._slugify(c.category)
            if cat_slug not in category_map:
                category_map[cat_slug] = []
            category_map[cat_slug].append(c.to_dict())

        for cat_slug, cat_chunks in category_map.items():
            cat_file = self.config.categories_output_dir / f"{cat_slug}.json"
            with open(cat_file, "w", encoding="utf-8") as f:
                json.dump({
                    "category": cat_chunks[0]["category"],
                    "total_chunks": len(cat_chunks),
                    "chunks": cat_chunks
                }, f, indent=2, ensure_ascii=False)
            exported_files[f"category_{cat_slug}"] = cat_file

        # 5. ETL Summary Audit Report
        report_path = self.config.output_dir / "etl_summary_report.json"
        with open(report_path, "w", encoding="utf-8") as f:
            json.dump(summary_stats, f, indent=2, ensure_ascii=False)
        exported_files["summary_report"] = report_path

        return exported_files

    def _slugify(self, text: str) -> str:
        """Converts text into safe filename slug."""
        text = text.lower().replace("&", "and")
        text = re.sub(r"[^\w\s-]", "", text)
        return re.sub(r"[\s_-]+", "_", text).strip("_")
