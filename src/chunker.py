"""
Recursive Character & Token-Aware Chunker.
Splits normalized transcript text into high-value Knowledge Chunks with 10% overlap.
"""
import re
import uuid
from dataclasses import asdict, dataclass
from typing import Any, Callable, Dict, List, Optional

try:
    import tiktoken
    _TIKTOKEN_AVAILABLE = True
    _ENCODER = tiktoken.get_encoding("cl100k_base")
except Exception:
    _TIKTOKEN_AVAILABLE = False
    _ENCODER = None

from src.config import ETLConfig


@dataclass
class KnowledgeChunk:
    id: str
    course_title: str
    section: str
    lecture: str
    category: str
    is_framework: bool
    content: str
    word_count: int
    token_count: Optional[int] = None
    chunk_index: int = 0
    section_number: Optional[int] = None
    lecture_number: Optional[int] = None

    def to_dict(self) -> Dict[str, Any]:
        """Convert dataclass to standard output dictionary."""
        return {
            "id": self.id,
            "course_title": self.course_title,
            "section": self.section,
            "lecture": self.lecture,
            "category": self.category,
            "is_framework": self.is_framework,
            "content": self.content,
            "word_count": self.word_count,
            "token_count": self.token_count,
            "chunk_index": self.chunk_index
        }


class RecursiveChunker:
    """Recursively splits text into target token chunks with overlap while preserving semantic boundaries."""

    def __init__(self, config: Optional[ETLConfig] = None):
        self.config = config or ETLConfig()
        self.target_tokens = self.config.target_tokens
        self.overlap_tokens = self.config.overlap_tokens
        self.min_tokens = self.config.min_tokens

    def count_tokens(self, text: str) -> int:
        """Accurately count tokens using tiktoken (cl100k_base) or char/word estimation fallback."""
        if _TIKTOKEN_AVAILABLE and _ENCODER:
            try:
                return len(_ENCODER.encode(text))
            except Exception:
                pass
        # Fallback: ~4 characters per token
        return max(1, int(len(text) / self.config.approx_chars_per_token))

    def count_words(self, text: str) -> int:
        """Counts words in string."""
        return len(re.findall(r"\b\w+\b", text))

    def split_text_into_chunks(self, text: str) -> List[str]:
        """
        Splits text hierarchically using recursive separators:
        1. Paragraphs (\n\n)
        2. Sentences (. ! ?)
        3. Clauses (; ,)
        4. Words
        Maintains target_tokens size and overlap_tokens between successive chunks.
        """
        if not text.strip():
            return []

        total_tokens = self.count_tokens(text)
        if total_tokens <= self.target_tokens:
            return [text.strip()]

        # Split text into atomic sentences / semantic units
        sentences = self._split_into_sentences(text)
        if not sentences:
            return [text.strip()]

        chunks: List[str] = []
        current_sentences: List[str] = []
        current_token_count = 0

        for sentence in sentences:
            sentence_tokens = self.count_tokens(sentence)

            # If a single sentence is larger than target_tokens, split it by words
            if sentence_tokens > self.target_tokens:
                if current_sentences:
                    chunk_str = " ".join(current_sentences).strip()
                    if self.count_tokens(chunk_str) >= self.min_tokens:
                        chunks.append(chunk_str)
                    current_sentences = []
                    current_token_count = 0

                sub_parts = self._split_long_sentence(sentence, self.target_tokens)
                for part in sub_parts[:-1]:
                    if self.count_tokens(part) >= self.min_tokens:
                        chunks.append(part)
                if sub_parts:
                    current_sentences = [sub_parts[-1]]
                    current_token_count = self.count_tokens(sub_parts[-1])
                continue

            if current_token_count + sentence_tokens > self.target_tokens and current_sentences:
                # Emit current chunk
                chunk_str = " ".join(current_sentences).strip()
                if self.count_tokens(chunk_str) >= self.min_tokens:
                    chunks.append(chunk_str)

                # Build overlap window for next chunk
                overlap_sentences: List[str] = []
                overlap_count = 0
                for s in reversed(current_sentences):
                    s_tokens = self.count_tokens(s)
                    if overlap_count + s_tokens <= self.overlap_tokens:
                        overlap_sentences.insert(0, s)
                        overlap_count += s_tokens
                    else:
                        break

                current_sentences = overlap_sentences + [sentence]
                current_token_count = self.count_tokens(" ".join(current_sentences))
            else:
                current_sentences.append(sentence)
                current_token_count += sentence_tokens

        # Add remaining sentences
        if current_sentences:
            chunk_str = " ".join(current_sentences).strip()
            if self.count_tokens(chunk_str) >= self.min_tokens:
                chunks.append(chunk_str)
            elif chunks:
                # Append residual text to previous chunk if too small
                chunks[-1] = chunks[-1] + " " + chunk_str

        return chunks

    def _split_into_sentences(self, text: str) -> List[str]:
        """Splits text cleanly into sentences using punctuation boundaries."""
        # Split on sentence ending punctuation followed by whitespace (including Arabic ?)
        parts = re.split(r"(?<=[.!?؟\n])\s+", text)
        return [p.strip() for p in parts if p.strip()]

    def _split_long_sentence(self, sentence: str, max_tokens: int) -> List[str]:
        """Splits an oversized single sentence by words or clauses."""
        words = sentence.split()
        sub_chunks: List[str] = []
        current_words: List[str] = []
        current_tokens = 0

        for word in words:
            word_tokens = self.count_tokens(word + " ")
            if current_tokens + word_tokens > max_tokens and current_words:
                sub_chunks.append(" ".join(current_words))
                current_words = [word]
                current_tokens = word_tokens
            else:
                current_words.append(word)
                current_tokens += word_tokens

        if current_words:
            sub_chunks.append(" ".join(current_words))

        return sub_chunks

    def create_chunks(
        self,
        course_title: str,
        section_name: str,
        lecture_title: str,
        category: str,
        cleaned_text: str,
        section_number: Optional[int] = None,
        lecture_number: Optional[int] = None,
        framework_detector: Optional[Callable[[str], bool]] = None
    ) -> List[KnowledgeChunk]:
        """Creates structured KnowledgeChunk objects with UUIDs and metadata from cleaned text."""
        raw_chunks = self.split_text_into_chunks(cleaned_text)
        knowledge_chunks: List[KnowledgeChunk] = []

        for idx, chunk_text in enumerate(raw_chunks):
            is_fw = framework_detector(chunk_text) if framework_detector else False
            tokens = self.count_tokens(chunk_text)
            words = self.count_words(chunk_text)

            chunk_obj = KnowledgeChunk(
                id=str(uuid.uuid4()),
                course_title=course_title,
                section=section_name,
                lecture=lecture_title,
                category=category,
                is_framework=is_fw,
                content=chunk_text,
                word_count=words,
                token_count=tokens,
                chunk_index=idx,
                section_number=section_number,
                lecture_number=lecture_number
            )
            knowledge_chunks.append(chunk_obj)

        return knowledge_chunks
