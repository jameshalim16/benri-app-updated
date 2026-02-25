"""
Japanese morphological analysis using Janome (pure-Python MeCab wrapper).
Splits text into words with readings, base forms, and part-of-speech tags.
"""

from typing import List, Dict, Any

_tokenizer = None


def _get_tokenizer():
    global _tokenizer
    if _tokenizer is None:
        from janome.tokenizer import Tokenizer
        _tokenizer = Tokenizer()
    return _tokenizer


# Map Japanese POS labels → English equivalents
_POS_MAP = {
    "名詞": "noun",
    "動詞": "verb",
    "形容詞": "i-adjective",
    "形容動詞": "na-adjective",
    "副詞": "adverb",
    "助詞": "particle",
    "助動詞": "auxiliary verb",
    "接続詞": "conjunction",
    "感動詞": "interjection",
    "接頭詞": "prefix",
    "接尾語": "suffix",
    "記号": "symbol",
    "フィラー": "filler",
    "その他": "other",
}


def tokenize_text(text: str) -> List[Dict[str, Any]]:
    """Tokenize a Japanese string into morphemes."""
    try:
        tokenizer = _get_tokenizer()
    except ImportError:
        # Graceful fallback: character-level split when Janome is unavailable
        return _fallback_tokenize(text)

    tokens = []
    char_pos = 0

    for token in tokenizer.tokenize(text):
        surface = token.surface
        start = text.find(surface, char_pos)
        if start == -1:
            start = char_pos
        end = start + len(surface)
        char_pos = end

        reading = token.reading if token.reading != "*" else surface
        base_form = token.base_form if token.base_form != "*" else surface
        pos_ja = token.part_of_speech.split(",")[0]
        pos_en = _POS_MAP.get(pos_ja, pos_ja)

        tokens.append(
            {
                "word": surface,
                "reading": reading,
                "base_form": base_form,
                "part_of_speech": pos_en,
                "start_char": start,
                "end_char": end,
            }
        )

    return tokens


def _fallback_tokenize(text: str) -> List[Dict[str, Any]]:
    """Character-by-character fallback when Janome is not installed."""
    tokens = []
    for i, ch in enumerate(text):
        tokens.append(
            {
                "word": ch,
                "reading": ch,
                "base_form": ch,
                "part_of_speech": "unknown",
                "start_char": i,
                "end_char": i + 1,
            }
        )
    return tokens


def tokenize_segments(segments: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    """Add tokenized word lists to every transcript segment."""
    result = []
    for segment in segments:
        text = segment.get("text", "")
        tokens = tokenize_text(text)
        result.append({**segment, "tokens": tokens})
    return result
