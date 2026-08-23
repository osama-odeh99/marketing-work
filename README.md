# Udemy Course Transcript ETL Pipeline

A high-performance, modular Python ETL pipeline to parse, clean, filter, and structure Udemy subtitle transcripts (`.vtt` and `.srt`) into vector-ready Knowledge Chunks for **Qdrant Vector Database** and relational storage for **PocketBase**.

---

## Architecture Overview

```
marketing work/
├── data/
│   └── raw_subtitles/                  # Input directory for .vtt / .srt files
│       ├── Section 01 - Core Strategy & Foundations/
│       ├── Section 02 - WordPress Technical Setup/ (Filtered by Domain Filter)
│       ├── Section 03 - Conversion Funnels & Landing Pages/
│       ├── Section 04 - Direct Response Copywriting/
│       ├── Section 05 - Meta & Facebook Ads Mastery/
│       ├── Section 06 - Google Ads & Search Intent/
│       ├── Section 07 - SEO & Algorithm Optimization/
│       ├── Section 08 - GA4 Analytics & Attribution/
│       └── Section 09 - AI Marketing & Midjourney/
├── output/
│   ├── knowledge_chunks.json           # Unified knowledge base JSON
│   ├── pocketbase_ready.json           # Relational schema batch import
│   ├── qdrant_ready.json               # Vector payload points for Qdrant
│   ├── categories/                     # Domain-partitioned JSON files
│   │   ├── conversion_and_funnels.json
│   │   ├── copywriting.json
│   │   ├── meta_ads.json
│   │   ├── google_ads.json
│   │   ├── seo.json
│   │   ├── analytics.json
│   │   └── midjourney.json
│   └── etl_summary_report.json         # Complete audit stats & exclusion logs
├── src/
│   ├── config.py                       # Configuration & domain filtering rules
│   ├── parser.py                       # WebVTT & SubRip (.srt) parser
│   ├── normalizer.py                   # Sentence repair, filler & fluff removal
│   ├── classifier.py                   # Technical WP exclusion & domain tagging
│   ├── chunker.py                      # Recursive token chunking with 10% overlap
│   ├── exporter.py                     # Multi-format exports (Qdrant/PocketBase)
│   ├── downloader.py                   # Automated Udemy API curriculum downloader
│   ├── mock_generator.py               # Marketing sample generator
│   └── pipeline.py                     # Core pipeline orchestrator
├── main.py                             # CLI entry point
├── requirements.txt                    # Python dependencies
└── README.md
```

---

## Key Features

### 1. Robust Input Parsing
- Seamlessly handles both **WebVTT (`.vtt`)** and **SubRip (`.srt`)** subtitle formats.
- Strips timestamps (`00:00:00.000 --> 00:00:04.000`), numeric cue indices, header cues (`WEBVTT`, `NOTE`, `STYLE`), positioning parameters, and voice/HTML tags (`<v Speaker>`, `<b>`, `<i>`).
- Automatically derives `course_title`, `section_number`, `section_name`, `lecture_number`, and `lecture_title` from directory and filename patterns.

### 2. Intelligent Text Normalization
- **Sentence Reconstruction:** Merges subtitle fragments split by 35-character line length into fluid, grammatically intact sentences.
- **Hyphen Repair:** De-hyphenates words broken across subtitle lines (`optimi-` `zation` $\to$ `optimization`).
- **Filler Word Stripping:** Eliminates speech disfluencies (`um`, `uh`, `you know`, `like I said`, `so basically`).
- **Fluff Removal:** Strips canned video intro/outro lines (`"Welcome back to this lecture"`, `"See you in the next video"`, `"Don't forget to review"`).

### 3. Domain-Specific Content Filtering
- **Technical WordPress Exclusion:** Automatically drops non-marketing server setup tutorials (cPanel, MySQL database creation, FileZilla FTP, PHP settings, DNS nameservers).
- **Domain Categorization:** Classifies retained content into:
  - `Conversion & Funnels`
  - `Copywriting`
  - `Meta Ads`
  - `Google Ads`
  - `SEO`
  - `Analytics`
  - `AI Marketing`
  - `Midjourney`
  - `Email Marketing`
