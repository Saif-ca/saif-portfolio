"""Keyword-based FAQ matcher for the portfolio chatbot.

Loads `content/content.json`, ignores any `_note` or `todo` keys, and matches
incoming messages locally without external APIs, logging, or message storage.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

IGNORED_KEYS = frozenset({"_note", "todo"})
MIN_SCORE = 1.0

DEFAULT_SUGGESTIONS: tuple[str, str, str] = (
    "Where did you study?",
    "What is LUMOS?",
    "What are your skills?",
)

# Common English stopwords plus interrogatives ("where", "how", "what")
# so questions like "where did you study?" do not collide with location.
STOPWORDS = frozenset(
    {
        "a",
        "an",
        "and",
        "any",
        "are",
        "as",
        "at",
        "be",
        "been",
        "being",
        "by",
        "can",
        "could",
        "did",
        "do",
        "does",
        "doing",
        "for",
        "from",
        "get",
        "give",
        "got",
        "had",
        "has",
        "have",
        "he",
        "her",
        "him",
        "his",
        "how",
        "i",
        "if",
        "in",
        "into",
        "is",
        "it",
        "its",
        "let",
        "me",
        "my",
        "of",
        "on",
        "or",
        "please",
        "say",
        "see",
        "share",
        "show",
        "so",
        "some",
        "tell",
        "than",
        "that",
        "the",
        "their",
        "them",
        "there",
        "they",
        "this",
        "to",
        "us",
        "was",
        "were",
        "what",
        "when",
        "where",
        "which",
        "who",
        "whom",
        "why",
        "will",
        "with",
        "would",
        "you",
        "your",
        "yours",
    }
)

# Broad single-word verbs/nouns that appear across many unrelated phrasings
# receive a lower exact-match weight so specific domain terms win ties.
LOW_SPECIFICITY_KEYWORDS = frozenset(
    {
        "work",
        "job",
        "role",
        "know",
        "team",
        "previous",
        "available",
        "looking",
        "experience",
    }
)

# Ordered longest-first suffix rules for lightweight stemming.
_SUFFIXES = (
    "izations",
    "ization",
    "ational",
    "ations",
    "ation",
    "ities",
    "ments",
    "ment",
    "ness",
    "ings",
    "ing",
    "ied",
    "ies",
    "ers",
    "ion",
    "ist",
    "ity",
    "ive",
    "ous",
    "ate",
    "ize",
    "ed",
    "er",
    "es",
    "ly",
    "s",
)

_PUNCT_RE = re.compile(r"[^\w\s]+", flags=re.UNICODE)
_WHITESPACE_RE = re.compile(r"\s+")

_DEFAULT_CONTENT_PATH = Path(__file__).resolve().parent.parent / "content" / "content.json"


def _strip_ignored_keys(value: Any) -> Any:
    """Recursively drop `_note` and `todo` keys from loaded JSON data."""
    if isinstance(value, list):
        return [_strip_ignored_keys(item) for item in value]
    if isinstance(value, dict):
        return {
            key: _strip_ignored_keys(entry)
            for key, entry in value.items()
            if key not in IGNORED_KEYS
        }
    return value


def load_content(path: Path | None = None) -> dict[str, Any]:
    """Load and sanitize `content/content.json`."""
    content_path = path or _DEFAULT_CONTENT_PATH
    with content_path.open("r", encoding="utf-8") as handle:
        raw = json.load(handle)
    return _strip_ignored_keys(raw)


def normalize_text(text: str) -> str:
    """Lowercase, strip punctuation, and collapse whitespace."""
    lowered = text.lower()
    cleaned = _PUNCT_RE.sub(" ", lowered)
    return _WHITESPACE_RE.sub(" ", cleaned).strip()


def simple_stem(word: str) -> str:
    """Apply a lightweight rule-based stemmer suitable for short FAQ keywords."""
    if len(word) <= 3:
        return word
    for suffix in _SUFFIXES:
        if word.endswith(suffix) and len(word) - len(suffix) >= 3:
            stemmed = word[: -len(suffix)]
            # Collapse doubled final consonant (e.g. "running" -> "run", "studied" handled below)
            if len(stemmed) >= 3 and stemmed[-1] == stemmed[-2] and stemmed[-1] not in "lsz":
                stemmed = stemmed[:-1]
            return stemmed
    return word


def tokenize(text: str) -> list[str]:
    """Normalize text and remove stopwords."""
    normalized = normalize_text(text)
    if not normalized:
        return []
    return [tok for tok in normalized.split(" ") if tok and tok not in STOPWORDS]


def _keyword_score(normalized_msg: str, msg_tokens: list[str], msg_stems: list[str], keyword: str) -> float:
    """Return the best match score for a single FAQ keyword against the message."""
    norm_kw = normalize_text(keyword)
    if not norm_kw:
        return 0.0

    # Multi-word keyword: exact phrase match on normalized message (before stopword removal).
    if " " in norm_kw:
        phrase_pattern = re.compile(rf"(?<!\w){re.escape(norm_kw)}(?!\w)")
        if phrase_pattern.search(normalized_msg):
            return 3.0 + 0.5 * len(norm_kw.split(" "))
        # Otherwise fall back to matching its meaningful tokens individually.
        kw_tokens = [tok for tok in norm_kw.split(" ") if tok and tok not in STOPWORDS]
        if not kw_tokens:
            return 0.0
        partial_sum = 0.0
        for kw_tok in kw_tokens:
            partial_sum += _single_token_score(msg_tokens, msg_stems, kw_tok) * 0.5
        return partial_sum

    return _single_token_score(msg_tokens, msg_stems, norm_kw)


def _single_token_score(msg_tokens: list[str], msg_stems: list[str], kw_tok: str) -> float:
    """Score one normalized keyword token against message tokens and stems."""
    if not kw_tok or kw_tok in STOPWORDS:
        return 0.0

    base_weight = 1.0 if kw_tok in LOW_SPECIFICITY_KEYWORDS else 2.0

    # 1. Exact token match.
    if kw_tok in msg_tokens:
        return base_weight

    # Short tokens (<= 3 chars, e.g. "ai", "cv", "iot", "aws", "app") require exact
    # match or exact-stem match only — never arbitrary substring/prefix matching.
    kw_stem = simple_stem(kw_tok)
    if len(kw_stem) >= 3 and kw_stem in msg_stems:
        return base_weight * 0.8

    if len(kw_tok) < 4:
        return 0.0

    # 2. Partial prefix match for longer terms (e.g. "relocat" / "relocation", "certif" / "certified").
    for tok in msg_tokens:
        if len(tok) < 4:
            continue
        shorter, longer = (tok, kw_tok) if len(tok) <= len(kw_tok) else (kw_tok, tok)
        if longer.startswith(shorter) and (len(shorter) / len(longer)) >= 0.65:
            return base_weight * 0.55

    return 0.0


def match_question(
    message: str,
    content_data: dict[str, Any] | None = None,
    min_score: float = MIN_SCORE,
) -> dict[str, Any]:
    """Match a user message to the highest-scoring FAQ intent or return fallback.

    Returns a dictionary matching the API response contract:
        {"answer": str, "action": str | None, "suggestions": list[str]}
    """
    data = _strip_ignored_keys(content_data) if content_data is not None else load_content()
    faq_items: list[dict[str, Any]] = data.get("faq", [])
    fallback_answer: str = data.get(
        "fallback",
        "I can only answer questions about Saif's work, projects and background.",
    )

    normalized_msg = normalize_text(message)
    msg_tokens = tokenize(message)
    msg_stems = [simple_stem(tok) for tok in msg_tokens]

    if not msg_tokens and not normalized_msg:
        return {
            "answer": fallback_answer,
            "action": None,
            "suggestions": list(DEFAULT_SUGGESTIONS),
        }

    best_item: dict[str, Any] | None = None
    best_score = 0.0

    for item in faq_items:
        keywords = item.get("keywords", [])
        if not isinstance(keywords, list):
            continue
        # Deduplicate scores for keywords that share the same stem (e.g. "project"
        # and "projects") so singular/plural variants do not double-count one word.
        per_key_scores: dict[str, float] = {}
        for kw in keywords:
            if not isinstance(kw, str):
                continue
            norm_kw = normalize_text(kw)
            if not norm_kw:
                continue
            kw_score = _keyword_score(normalized_msg, msg_tokens, msg_stems, kw)
            if kw_score <= 0.0:
                continue
            dedup_key = norm_kw if " " in norm_kw else simple_stem(norm_kw)
            if kw_score > per_key_scores.get(dedup_key, 0.0):
                per_key_scores[dedup_key] = kw_score
        score = sum(per_key_scores.values())
        if score > best_score:
            best_score = score
            best_item = item

    if best_item is None or best_score < min_score:
        return {
            "answer": fallback_answer,
            "action": None,
            "suggestions": list(DEFAULT_SUGGESTIONS),
        }

    action = best_item.get("action")
    return {
        "answer": str(best_item.get("answer", fallback_answer)),
        "action": str(action) if isinstance(action, str) and action.strip() else None,
        "suggestions": [],
    }
