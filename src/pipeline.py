"""
Core ETL Pipeline Orchestrator.
Coordinates scanning, parsing, filtering, normalizing, chunking, and exporting.
"""
from pathlib import Path
from typing import Any, Dict, List, Optional
from tqdm import tqdm
from rich.console import Console
from rich.table import Table

from src.config import ETLConfig
from src.parser import SubtitleParser, ParsedSubtitle
from src.normalizer import TextNormalizer
from src.classifier import ContentClassifier
from src.chunker import RecursiveChunker, KnowledgeChunk
from src.exporter import DataExporter

console = Console()


class TranscriptETLPipeline:
    """End-to-End ETL Pipeline for Udemy Course Transcripts."""

    def __init__(self, config: Optional[ETLConfig] = None):
        self.config = config or ETLConfig()
        self.parser = SubtitleParser(default_course_title=self.config.default_course_title)
        self.normalizer = TextNormalizer(config=self.config)
        self.classifier = ContentClassifier(config=self.config)
        self.chunker = RecursiveChunker(config=self.config)
        self.exporter = DataExporter(config=self.config)

    def scan_files(self) -> List[Path]:
        """Discovers all supported subtitle files in input directory recursively."""
        if not self.config.input_dir.exists():
            return []

        files: List[Path] = []
        for ext in self.config.supported_extensions:
            for p in self.config.input_dir.rglob(f"*{ext}"):
                if any(ignored in p.parts for ignored in ("raw_lectures", "node_modules", ".git", "temp", "cache")):
                    continue
                files.append(p)
        return sorted(files)

    def run(self) -> Dict[str, Any]:
        """Executes the complete ETL pipeline."""
        console.print("[bold blue]Starting Udemy Course Transcript ETL Pipeline...[/bold blue]")
        files = self.scan_files()

        if not files:
            console.print(f"[yellow]No subtitle files found in '{self.config.input_dir}'.[/yellow]")
            console.print("[dim]Tip: Drop .vtt or .srt files into that folder, or run with --generate-samples[/dim]")
            return {"status": "empty", "files_found": 0}

        console.print(f"[cyan]Found {len(files)} subtitle files.[/cyan] Beginning processing...\n")

        all_chunks: List[KnowledgeChunk] = []
        processed_lectures = 0
        excluded_lectures: List[Dict[str, str]] = []
        category_stats: Dict[str, int] = {}
        total_words = 0
        total_tokens = 0
        framework_chunks_count = 0

        # Processing loop with tqdm progress bar
        with tqdm(total=len(files), desc="Processing Course Files", unit="file") as pbar:
            for file_path in files:
                # 1. Parse Subtitle(s) - handles both multi-lecture section files and single lecture files
                parsed_list: List[ParsedSubtitle] = self.parser.parse_file_all(file_path, root_dir=self.config.input_dir)

                for parsed in parsed_list:
                    if not parsed.raw_lines:
                        continue

                    # 2. Domain Exclusion Filter (e.g. Technical WordPress hosting/server tutorials)
                    raw_preview = " ".join(parsed.raw_lines)
                    should_exclude, reason = self.classifier.should_exclude(
                        section_name=parsed.section_name,
                        lecture_title=parsed.lecture_title,
                        text_content=raw_preview
                    )

                    if should_exclude:
                        lec_id = f"S{parsed.section_number:02d}_L{parsed.lecture_number:02d}" if parsed.section_number and parsed.lecture_number else file_path.name
                        excluded_lectures.append({
                            "file": lec_id,
                            "section": parsed.section_name,
                            "lecture": parsed.lecture_title,
                            "reason": reason
                        })
                        continue

                    # 3. Clean and Normalize Text
                    cleaned_text = self.normalizer.normalize(parsed.raw_lines)
                    if not cleaned_text:
                        continue

                    # 4. Classify Domain Category
                    category = self.classifier.classify_category(
                        section_name=parsed.section_name,
                        lecture_title=parsed.lecture_title,
                        text_content=cleaned_text
                    )

                    # 5. Token-Aware Chunking & Framework Detection
                    chunks = self.chunker.create_chunks(
                        course_title=parsed.course_title,
                        section_name=parsed.section_name,
                        lecture_title=parsed.lecture_title,
                        category=category,
                        cleaned_text=cleaned_text,
                        section_number=parsed.section_number,
                        lecture_number=parsed.lecture_number,
                        framework_detector=self.classifier.is_framework
                    )

                    for chunk in chunks:
                        all_chunks.append(chunk)
                        category_stats[chunk.category] = category_stats.get(chunk.category, 0) + 1
                        total_words += chunk.word_count
                        total_tokens += (chunk.token_count or 0)
                        if chunk.is_framework:
                            framework_chunks_count += 1

                    processed_lectures += 1

                pbar.update(1)

        # 6. Prepare summary metrics
        summary_stats = {
            "total_files_scanned": len(files),
            "total_lectures_retained": processed_lectures,
            "total_lectures_excluded": len(excluded_lectures),
            "total_knowledge_chunks": len(all_chunks),
            "total_words_extracted": total_words,
            "total_tokens_extracted": total_tokens,
            "framework_chunks_count": framework_chunks_count,
            "category_distribution": category_stats,
            "excluded_items": excluded_lectures
        }

        # 7. Export outputs to JSON files
        exported_files = self.exporter.export_all(all_chunks, summary_stats)

        # 8. Print Rich Summary Report
        self._print_summary_report(summary_stats, exported_files)

        return {
            "status": "success",
            "summary": summary_stats,
            "exported_files": exported_files
        }

    def _print_summary_report(self, stats: Dict[str, Any], exported_files: Dict[str, Path]):
        """Prints a styled terminal summary table."""
        console.print("\n")
        console.rule("[bold green]ETL Pipeline Execution Summary[/bold green]")

        # Main metrics table
        metrics_table = Table(title="Extraction Metrics", show_header=True, header_style="bold magenta")
        metrics_table.add_column("Metric", style="cyan")
        metrics_table.add_column("Value", style="bold white", justify="right")

        metrics_table.add_row("Total Subtitle Files Scanned", str(stats["total_files_scanned"]))
        metrics_table.add_row("Retained & Processed Lectures", f"[green]{stats['total_lectures_retained']}[/green]")
        metrics_table.add_row("Excluded Lectures (WP Setup/Tech)", f"[yellow]{stats['total_lectures_excluded']}[/yellow]")
        metrics_table.add_row("Total Knowledge Chunks Generated", f"[bold green]{stats['total_knowledge_chunks']}[/bold green]")
        metrics_table.add_row("Actionable Framework Chunks", f"[bold cyan]{stats['framework_chunks_count']}[/bold cyan]")
        metrics_table.add_row("Total Words Extracted", f"{stats['total_words_extracted']:,}")
        metrics_table.add_row("Total Tokens Extracted", f"{stats['total_tokens_extracted']:,}")

        console.print(metrics_table)

        # Categories table
        if stats["category_distribution"]:
            cat_table = Table(title="Knowledge Chunks by Category", show_header=True, header_style="bold blue")
            cat_table.add_column("Domain Category", style="cyan")
            cat_table.add_column("Chunks", justify="right", style="bold white")

            for cat, count in stats["category_distribution"].items():
                cat_table.add_row(cat, str(count))

            console.print(cat_table)

        # Excluded items table
        if stats["excluded_items"]:
            exc_table = Table(title="Excluded Lectures (Domain Filter Audit)", show_header=True, header_style="bold red")
            exc_table.add_column("Lecture File", style="dim")
            exc_table.add_column("Section / Title", style="yellow")
            exc_table.add_column("Exclusion Reason", style="red")

            for item in stats["excluded_items"]:
                exc_table.add_row(item["file"], f"{item['section']} - {item['lecture']}", item["reason"])

            console.print(exc_table)

        # Output paths
        console.print("\n[bold green]Exported Deliverables:[/bold green]")
        for name, path in exported_files.items():
            console.print(f" • [cyan]{name}:[/cyan] [dim]{path}[/dim]")
        console.rule("[bold green]Pipeline Completed Successfully[/bold green]")
