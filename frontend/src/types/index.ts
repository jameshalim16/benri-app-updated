export interface TokenizedWord {
  word: string;
  reading: string;
  base_form: string;
  part_of_speech: string;
  start_char: number;
  end_char: number;
}

export interface TranscriptSegment {
  text: string;
  start: number;
  duration: number;
  tokens: TokenizedWord[];
}

export interface VideoContext {
  id: number;
  youtube_id: string;
  title: string;
  thumbnail: string | null;
  transcript_json: TranscriptSegment[];
  tags: string[];
  difficulty_score: number;
  genre: string;
  channel: string | null;
  duration: number | null;
  created_at: string | null;
}

export interface WordDefinition {
  kanji: string;
  kana: string;
  english_meaning: string;
  part_of_speech: string;
  jlpt_level: string | null;
}

export interface UserCard {
  id: number;
  word: string;
  reading: string;
  meaning: string;
  original_sentence: string;
  audio_timestamp: number;
  youtube_id: string;
  ease_factor: number;
  interval: number;
  repetitions: number;
  next_review_date: string | null;
  created_at: string | null;
}

export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;

export interface ReviewButton {
  label: string;
  quality: ReviewQuality;
  color: string;
}

export type Genre = "vlog" | "gaming" | "news" | "anime" | "educational" | "general";

export interface GenreFilter {
  id: string;
  label: string;
  icon: string;
}
