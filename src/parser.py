"""
Robust Subtitle & Transcript Parser for WebVTT (.vtt), SubRip (.srt), and Text (.txt) files.
Strips cue tags, timestamps, indices, voice metadata, and extracts lecture hierarchy.
"""
import html
import re
from dataclasses import dataclass
from pathlib import Path
from typing import List, Optional, Tuple


@dataclass
class ParsedSubtitle:
    file_path: Path
    course_title: str
    section_number: Optional[int]
    section_name: str
    lecture_number: Optional[int]
    lecture_title: str
    raw_lines: List[str]
    raw_text: str


class SubtitleParser:
    """Parses .vtt, .srt, and .txt transcript files into clean lines and lecture metadata."""

    # Regex patterns for timestamps
    TIMESTAMP_PATTERN = re.compile(
        r"^(?:\d{1,2}:)?\d{2}:\d{2}[,\.]\d{3}\s*-->\s*(?:\d{1,2}:)?\d{2}:\d{2}[,\.]\d{3}.*$",
        re.MULTILINE
    )

    # Standalone numeric cue indices (e.g. "1", "25", "102")
    CUE_INDEX_PATTERN = re.compile(r"^\d+\s*$", re.MULTILINE)

    # WebVTT Header & Block markers
    HEADER_PATTERN = re.compile(r"^(WEBVTT|NOTE|STYLE|REGION|Kind:|Language:).*$", re.IGNORECASE | re.MULTILINE)

    # HTML / Voice tags: <v Name>, </v>, <b>, </i>, <c.color>, <00:01.200>
    TAG_PATTERN = re.compile(r"<[^>]+>")

    # Position tags in VTT cues: align:start size:50% position:10% line:0%
    POSITION_TAG_PATTERN = re.compile(r"(?:align|size|position|line|vertical):[^\s]+", re.IGNORECASE)

    def __init__(self, default_course_title: str = "Digital Marketing Strategy Course"):
        self.default_course_title = default_course_title

    def extract_hierarchy_from_path(self, file_path: Path, root_dir: Optional[Path] = None) -> Tuple[str, Optional[int], str, Optional[int], str]:
        """
        Extracts (course_title, section_number, section_name, lecture_number, lecture_title)
        from file and directory naming conventions (supports S01_L01_Title.txt and Section/Lecture formats).
        """
        file_stem = file_path.stem
        # Strip language suffix if any (.en)
        file_stem = re.sub(r"\.(en|ar|es|fr|de|pt|ru|hi)$", "", file_stem, flags=re.IGNORECASE)

        section_number = None
        section_name = "General"
        lecture_number = None
        lecture_title = file_stem

        # Pattern 1: S01_L01_Title or S1_L10_Title
        s_l_match = re.match(r"^S(\d+)[\-_]L(\d+)[\-_](.+)$", file_stem, re.IGNORECASE)
        if s_l_match:
            try:
                section_number = int(s_l_match.group(1))
                lecture_number = int(s_l_match.group(2))
                section_name = f"Section {section_number:02d}"
                lecture_title = s_l_match.group(3).strip(" -_.")
            except ValueError:
                pass
        else:
            # Pattern 2: 01 - Title or Lecture 01 - Title
            lecture_match = re.match(
                r"^(?:lecture\s*)?(\d+)[\s\.\-_:]+(.+)$",
                file_stem,
                re.IGNORECASE
            )
            if lecture_match:
                try:
                    lecture_number = int(lecture_match.group(1))
                except ValueError:
                    lecture_number = None
                lecture_title = lecture_match.group(2).strip(" -_.")
            elif file_stem.isdigit():
                lecture_number = int(file_stem)
                lecture_title = f"Lecture {file_stem}"

            # Parent folder for section info
            parent_name = file_path.parent.name
            if parent_name and parent_name not in (".", "", "raw_subtitles", "data", "course data", "sections"):
                sec_match = re.match(
                    r"^(?:section\s*)?(\d+)[\s\.\-_:]+(.+)$",
                    parent_name,
                    re.IGNORECASE
                )
                if sec_match:
                    try:
                        section_number = int(sec_match.group(1))
                    except ValueError:
                        section_number = None
                    section_name = sec_match.group(2).strip(" -_.")
                else:
                    section_name = parent_name.strip(" -_.")

        lecture_title = re.sub(r"[\-_]+", " ", lecture_title).strip()
        section_name = re.sub(r"[\-_]+", " ", section_name).strip()

        return self.default_course_title, section_number, section_name, lecture_number, lecture_title

    def parse_section_file(self, file_path: Path) -> List[ParsedSubtitle]:
        """
        Parses an aggregated clean section file (from sections/*.txt) which contains
        multiple structured lectures demarcated by:
        ================================================================================
        FILE: S{sec}_L{lec}_{title}.txt
        ================================================================================
        Course: ...
        Section: ...
        Lecture X: ...
        ======================================================
        """
        content = ""
        for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
            try:
                content = file_path.read_text(encoding=encoding)
                break
            except UnicodeDecodeError:
                continue

        if not content:
            return []

        parts = re.split(r"(?=(?:^|\n)={20,}\r?\nFILE:\s*(?:MBA_)?S\d+_L\d+)", content)
        if len(parts) <= 1:
            single = self.parse_file(file_path)
            return [single] if single.raw_lines else []

        sec_header_match = re.search(r"#\s*((?:MBA_)?S\d+):\s*([^\r\n]+)\r?\n#\s*Course:\s*([^\r\n]+)", parts[0])
        default_sec_name = sec_header_match.group(2).strip() if sec_header_match else file_path.stem
        default_course_name = sec_header_match.group(3).strip() if sec_header_match else self.default_course_title

        parsed_lectures: List[ParsedSubtitle] = []

        for part in parts[1:]:
            header_match = re.search(
                r"FILE:\s*((?:MBA_)?S(\d+)_L(\d+)_[^\r\n]+)\r?\n={20,}\r?\n\s*Course:\s*([^\r\n]+)\r?\nSection:\s*([^\r\n]+)\r?\nLecture\s*(\d+):\s*([^\r\n]+)\r?\n={20,}\r?\n(.*)",
                part,
                re.DOTALL
            )
            if not header_match:
                continue

            sec_num = int(header_match.group(2))
            lec_num = int(header_match.group(3))
            course_name = header_match.group(4).strip() or default_course_name
            sec_name = header_match.group(5).strip() or default_sec_name
            lec_title = header_match.group(7).strip()
            body = header_match.group(8).strip()

            if not body or body.lower() == "no transcript available":
                continue

            lines = [l.strip() for l in body.splitlines() if l.strip()]
            if not lines:
                continue

            raw_text = " ".join(lines)

            parsed_lectures.append(
                ParsedSubtitle(
                    file_path=file_path,
                    course_title=course_name,
                    section_number=sec_num,
                    section_name=sec_name,
                    lecture_number=lec_num,
                    lecture_title=lec_title,
                    raw_lines=lines,
                    raw_text=raw_text
                )
            )

        return parsed_lectures

    def parse_file_all(self, file_path: Path, root_dir: Optional[Path] = None) -> List[ParsedSubtitle]:
        """
        Parses a file which may either be an aggregated multi-lecture section file
        or an individual lecture subtitle file (.vtt/.srt/.txt).
        """
        is_section_format = False
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                header_snippet = f.read(1024)
                if (("FILE: S" in header_snippet or "FILE: MBA_S" in header_snippet) and "Course:" in header_snippet) or header_snippet.startswith("####"):
                    is_section_format = True
        except Exception:
            pass

        if is_section_format:
            return self.parse_section_file(file_path)
        else:
            single = self.parse_file(file_path, root_dir)
            return [single] if single.raw_lines else []

    def parse_file(self, file_path: Path, root_dir: Optional[Path] = None) -> ParsedSubtitle:
        """Parses a .vtt, .srt, or .txt file into a ParsedSubtitle object."""
        content = ""
        for encoding in ("utf-8-sig", "utf-8", "cp1252", "latin-1"):
            try:
                content = file_path.read_text(encoding=encoding)
                break
            except UnicodeDecodeError:
                continue

        course_title, sec_num, sec_name, lec_num, lec_title = self.extract_hierarchy_from_path(file_path, root_dir)

        if not content:
            return ParsedSubtitle(
                file_path=file_path,
                course_title=course_title,
                section_number=sec_num,
                section_name=sec_name,
                lecture_number=lec_num,
                lecture_title=lec_title,
                raw_lines=[],
                raw_text=""
            )

        cleaned_lines = self._extract_text_lines(content)
        raw_text = " ".join(cleaned_lines)

        return ParsedSubtitle(
            file_path=file_path,
            course_title=course_title,
            section_number=sec_num,
            section_name=sec_name,
            lecture_number=lec_num,
            lecture_title=lec_title,
            raw_lines=cleaned_lines,
            raw_text=raw_text
        )

    def _extract_text_lines(self, content: str) -> List[str]:
        """Strips headers, cues, timestamps, tags, and returns clean subtitle text lines."""
        lines = content.splitlines()
        extracted: List[str] = []
        skip_block = False

        for line in lines:
            trimmed = line.strip()
            if not trimmed:
                skip_block = False
                continue

            # Check for header/style blocks
            if self.HEADER_PATTERN.match(trimmed):
                if trimmed.upper().startswith(("STYLE", "REGION", "NOTE")):
                    skip_block = True
                continue

            if skip_block:
                continue

            # Skip standalone cue index numbers
            if self.CUE_INDEX_PATTERN.match(trimmed):
                continue

            # Skip timestamp lines
            if self.TIMESTAMP_PATTERN.match(trimmed):
                continue

            # Strip HTML & Voice tags (<v Speaker>, <b>, etc.)
            clean_line = self.TAG_PATTERN.sub("", trimmed)
            clean_line = self.POSITION_TAG_PATTERN.sub("", clean_line)

            # Unescape HTML entities (&amp; -> &, &quot; -> ", etc.)
            clean_line = html.unescape(clean_line).strip()

            if clean_line:
                extracted.append(clean_line)

        return extracted
