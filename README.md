# Benri (便利) — Japanese Immersion App

> Turn any Japanese YouTube video into an interactive language lesson.

---

## Overview

Benri solves the "intermediate plateau" for Japanese learners by eliminating the friction of context-switching between YouTube and a dictionary. Every word in every video is instantly tappable for a definition, and saved words are reviewed with a built-in spaced-repetition system (SRS).

### The three pillars

| Screen | Description |
|--------|-------------|
| **Analyzer** | Paste a YouTube URL → watch with interactive, word-level Japanese subtitles |
| **Library** | Browse curated videos filtered by difficulty (N5–N1) and genre |
| **Dojo** | SRS flashcard review (SM-2 algorithm) with original audio context |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React Native (Expo SDK 51) + TypeScript |
| Navigation | React Navigation v6 (bottom tabs) |
| Video | YouTube IFrame API via `react-native-webview` |
| Backend | Python 3.11 + FastAPI |
| Database | SQLite via SQLAlchemy async (`aiosqlite`) |
| Transcription | `youtube-transcript-api` (YouTube captions / auto-generated) |
| Tokenization | Janome (pure-Python morphological analyzer — no system deps) |
| Dictionary | Jisho.org API (JMDict-backed) |
| SRS | SM-2 (SuperMemo 2) algorithm |

---

## Project Structure

```
benri-app-updated/
├── backend/
│   ├── main.py               # FastAPI app + CORS + lifespan
│   ├── database.py           # SQLAlchemy async engine
│   ├── models.py             # VideoContext, UserCard, WordDefinition
│   ├── schemas.py            # Pydantic request/response models
│   ├── requirements.txt
│   ├── routers/
│   │   ├── videos.py         # POST /api/videos/analyze, GET /api/videos/{id}
│   │   ├── words.py          # GET /api/words/lookup/{word}
│   │   ├── cards.py          # CRUD + SRS review submission
│   │   └── library.py        # GET /api/library (filterable)
│   └── services/
│       ├── youtube.py        # Transcript fetching + demo fallback
│       ├── tokenizer.py      # Janome morphological analysis
│       ├── dictionary.py     # Jisho API + offline fallback
│       └── srs.py            # SM-2 algorithm
└── frontend/
    ├── App.tsx               # Root — NavigationContainer
    ├── app.json              # Expo config
    ├── package.json
    └── src/
        ├── types/index.ts    # Shared TypeScript interfaces
        ├── services/api.ts   # Axios API client
        ├── navigation/
        │   └── AppNavigator.tsx
        ├── screens/
        │   ├── AnalyzerScreen.tsx
        │   ├── LibraryScreen.tsx
        │   └── DojoScreen.tsx
        └── components/
            ├── VideoPlayer.tsx         # WebView-based YouTube player
            ├── InteractiveSubtitle.tsx # Tappable tokenized subtitles
            ├── WordPopup.tsx           # Definition bottom sheet
            └── FlashCard.tsx          # Flip card with SM-2 ratings
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.11+
- Expo Go app (iOS / Android) or a simulator

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Start the API server
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

Interactive docs available at `http://localhost:8000/docs`

### 2. Frontend

```bash
cd frontend
npm install

# For simulator / Expo Go on same machine:
npx expo start

# For physical device — update the BASE_URL in src/services/api.ts
# to your machine's local IP, e.g. http://192.168.1.100:8000
```

Scan the QR code with Expo Go, or press `i`/`a` for iOS/Android simulator.

---

## Key Features

### Analyzer — Interactive Subtitles

1. Paste a YouTube URL and tap **Go**.
2. The backend fetches the transcript, runs morphological analysis (Janome), and returns tokenized segments.
3. As the video plays, the current subtitle segment updates in real time.
4. **Tap any content word** (nouns, verbs, adjectives) to pause and see:
   - Kanji + furigana reading
   - English definition (up to 3 senses)
   - JLPT level badge (N5–N1)
   - Part of speech
   - The full sentence for context
5. Hit **Save Card** to add the word + sentence + timestamp to your Dojo deck.

### Library — Curated Content

- Browse a categorized feed of videos by **genre** (Vlog, Gaming, News, Anime, Educational).
- Difficulty badges map kanji density to JLPT levels.
- Tap any video to open it in the Analyzer with full subtitle support.

### Dojo — Spaced Repetition

- Daily review queue built on the **SM-2 algorithm**.
- Cards display on a flip card: word + reading on the front, meaning + context sentence on the back.
- Four rating buttons: **Again / Hard / Good / Easy** (quality 0–5).
- Statistics dashboard shows: Due Today, New, Learning, Mature, and session accuracy.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/videos/analyze` | Process a YouTube URL |
| `GET` | `/api/videos/{youtube_id}` | Retrieve cached video |
| `GET` | `/api/library` | Browse library (genre / difficulty filters) |
| `GET` | `/api/library/genres` | List available genres |
| `GET` | `/api/words/lookup/{word}` | Dictionary lookup |
| `POST` | `/api/cards` | Save a vocabulary card |
| `GET` | `/api/cards/{user_id}` | Get all user cards |
| `GET` | `/api/cards/review/{user_id}` | Get due cards |
| `POST` | `/api/cards/review/submit` | Submit SM-2 review result |
| `DELETE` | `/api/cards/{card_id}` | Delete a card |

---

## Data Models

### VideoContext
| Field | Type | Description |
|-------|------|-------------|
| `youtube_id` | string | YouTube video ID |
| `transcript_json` | JSON | Tokenized segments with word boundaries |
| `tags` | string[] | Genre / difficulty tags |
| `difficulty_score` | float | 1.0–5.0 (kanji density heuristic) |

### UserCard (SRS)
| Field | Type | Description |
|-------|------|-------------|
| `word` | string | Kanji surface form |
| `reading` | string | Kana reading |
| `original_sentence` | string | Full sentence from the video |
| `audio_timestamp` | float | Seconds into video (for future audio playback) |
| `ease_factor` | float | SM-2 E-factor (default 2.5) |
| `interval` | int | Days until next review |
| `next_review_date` | datetime | Scheduled review date |

### WordDefinition
| Field | Type | Description |
|-------|------|-------------|
| `kanji` | string | Written form |
| `kana` | string | Reading |
| `english_meaning` | string | Semicolon-separated definitions |
| `part_of_speech` | string | Grammatical category |
| `jlpt_level` | string | N5 / N4 / N3 / N2 / N1 |

---

## Roadmap

- [ ] **Audio snippets** — Clip the original YouTube audio and play it during Dojo review (Offline Mode)
- [ ] **AI Grammar Breakdown** — LLM explanation of particle usage in context
- [ ] **Leaderboards** — Gamified "Immersion Minutes" tracking
- [ ] **Whisper integration** — Self-hosted transcription for videos without captions
- [ ] **Furigana overlay** — Ruby text above kanji in the subtitle display
- [ ] **Push notifications** — Daily review reminders

---

## License

MIT
