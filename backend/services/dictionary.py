"""
Dictionary service — queries the Jisho.org API for Japanese word definitions.
Falls back to a basic response when the network is unavailable.
"""

import httpx
from typing import Optional, Dict, Any

JISHO_API = "https://jisho.org/api/v1/search/words"

# Rough JLPT level hints for common vocab
_JLPT_WORDS: Dict[str, str] = {
    # N5
    "人": "N5", "日": "N5", "本": "N5", "見る": "N5", "行く": "N5",
    "来る": "N5", "食べる": "N5", "飲む": "N5", "話す": "N5", "聞く": "N5",
    "水": "N5", "時間": "N5", "今日": "N5", "明日": "N5", "私": "N5",
    "学校": "N5", "先生": "N5", "友達": "N5", "家": "N5", "車": "N5",
    # N4
    "始める": "N4", "終わる": "N4", "使う": "N4", "考える": "N4",
    "感じる": "N4", "決める": "N4", "続ける": "N4", "変わる": "N4",
    "電車": "N4", "駅": "N4", "公園": "N4", "桜": "N4", "写真": "N4",
    # N3
    "確認": "N3", "状況": "N3", "報告": "N3", "準備": "N3",
    "説明": "N3", "解決": "N3", "関係": "N3", "問題": "N3",
    "特製": "N3", "濃厚": "N3", "親切": "N3",
    # N2
    "懸念": "N2", "妥当": "N2", "適切": "N2", "概念": "N2",
    "分析": "N2", "評価": "N2", "考察": "N2", "改善": "N2",
}


def _estimate_jlpt(word: str) -> str:
    if word in _JLPT_WORDS:
        return _JLPT_WORDS[word]
    if len(word) <= 1:
        return "N5"
    if len(word) <= 2:
        return "N4"
    if len(word) <= 3:
        return "N3"
    return "N2"


async def lookup_word(word: str) -> Optional[Dict[str, Any]]:
    """
    Look up a Japanese word. Returns a dict with kanji, kana,
    english_meaning, part_of_speech, and jlpt_level.
    """
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.get(JISHO_API, params={"keyword": word})
            if resp.status_code == 200:
                data = resp.json()
                results = data.get("data", [])
                if results:
                    entry = results[0]
                    japanese = entry.get("japanese", [{}])[0]
                    senses = entry.get("senses", [{}])[0]

                    definitions = senses.get("english_definitions", [])
                    pos_list = senses.get("parts_of_speech", [])

                    # Prefer Jisho's JLPT tag when available
                    jlpt_tags = [t for t in entry.get("tags", []) if t.startswith("jlpt")]
                    jlpt = jlpt_tags[0].upper().replace("-", "") if jlpt_tags else _estimate_jlpt(word)

                    return {
                        "kanji": japanese.get("word") or word,
                        "kana": japanese.get("reading") or word,
                        "english_meaning": "; ".join(definitions[:3]) or "No definition found",
                        "part_of_speech": ", ".join(pos_list[:2]) or "unknown",
                        "jlpt_level": jlpt,
                    }
    except Exception:
        pass

    # Offline fallback
    return {
        "kanji": word,
        "kana": word,
        "english_meaning": "Definition not available (offline)",
        "part_of_speech": "unknown",
        "jlpt_level": _estimate_jlpt(word),
    }
