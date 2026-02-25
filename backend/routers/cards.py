from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List
from datetime import datetime

from ..database import get_db
from ..models import UserCard
from ..schemas import UserCardCreate, UserCardResponse, ReviewResult
from ..services.srs import calculate_next_review

router = APIRouter()


@router.post("/", response_model=UserCardResponse)
async def create_card(card: UserCardCreate, db: AsyncSession = Depends(get_db)):
    """Save a vocabulary word to the user's deck."""
    # Avoid duplicates per (user, word, video)
    result = await db.execute(
        select(UserCard).where(
            UserCard.user_id == card.user_id,
            UserCard.word == card.word,
            UserCard.youtube_id == card.youtube_id,
        )
    )
    existing = result.scalar_one_or_none()
    if existing:
        return existing

    db_card = UserCard(**card.model_dump())
    db.add(db_card)
    await db.commit()
    await db.refresh(db_card)
    return db_card


@router.get("/review/{user_id}", response_model=List[UserCardResponse])
async def get_due_cards(user_id: str, db: AsyncSession = Depends(get_db)):
    """Return up to 20 cards due for review today."""
    result = await db.execute(
        select(UserCard)
        .where(
            UserCard.user_id == user_id,
            UserCard.next_review_date <= datetime.utcnow(),
        )
        .limit(20)
    )
    return result.scalars().all()


@router.get("/{user_id}", response_model=List[UserCardResponse])
async def get_user_cards(user_id: str, db: AsyncSession = Depends(get_db)):
    """Return all cards in a user's deck."""
    result = await db.execute(
        select(UserCard).where(UserCard.user_id == user_id)
    )
    return result.scalars().all()


@router.post("/review/submit")
async def submit_review(
    review: ReviewResult, db: AsyncSession = Depends(get_db)
):
    """
    Submit a review result for a card.
    Updates SRS parameters (ease factor, interval) using SM-2.
    quality: 0 = complete blackout → 5 = perfect recall
    """
    result = await db.execute(
        select(UserCard).where(UserCard.id == review.card_id)
    )
    card = result.scalar_one_or_none()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")

    new_ef, new_interval, new_reps, next_review = calculate_next_review(
        card.ease_factor, card.interval, card.repetitions, review.quality
    )

    card.ease_factor = new_ef
    card.interval = new_interval
    card.repetitions = new_reps
    card.next_review_date = next_review

    await db.commit()
    return {
        "success": True,
        "next_review": next_review.isoformat(),
        "interval_days": new_interval,
    }


@router.delete("/{card_id}")
async def delete_card(card_id: int, db: AsyncSession = Depends(get_db)):
    """Remove a card from the user's deck."""
    result = await db.execute(select(UserCard).where(UserCard.id == card_id))
    card = result.scalar_one_or_none()
    if not card:
        raise HTTPException(status_code=404, detail="Card not found")
    await db.delete(card)
    await db.commit()
    return {"success": True}
