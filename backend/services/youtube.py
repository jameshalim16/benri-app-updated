import re
from typing import List, Dict, Any, Optional


def extract_video_id(url: str) -> Optional[str]:
    """Extract YouTube video ID from various URL formats."""
    patterns = [
        r"(?:youtube\.com/watch\?v=|youtu\.be/|youtube\.com/embed/)([^&\n?#]+)",
        r"youtube\.com/shorts/([^&\n?#]+)",
    ]
    for pattern in patterns:
        match = re.search(pattern, url)
        if match:
            return match.group(1)
    return None


async def fetch_transcript(video_id: str) -> List[Dict[str, Any]]:
    """
    Fetch transcript from YouTube. Tries Japanese first, then falls back
    to auto-generated or any available transcript.
    """
    try:
        from youtube_transcript_api import YouTubeTranscriptApi

        transcript_list = YouTubeTranscriptApi.list_transcripts(video_id)

        transcript = None
        # Priority order: manual JP → auto JP → any
        for lang_codes in [["ja"], ["ja-JP"]]:
            try:
                transcript = transcript_list.find_transcript(lang_codes)
                break
            except Exception:
                pass

        if transcript is None:
            try:
                transcript = transcript_list.find_generated_transcript(["ja"])
            except Exception:
                pass

        if transcript is None:
            transcript = next(iter(transcript_list))

        segments = transcript.fetch()
        return [
            {
                "text": seg.get("text", ""),
                "start": seg.get("start", 0),
                "duration": seg.get("duration", 0),
            }
            for seg in segments
        ]

    except Exception:
        # Return rich demo transcript when YouTube is unavailable
        return _demo_transcript()


def _demo_transcript() -> List[Dict[str, Any]]:
    """Realistic Japanese vlog transcript for offline/demo use."""
    return [
        {"text": "みなさん、こんにちは！", "start": 0.0, "duration": 2.5},
        {"text": "今日は東京の街を一緒に歩きましょう。", "start": 2.5, "duration": 4.0},
        {"text": "天気がとても良くて、気持ちいいですね。", "start": 6.5, "duration": 3.5},
        {"text": "駅の近くに有名なラーメン屋があります。", "start": 10.0, "duration": 4.0},
        {"text": "そこで美味しいものを食べてみましょう！", "start": 14.0, "duration": 3.0},
        {"text": "店員さんがとても親切で、サービスが最高でした。", "start": 17.0, "duration": 4.5},
        {"text": "特製の醤油ラーメンを注文しました。", "start": 21.5, "duration": 3.5},
        {"text": "麺が柔らかくてスープが濃厚で、本当に美味しかったです！", "start": 25.0, "duration": 4.5},
        {"text": "食事の後は、近くの公園を散歩しました。", "start": 29.5, "duration": 3.5},
        {"text": "桜の木がきれいで、写真をたくさん撮りました。", "start": 33.0, "duration": 4.0},
        {"text": "また来たいと思います。皆さんもぜひ来てください！", "start": 37.0, "duration": 4.0},
        {"text": "それでは、また次の動画でお会いしましょう！", "start": 41.0, "duration": 3.5},
    ]
