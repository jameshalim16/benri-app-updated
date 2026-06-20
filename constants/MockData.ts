export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type Category = 'All' | 'Travel' | 'Food' | 'Pop Culture' | 'News' | 'JLPT Prep' | 'Daily Life' | 'Business' | 'Beginner' | 'Intermediate' | 'Advanced';

export interface Video {
  id: string;
  title: string;
  channelName: string;
  thumbnailUrl: string;
  duration: string;       // e.g. "8:24"
  difficulty: Difficulty;
  category: Category;
  wordCount: number;      // unique Japanese words
  description: string;
  youtubeId: string;
  isNew?: boolean;
  isFeatured?: boolean;
}

export const CATEGORIES: Category[] = [
  'All', 'Beginner', 'Food', 'Travel', 'Pop Culture', 'JLPT Prep', 'News', 'Daily Life',
];

export const MOCK_VIDEOS: Video[] = [
  {
    id: '1',
    title: 'A Day in Tokyo — Morning Routine',
    channelName: 'Daily Japanese',
    thumbnailUrl: 'https://picsum.photos/seed/tokyo1/400/225',
    duration: '8:24',
    difficulty: 'Beginner',
    category: 'Daily Life',
    wordCount: 142,
    description: 'Follow along as we explore a typical Tokyo morning with clear, slow-paced Japanese.',
    youtubeId: 'dQw4w9WgXcQ',
    isFeatured: true,
    isNew: true,
  },
  {
    id: '2',
    title: 'Japanese Street Food Tour — Osaka',
    channelName: 'Food Japan',
    thumbnailUrl: 'https://picsum.photos/seed/osaka2/400/225',
    duration: '12:07',
    difficulty: 'Beginner',
    category: 'Food',
    wordCount: 198,
    description: 'Explore Osaka\'s famous Dotonbori street food scene with bilingual captions.',
    youtubeId: 'dQw4w9WgXcQ',
    isFeatured: true,
  },
  {
    id: '3',
    title: 'JLPT N5 Grammar — て Form Explained',
    channelName: 'Nihongo Master',
    thumbnailUrl: 'https://picsum.photos/seed/jlpt3/400/225',
    duration: '15:33',
    difficulty: 'Beginner',
    category: 'JLPT Prep',
    wordCount: 87,
    description: 'A comprehensive guide to the て form conjugation with plenty of examples.',
    youtubeId: 'dQw4w9WgXcQ',
  },
  {
    id: '4',
    title: 'Traveling Japan by Shinkansen',
    channelName: 'Japan Travel TV',
    thumbnailUrl: 'https://picsum.photos/seed/shinkansen4/400/225',
    duration: '20:15',
    difficulty: 'Intermediate',
    category: 'Travel',
    wordCount: 312,
    description: 'Ride the bullet train from Tokyo to Kyoto while learning travel vocabulary.',
    youtubeId: 'dQw4w9WgXcQ',
    isNew: true,
  },
  {
    id: '5',
    title: 'Latest Anime News — Summer 2026',
    channelName: 'Anime Japan Weekly',
    thumbnailUrl: 'https://picsum.photos/seed/anime5/400/225',
    duration: '10:48',
    difficulty: 'Intermediate',
    category: 'Pop Culture',
    wordCount: 256,
    description: 'Catch up on the biggest anime announcements of the season.',
    youtubeId: 'dQw4w9WgXcQ',
  },
  {
    id: '6',
    title: 'Japanese Business Keigo — Formal Speech',
    channelName: 'Business Nihongo',
    thumbnailUrl: 'https://picsum.photos/seed/business6/400/225',
    duration: '18:02',
    difficulty: 'Advanced',
    category: 'Business',
    wordCount: 445,
    description: 'Master the formal speech registers used in Japanese workplaces.',
    youtubeId: 'dQw4w9WgXcQ',
  },
  {
    id: '7',
    title: 'N3 Kanji Through Real Conversations',
    channelName: 'Nihongo Master',
    thumbnailUrl: 'https://picsum.photos/seed/kanji7/400/225',
    duration: '22:41',
    difficulty: 'Intermediate',
    category: 'JLPT Prep',
    wordCount: 389,
    description: 'Learn N3-level kanji in context through real dialogues.',
    youtubeId: 'dQw4w9WgXcQ',
    isNew: true,
  },
  {
    id: '8',
    title: 'Cherry Blossom Viewing — Hanami Culture',
    channelName: 'Daily Japanese',
    thumbnailUrl: 'https://picsum.photos/seed/hanami8/400/225',
    duration: '9:15',
    difficulty: 'Beginner',
    category: 'Travel',
    wordCount: 173,
    description: 'Experience the beloved Japanese tradition of cherry blossom viewing.',
    youtubeId: 'dQw4w9WgXcQ',
  },
];

