from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class TokenizedWord(BaseModel):
    word: str
    reading: str
    base_form: str
    part_of_speech: str
    start_char: int
    end_char: int


class TranscriptSegment(BaseModel):
    text: str
    start: float
    duration: float
    tokens: List[TokenizedWord] = []


class VideoBase(BaseModel):
    youtube_id: str
    title: str
    thumbnail: Optional[str] = None
    tags: Optional[List[str]] = []
    difficulty_score: Optional[float] = 0.0
    genre: Optional[str] = "general"
    channel: Optional[str] = None
    duration: Optional[int] = None


class VideoCreate(VideoBase):
    transcript_json: Optional[List[Dict[str, Any]]] = []


class VideoResponse(VideoBase):
    id: int
    transcript_json: Optional[List[Dict[str, Any]]] = []
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class WordDefinitionResponse(BaseModel):
    kanji: str
    kana: str
    english_meaning: str
    part_of_speech: str
    jlpt_level: Optional[str] = None

    class Config:
        from_attributes = True


class UserCardCreate(BaseModel):
    word: str
    reading: str
    meaning: str
    original_sentence: str
    audio_timestamp: float
    youtube_id: str
    user_id: str = "default_user"


class UserCardResponse(BaseModel):
    id: int
    word: str
    reading: str
    meaning: str
    original_sentence: str
    audio_timestamp: float
    youtube_id: str
    ease_factor: float
    interval: int
    repetitions: int
    next_review_date: Optional[datetime] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class ReviewResult(BaseModel):
    card_id: int
    quality: int  # 0-5 (SM-2 scale: 0=blackout, 5=perfect)


class AnalyzeVideoRequest(BaseModel):
    youtube_url: str