- **Framework Detection:** Detects actionable formulas, blueprints, step-by-step methodologies, and Midjourney parameter templates, setting `is_framework: true`.

### 4. Recursive Character & Token Chunking
- Target Chunk Size: **600 tokens** (~2,400 characters).
- Overlap: **10%** (~60 tokens).
- Hierarchical Split: Paragraphs (`\n\n`) $\to$ Sentences (`. `) $\to$ Clauses (`; `) $\to$ Words.
- Token counting powered by `tiktoken` (`cl100k_base`).

### 5. Multi-Format Vector & Database Exports
- **`output/knowledge_chunks.json`**: Complete structured knowledge dataset.
- **`output/pocketbase_ready.json`**: Pre-formatted for PocketBase collection batch import.
- **`output/qdrant_ready.json`**: Pre-formatted for Qdrant point batch upsert.
- **`output/categories/*.json`**: Partitioned files per marketing discipline.
- **`output/etl_summary_report.json`**: Execution audit log with filtering breakdown.

---

## Quickstart & Usage

### 1. Setup Environment
```bash
# Create virtual environment
python -m venv .venv

# Activate (Windows PowerShell)
.venv\Scripts\Activate.ps1

# Install requirements
pip install -r requirements.txt
```

### 2. Run with Sample Data
To generate realistic sample subtitles and run the full ETL pipeline immediately:
```bash
.venv\Scripts\python.exe main.py --generate-samples
```

### 3. Process Custom Downloaded Subtitles
Place your `.vtt` or `.srt` files into `data/raw_subtitles/` (organized by section folders or flat), then run:
```bash
.venv\Scripts\python.exe main.py
```

### 4. Automated Udemy Subtitle Download (Enrolled Course)
If you have an active enrollment in the course:
1. Open Google Chrome/Edge, log in to [udemy.com](https://www.udemy.com).
2. Press `F12` $\to$ **Application** $\to$ **Cookies** $\to$ `https://www.udemy.com`.
3. Copy your `access_token` cookie value.
4. Run:
```bash
.venv\Scripts\python.exe main.py --download "https://www.udemy.com/course/digital-marketing-strategy-course-wordpress-seo-instagram-facebook/learn/lecture/12057704" --token "YOUR_ACCESS_TOKEN"
```

---

## Output Schema Example

### `knowledge_chunks.json`
```json
[
  {
    "id": "c76f6e80-7798-4c8d-801e-2e212faec2ef",
    "course_title": "Digital Marketing Strategy Course",
    "section": "Direct Response Copywriting",
    "lecture": "The AIDA and PAS Copywriting Formulas",
    "category": "Copywriting",
    "is_framework": true,
    "content": "Mastering direct response copywriting requires mastering two timeless frameworks: AIDA and PAS. The PAS Framework (Problem, Agitate, Solution) is the most reliable formula for cold traffic ads: Problem: Call out the specific, burning frustration your ideal customer experiences today. Agitate: Intensify the emotional stakes and long-term consequences of leaving the problem unsolved. Solution: Present your product as the only logical, frictionless bridge to their desired outcome...",
    "word_count": 138,
    "token_count": 162,
    "chunk_index": 0
  }
]
```

### `qdrant_ready.json`
```json
{
  "points": [
    {
      "id": "c76f6e80-7798-4c8d-801e-2e212faec2ef",
      "payload": {
        "course_title": "Digital Marketing Strategy Course",
        "section": "Direct Response Copywriting",
        "lecture": "The AIDA and PAS Copywriting Formulas",
        "category": "Copywriting",
        "is_framework": true,
        "content": "...",
        "word_count": 138,
        "token_count": 162,
        "chunk_index": 0
      }
    }
  ]
}
```
