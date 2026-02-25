from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from ..database import get_db
from ..models import VideoContext
from ..schemas import AnalyzeVideoRequest, VideoResponse
from ..services.youtube import extract_video_id, fetch_transcript
from ..services.tokenizer import tokenize_segments

router = APIRouter()


@router.post("/analyze", response_model=VideoResponse)
async def analyze_video(
    request: AnalyzeVideoRequest, db: AsyncSession = Depends(get_db)
):
    """
    Process a YouTube URL:
      1. Extract video ID
      2. Fetch Japanese transcript (Whisper / YouTube captions)
      3. Run morphological analysis (MeCab/Janome)
      4. Persist and return the tokenized transcript
    """
    video_id = extract_video_id(request.youtube_url)
    if not video_id:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL")

    # Return cached result if already processed
    result = await db.execute(
        select(VideoContext).where(VideoContext.youtube_id == video_id)
    )
    existing = result.scalar_one_or_none()
    if existing:
        return existing

    # Fetch and tokenize
    segments = await fetch_transcript(video_id)
    tokenized = tokenize_segments(segments)

    # Heuristic difficulty: kanji density on a 1–5 scale
    all_text = "".join(seg["text"] for seg in segments)
    kanji_chars = sum(1 for ch in all_text if "\u4e00" <= ch <= "\u9fff")
    density = kanji_chars / max(len(all_text), 1)
    difficulty_score = round(min(density * 20, 5.0), 1)

    video = VideoContext(
        youtube_id=video_id,
        title=f"Video {video_id}",
        thumbnail=f"https://img.youtube.com/vi/{video_id}/hqdefault.jpg",
        transcript_json=tokenized,
        tags=[],
        difficulty_score=difficulty_score,
        genre="general",
    )
    db.add(video)
    await db.commit()
    await db.refresh(video)
    return video


@router.get("/{youtube_id}", response_model=VideoResponse)
async def get_video(youtube_id: str, db: AsyncSession = Depends(get_db)):
    """Retrieve a previously processed video by its YouTube ID."""
    result = await db.execute(
        select(VideoContext).where(VideoContext.youtube_id == youtube_id)
    )
    video = result.scalar_one_or_none()
    if not video:
        raise HTTPException(status_code=404, detail="Video not found")
    return video
