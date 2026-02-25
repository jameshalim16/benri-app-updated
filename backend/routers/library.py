from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional

from ..database import get_db
from ..models import VideoContext
from ..schemas import VideoResponse

router = APIRouter()

# Curated seed library — covers all four genres in the PRD
_SEED_LIBRARY = [
    {
        "youtube_id": "JZ3rkPeOtTY",
        "title": "東京散歩 ☀️ — Tokyo Afternoon Walk Vlog",
        "thumbnail": "https://img.youtube.com/vi/JZ3rkPeOtTY/hqdefault.jpg",
        "tags": ["vlog", "tokyo", "casual", "n4"],
        "difficulty_score": 2.5,
        "genre": "vlog",
        "channel": "Japan Walker",
    },
    {
        "youtube_id": "vVk0-NqJBNE",
        "title": "日本語の基礎 — JLPT N5 Grammar Points",
        "thumbnail": "https://img.youtube.com/vi/vVk0-NqJBNE/hqdefault.jpg",
        "tags": ["educational", "n5", "grammar", "beginner"],
        "difficulty_score": 1.0,
        "genre": "educational",
        "channel": "JapanesePod101",
    },
    {
        "youtube_id": "6RJZ_5RWwkM",
        "title": "マインクラフト実況 — Minecraft 冒険",
        "thumbnail": "https://img.youtube.com/vi/6RJZ_5RWwkM/hqdefault.jpg",
        "tags": ["gaming", "minecraft", "casual", "n3"],
        "difficulty_score": 3.0,
        "genre": "gaming",
        "channel": "ゲームチャンネルJP",
    },
    {
        "youtube_id": "5lBhz5LT8Hc",
        "title": "NHK ニュース — 今日の日本",
        "thumbnail": "https://img.youtube.com/vi/5lBhz5LT8Hc/hqdefault.jpg",
        "tags": ["news", "formal", "n2", "nhk"],
        "difficulty_score": 4.5,
        "genre": "news",
        "channel": "NHK World Japan",
    },
    {
        "youtube_id": "Hh5huGMxKlY",
        "title": "ワンピース解説 — アニメ考察",
        "thumbnail": "https://img.youtube.com/vi/Hh5huGMxKlY/hqdefault.jpg",
        "tags": ["anime", "one piece", "casual", "n3"],
        "difficulty_score": 3.5,
        "genre": "anime",
        "channel": "アニメ解説チャンネル",
    },
    {
        "youtube_id": "r4SaNzK5Nlk",
        "title": "大阪グルメツアー — 食べ歩き",
        "thumbnail": "https://img.youtube.com/vi/r4SaNzK5Nlk/hqdefault.jpg",
        "tags": ["vlog", "osaka", "food", "casual", "n4"],
        "difficulty_score": 2.0,
        "genre": "vlog",
        "channel": "食いしん坊Japan",
    },
]


@router.get("/", response_model=List[VideoResponse])
async def get_library(
    genre: Optional[str] = Query(None, description="Filter by genre (vlog/gaming/news/anime/educational)"),
    max_difficulty: Optional[float] = Query(None, ge=0, le=5, description="Maximum difficulty score (1–5)"),
    search: Optional[str] = Query(None, description="Search by title or tag"),
    db: AsyncSession = Depends(get_db),
):
    """
    Browse the curated video library.
    Returns database-processed videos if available, otherwise the seed list.
    """
    # Prefer videos that have been fully processed (have transcripts)
    result = await db.execute(select(VideoContext))
    db_videos = result.scalars().all()

    if db_videos:
        videos = db_videos
        if genre:
            videos = [v for v in videos if v.genre == genre]
        if max_difficulty is not None:
            videos = [v for v in videos if (v.difficulty_score or 0) <= max_difficulty]
        return videos

    # Fall back to seed list
    videos = _SEED_LIBRARY
    if genre:
        videos = [v for v in videos if v["genre"] == genre]
    if max_difficulty is not None:
        videos = [v for v in videos if v["difficulty_score"] <= max_difficulty]
    if search:
        search_lower = search.lower()
        videos = [
            v for v in videos
            if search_lower in v["title"].lower()
            or any(search_lower in t for t in v.get("tags", []))
        ]

    return [
        VideoResponse(id=i + 1, **v, transcript_json=[])
        for i, v in enumerate(videos)
    ]


@router.get("/genres")
async def get_genres():
    """Return available genres with display labels."""
    return [
        {"id": "vlog", "label": "Vlogs", "icon": "🎥"},
        {"id": "gaming", "label": "Gaming", "icon": "🎮"},
        {"id": "news", "label": "News", "icon": "📰"},
        {"id": "anime", "label": "Anime", "icon": "⭐"},
        {"id": "educational", "label": "Educational", "icon": "📚"},
    ]
