"""
Domain Classification, Content Filtering, and Framework Detection.
Filters out technical WordPress setup and classifies high-value marketing knowledge.
"""
import re
from typing import Dict, List, Optional, Tuple
from src.config import ETLConfig


class ContentClassifier:
    """Classifies marketing transcripts and filters out purely technical WordPress infrastructure lectures."""

    def __init__(self, config: Optional[ETLConfig] = None):
        self.config = config or ETLConfig()

        # Compile blacklist patterns for technical WP setup
        self.blacklist_patterns = [
            re.compile(re.escape(k), re.IGNORECASE) for k in self.config.technical_wp_blacklist
        ]

        # Compile framework indicator patterns
        self.framework_patterns = [
            re.compile(r"\b" + re.escape(w) + r"\b", re.IGNORECASE)
            for w in self.config.framework_indicators
        ]

    def should_exclude(self, section_name: str, lecture_title: str, text_content: str) -> Tuple[bool, str]:
        """
        Determines whether a lecture should be excluded based on technical WordPress setup criteria.
        Returns (is_excluded, reason).
        """
        combined_meta = f"{section_name} {lecture_title}".lower()
        content_preview = text_content[:1500].lower()

        # Check section and title against technical blacklist
        for term in self.config.technical_wp_blacklist:
            pattern = re.compile(r"\b" + re.escape(term) + r"\b", re.IGNORECASE)
            if pattern.search(combined_meta):
                return True, f"Metadata matched technical blacklist keyword: '{term}'"

        # Check content body density for pure technical server/cpanel/hosting terms
        tech_score = 0
        matched_terms = []
        for term in self.config.technical_wp_blacklist:
            pattern = re.compile(r"\b" + re.escape(term) + r"\b", re.IGNORECASE)
            count = len(pattern.findall(content_preview))
            if count > 0:
                tech_score += count
                matched_terms.append(term)

        # If heavy technical server jargon is detected without strategic marketing context
        if tech_score >= 3 and not self._has_marketing_override(combined_meta, content_preview):
            return True, f"Content body dominated by technical setup terms: {matched_terms[:3]}"

        return False, ""

    def _has_marketing_override(self, meta: str, content: str) -> bool:
        """Protects marketing strategy lectures that might casually mention WordPress (e.g. SEO plugins strategy)."""
        marketing_signals = [
            "strategy", "conversion", "seo", "funnel", "copywriting",
            "traffic", "analytics", "ranking", "framework", "ad"
        ]
        return any(sig in meta or sig in content for sig in marketing_signals)

    def classify_category(self, section_name: str, lecture_title: str, text_content: str) -> str:
        """
        Assigns the best matching high-value domain category to the content.
        Categories: Conversion & Funnels, Copywriting, Meta Ads, Google Ads, SEO, Analytics, AI Marketing, Midjourney, Email Marketing.
        """
        search_text = f"{section_name} {lecture_title} {text_content}".lower()
        category_scores: Dict[str, int] = {}

        for category, keywords in self.config.category_keywords.items():
            score = 0
            for kw in keywords:
                # Title matches have 3x weight
                title_pattern = re.compile(r"\b" + re.escape(kw) + r"\b", re.IGNORECASE)
                if title_pattern.search(f"{section_name} {lecture_title}"):
                    score += 3

                # Content body matches
                body_count = len(title_pattern.findall(text_content))
                score += body_count

            category_scores[category] = score

        # Find category with highest score
        best_category = max(category_scores, key=category_scores.get)
        if category_scores[best_category] > 0:
            return best_category

        return "Digital Marketing Strategy"

    def is_framework(self, text_chunk: str) -> bool:
        """Detects whether a chunk describes an actionable framework, formula, step-by-step system, or blueprint."""
        # 1. Check for explicit framework indicator words
        for pattern in self.framework_patterns:
            if pattern.search(text_chunk):
                return True

        # 2. Check for numbered step structures (e.g., "1. ", "Step 1:", "First pillar:")
        step_pattern = re.compile(r"(?:step\s*\d+|pillar\s*\d+|\b1\.\s+.*\b2\.\s+.*\b3\.)", re.IGNORECASE)
        if step_pattern.search(text_chunk):
            return True

        # 3. Check for Midjourney parameter recipes (e.g. "--ar 16:9 --v 6")
        if "--ar" in text_chunk or "--v " in text_chunk or "prompt formula" in text_chunk.lower():
            return True

        return False
