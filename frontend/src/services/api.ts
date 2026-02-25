import axios from "axios";
import { VideoContext, WordDefinition, UserCard } from "../types";

// Update this to your backend's IP when running on a physical device
// e.g. "http://192.168.1.100:8000"
const BASE_URL = "http://localhost:8000";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// ── Videos ─────────────────────────────────────────────────────────────────

export async function analyzeVideo(youtubeUrl: string): Promise<VideoContext> {
  const { data } = await api.post<VideoContext>("/api/videos/analyze", {
    youtube_url: youtubeUrl,
  });
  return data;
}

export async function getVideo(youtubeId: string): Promise<VideoContext> {
  const { data } = await api.get<VideoContext>(`/api/videos/${youtubeId}`);
  return data;
}

// ── Library ────────────────────────────────────────────────────────────────

export async function getLibrary(params?: {
  genre?: string;
  max_difficulty?: number;
  search?: string;
}): Promise<VideoContext[]> {
  const { data } = await api.get<VideoContext[]>("/api/library", { params });
  return data;
}

export async function getGenres(): Promise<
  { id: string; label: string; icon: string }[]
> {
  const { data } = await api.get("/api/library/genres");
  return data;
}

// ── Words / Dictionary ─────────────────────────────────────────────────────

export async function lookupWord(word: string): Promise<WordDefinition> {
  const { data } = await api.get<WordDefinition>(
    `/api/words/lookup/${encodeURIComponent(word)}`
  );
  return data;
}

// ── Cards / SRS ────────────────────────────────────────────────────────────

export async function saveCard(payload: {
  word: string;
  reading: string;
  meaning: string;
  original_sentence: string;
  audio_timestamp: number;
  youtube_id: string;
  user_id?: string;
}): Promise<UserCard> {
  const { data } = await api.post<UserCard>("/api/cards", {
    user_id: "default_user",
    ...payload,
  });
  return data;
}

export async function getUserCards(userId = "default_user"): Promise<UserCard[]> {
  const { data } = await api.get<UserCard[]>(`/api/cards/${userId}`);
  return data;
}

export async function getDueCards(userId = "default_user"): Promise<UserCard[]> {
  const { data } = await api.get<UserCard[]>(`/api/cards/review/${userId}`);
  return data;
}

export async function submitReview(
  cardId: number,
  quality: number
): Promise<{ success: boolean; next_review: string; interval_days: number }> {
  const { data } = await api.post("/api/cards/review/submit", {
    card_id: cardId,
    quality,
  });
  return data;
}

export async function deleteCard(cardId: number): Promise<void> {
  await api.delete(`/api/cards/${cardId}`);
}
