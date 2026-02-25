"""
SM-2 Spaced Repetition System algorithm.

Quality scale (0–5):
  5 — Perfect recall
  4 — Correct with slight hesitation
  3 — Correct with serious difficulty
  2 — Incorrect, but answer felt familiar
  1 — Incorrect, answer was easy
  0 — Complete blackout
"""

from datetime import datetime, timedelta
from typing import Tuple


def calculate_next_review(
    ease_factor: float,
    interval: int,
    repetitions: int,
    quality: int,
) -> Tuple[float, int, int, datetime]:
    """
    Apply one SM-2 review cycle.

    Returns:
        (new_ease_factor, new_interval, new_repetitions, next_review_date)
    """
    if quality >= 3:
        # Successful recall
        if repetitions == 0:
            new_interval = 1
        elif repetitions == 1:
            new_interval = 6
        else:
            new_interval = round(interval * ease_factor)

        new_ease_factor = ease_factor + 0.1 - (5 - quality) * (
            0.08 + (5 - quality) * 0.02
        )
        new_ease_factor = max(1.3, new_ease_factor)
        new_repetitions = repetitions + 1
    else:
        # Failed recall — reset
        new_repetitions = 0
        new_interval = 1
        new_ease_factor = ease_factor  # ease_factor unchanged on failure

    next_review = datetime.utcnow() + timedelta(days=new_interval)
    return new_ease_factor, new_interval, new_repetitions, next_review
