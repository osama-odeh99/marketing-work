"""
Text Normalizer and Cleaner for Subtitle Transcripts.
Reconstructs broken sentences, removes filler speech, and strips intro/outro video fluff.
"""
import re
from typing import List, Optional
from src.config import ETLConfig


class TextNormalizer:
    """Normalizes raw subtitle text lines into clean, coherent, publication-ready prose."""

    def __init__(self, config: Optional[ETLConfig] = None):
        self.config = config or ETLConfig()
        # Compile filler word regexes (including surrounding commas/spaces)
        self.filler_patterns = [
            re.compile(r"(?:,\s*)?" + p + r"(?:,\s*)?", re.IGNORECASE) for p in self.config.filler_words
        ]
        # Compile intro/outro phrase regexes (including trailing punctuation)
        self.intro_outro_patterns = [
            re.compile(p + r"[\s!.,;:]*", re.IGNORECASE) for p in self.config.intro_outro_phrases
        ]

    def normalize(self, raw_lines: List[str]) -> str:
        """
        Executes full normalization pipeline:
        1. Line merging & sentence reconstruction
        2. Hyphenation repair
        3. Fluff phrase stripping (intro/outro)
        4. Filler word removal
        5. Duplicate phrase reduction
        6. Whitespace & punctuation correction
        """
        if not raw_lines:
            return ""

        # Step 1: Reconstruct sentences across subtitle breaks
        merged_text = self._merge_lines(raw_lines)

        # Step 2: Strip video intro/outro canned phrases
        text_without_fluff = self._strip_intro_outro(merged_text)

        # Step 3: Remove speech filler words
        cleaned_text = self._remove_filler_words(text_without_fluff)

        # Step 4: Fix repetitive artifacts & punctuation
        final_text = self._clean_punctuation_and_whitespace(cleaned_text)

        return final_text

    def _merge_lines(self, lines: List[str]) -> str:
        """Merges fragmented subtitle lines into continuous prose respecting punctuation."""
        if not lines:
            return ""

        merged_chunks = []
        for i, line in enumerate(lines):
            line = line.strip()
            if not line:
                continue

            # Handle word split with hyphen at end of line (e.g. "optimi-", "zation")
            if line.endswith("-") and len(line) > 1 and not line.endswith(" --"):
                line = line[:-1]
                merged_chunks.append(line)
            else:
                if merged_chunks and lines[i - 1].strip().endswith("-"):
                    merged_chunks.append(line)
                else:
                    if merged_chunks:
                        merged_chunks.append(" " + line)
                    else:
                        merged_chunks.append(line)

        raw_joined = "".join(merged_chunks)

        # Fix broken spaced words like "e - mail" -> "email", "A / B" -> "A/B"
        raw_joined = re.sub(r"\b([a-zA-Z])\s*-\s*([a-zA-Z])\b", r"\1-\2", raw_joined)
        raw_joined = re.sub(r"\b([a-zA-Z])\s*/\s*([a-zA-Z])\b", r"\1/\2", raw_joined)

        return raw_joined

    def _strip_intro_outro(self, text: str) -> str:
        """Removes repetitive teacher greetings, outro sign-offs, and call-to-reviews."""
        cleaned = text
        for pattern in self.intro_outro_patterns:
            cleaned = pattern.sub(" ", cleaned)

        # Strip remaining dangling transitions at the start
        cleaned = re.sub(r"^(?:So|Now|Alright|Okay|All right)[,\s]+", "", cleaned, flags=re.IGNORECASE)
        return cleaned

    def _remove_filler_words(self, text: str) -> str:
        """Removes speech disfluencies (um, uh, you know, etc.)."""
        cleaned = text
        for pattern in self.filler_patterns:
            cleaned = pattern.sub(" ", cleaned)
        return cleaned

    def _clean_punctuation_and_whitespace(self, text: str) -> str:
        """Fixes punctuation spacing, multiple spaces, duplicate words, and capitalizations."""
        # 1. Deduplicate consecutive repeated phrases (e.g. "we will we will", "in the in the")
        text = re.sub(r"\b(\w+(?:\s+\w+){0,3})\s+\1\b", r"\1", text, flags=re.IGNORECASE)

        # 2. Fix duplicate or mixed punctuation (e.g. ", ,", ", .", "! .", "..")
        text = re.sub(r",\s*,+", ", ", text)
        text = re.sub(r",\s*\.", ".", text)
        text = re.sub(r"\.\s*,", ".", text)
        text = re.sub(r"([.!?])[\s.!?]+", r"\1 ", text)

        # 3. Strip orphan punctuation at start of text or sentence
        text = re.sub(r"^[\s,.:;!?-]+", "", text)
        text = re.sub(r"(?<=\.\s)[\s,;:?-]+", "", text)

        # 4. Collapse multiple spaces
        text = re.sub(r"[ \t]+", " ", text)
        text = re.sub(r"\n{3,}", "\n\n", text)

        # 5. Fix spaces around punctuation, preserving numbers like 16:9, 2.5s, $100
        # Remove space before punctuation
        text = re.sub(r"\s+([,.;?!])", r"\1", text)
        # Add space after comma/semicolon/period if followed by a letter
        text = re.sub(r"([,;])(?=[a-zA-Z])", r"\1 ", text)
        text = re.sub(r"([.?!])(?=[a-zA-Z])", r"\1 ", text)
        # For colons, only add space if NOT between numbers (protect 16:9, 1:1)
        text = re.sub(r"(?<!\d):(?!\d)(?=[a-zA-Z])", ": ", text)

        # 6. Fix sentence casing after period
        def capitalize_match(match):
            return match.group(1) + match.group(2).upper()

        text = re.sub(r"(^|[.!?]\s+)([a-z])", capitalize_match, text)

        # 7. Strip trailing orphan punctuation at the end of text
        text = re.sub(r"[\s,;:-]+$", "", text)
        if text and not text.endswith((".", "!", "?", '"', "'")):
            text += "."

        return text.strip()
