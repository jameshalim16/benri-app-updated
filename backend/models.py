from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Text
from sqlalchemy.sql import func
from .database import Base


class VideoContext(Base):
    __tablename__ = "videos"

    id = Column(Integer, primary_key=True, index=True)
    youtube_id = Column(String, unique=True, index=True)
    title = Column(String)
    thumbnail = Column(String)
    transcript_json = Column(JSON)
    tags = Column(JSON, default=list)
    difficulty_score = Column(Float, default=0.0)
    genre = Column(String, default="general")
    channel = Column(String)
    duration = Column(Integer)
    created_at = Column(DateTime, server_default=func.now())


class WordDefinition(Base):
    __tablename__ = "words"

    id = Column(Integer, primary_key=True, index=True)
    kanji = Column(String, index=True)
    kana = Column(String)
    english_meaning = Column(Text)
    part_of_speech = Column(String)
    jlpt_level = Column(String)
    created_at = Column(DateTime, server_default=func.now())


class UserCard(Base):
    """Represents a saved vocabulary card with SRS metadata (SM-2 algorithm)."""

    __tablename__ = "user_cards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, index=True, default="default_user")
    word = Column(String)
    reading = Column(String)
    meaning = Column(Text)
    original_sentence = Column(Text)
    audio_timestamp = Column(Float)
    youtube_id = Column(String)
    # SM-2 SRS fields
    ease_factor = Column(Float, default=2.5)
    interval = Column(Integer, default=1)
    repetitions = Column(Integer, default=0)
    next_review_date = Column(DateTime, server_default=func.now())
    created_at = Column(DateTime, server_default=func.now())
