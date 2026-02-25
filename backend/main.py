from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .database import create_tables
from .routers import videos, words, cards, library


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_tables()
    yield


app = FastAPI(
    title="Benri API",
    description="Japanese immersion app — turn any YouTube video into an interactive lesson",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(videos.router, prefix="/api/videos", tags=["videos"])
app.include_router(words.router, prefix="/api/words", tags=["words"])
app.include_router(cards.router, prefix="/api/cards", tags=["cards"])
app.include_router(library.router, prefix="/api/library", tags=["library"])


@app.get("/")
async def root():
    return {
        "message": "Benri API — Japanese Immersion Platform",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
async def health():
    return {"status": "ok"}