export interface FlashCard {
  id: string;
  word: string;
  reading: string;
  definition: string;
  exampleJp: string;
  exampleEn: string;
  jlptLevel?: 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
  deckId: string;
  dueDate: string; // ISO date string
  interval: number; // days
  repetitions: number;
  easeFactor: number;
}

export const MOCK_DUE_CARDS: FlashCard[] = [
  {
    id: 'c1',
    word: '旅行',
    reading: 'りょこう',
    definition: 'travel; trip; journey',
    exampleJp: '来月、日本に旅行します。',
    exampleEn: 'Next month, I\'ll travel to Japan.',
    jlptLevel: 'N5',
    deckId: 'deck1',
    dueDate: new Date().toISOString(),
    interval: 1,
    repetitions: 0,
    easeFactor: 2.5,
  },
  {
    id: 'c2',
    word: '電車',
    reading: 'でんしゃ',
    definition: 'train; electric train',
    exampleJp: '電車で駅まで行きます。',
    exampleEn: 'I\'ll go to the station by train.',
    jlptLevel: 'N5',
    deckId: 'deck1',
    dueDate: new Date().toISOString(),
    interval: 1,
    repetitions: 1,
    easeFactor: 2.5,
  },
  {
    id: 'c3',
    word: '食べ物',
    reading: 'たべもの',
    definition: 'food; foodstuff',
    exampleJp: 'この食べ物はおいしいです。',
    exampleEn: 'This food is delicious.',
    jlptLevel: 'N5',
    deckId: 'deck1',
    dueDate: new Date().toISOString(),
    interval: 3,
    repetitions: 2,
    easeFactor: 2.6,
  },
  {
    id: 'c4',
    word: '大切',
    reading: 'たいせつ',
    definition: 'important; precious; valuable',
    exampleJp: '友達はとても大切です。',
    exampleEn: 'Friends are very important.',
    jlptLevel: 'N4',
    deckId: 'deck1',
    dueDate: new Date().toISOString(),
    interval: 1,
    repetitions: 0,
    easeFactor: 2.5,
  },
  {
    id: 'c5',
    word: '経験',
    reading: 'けいけん',
    definition: 'experience; personal history',
    exampleJp: 'いろいろな経験をしました。',
    exampleEn: 'I had various experiences.',
    jlptLevel: 'N3',
    deckId: 'deck2',
    dueDate: new Date().toISOString(),
    interval: 7,
    repetitions: 3,
    easeFactor: 2.4,
  },
];

export interface Deck {
  id: string;
  name: string;
  cardCount: number;
  dueCount: number;
  color: string;
}

export const MOCK_DECKS: Deck[] = [
  { id: 'deck1', name: 'Daily Life Vocab', cardCount: 48, dueCount: 4, color: '#C1121F' },
  { id: 'deck2', name: 'JLPT N4 Prep', cardCount: 124, dueCount: 1, color: '#2563EB' },
  { id: 'deck3', name: 'Food & Dining', cardCount: 31, dueCount: 0, color: '#16A34A' },
];
