from fastapi import APIRouter, HTTPException

from ..services.dictionary import lookup_word
from ..schemas import WordDefinitionResponse

router = APIRouter()


@router.get("/lookup/{word}", response_model=WordDefinitionResponse)
async def lookup(word: str):
    """
    Look up the definition of a Japanese word via Jisho.
    Returns kanji, kana, English meaning, part of speech, and JLPT level.
    """
    definition = await lookup_word(word)
    if not definition:
        raise HTTPException(status_code=404, detail="Word not found")
    return definition
