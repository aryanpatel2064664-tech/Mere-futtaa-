import type { PronunciationStatus } from './hindiPhonetics';

export interface CharProgress {
  char: string;
  attempts: number;
  correct: number;
  incorrect: number;
  unclear: number;
  lastPracticedAt: string;
  lastStatus: PronunciationStatus;
}

export interface DailyProgress {
  dateKey: string; // YYYY-MM-DD
  attempts: number;
  correct: number;
  incorrect: number;
}

export interface PracticeLogEntry {
  id: string;
  char: string;
  detected: string;
  status: PronunciationStatus;
  confidence: number;
  timestamp: string;
}

export interface LearningProgressState {
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  unclearCount: number;
  byChar: Record<string, CharProgress>;
  byDate: Record<string, DailyProgress>;
  recentLog: PracticeLogEntry[];
  favorites: string[];
  writtenChars: string[];
}

export const PROGRESS_STORAGE_KEY = 'bararead_hindi_progress_v1';

export function getDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createEmptyProgress(): LearningProgressState {
  return {
    totalAttempts: 0,
    correctCount: 0,
    incorrectCount: 0,
    unclearCount: 0,
    byChar: {},
    byDate: {},
    recentLog: [],
    favorites: [],
    writtenChars: [],
  };
}

export function toggleFavoriteChar(
  state: LearningProgressState,
  char: string
): LearningProgressState {
  const clean = char.trim();
  if (!clean) return state;
  const exists = state.favorites.includes(clean);
  return {
    ...state,
    favorites: exists
      ? state.favorites.filter((c) => c !== clean)
      : [clean, ...state.favorites],
  };
}

export function markCharWritten(
  state: LearningProgressState,
  char: string
): LearningProgressState {
  const clean = char.trim();
  if (!clean) return state;
  if (state.writtenChars.includes(clean)) return state;
  return {
    ...state,
    writtenChars: [clean, ...state.writtenChars],
  };
}

export function recordAttempt(
  state: LearningProgressState,
  entry: {
    char: string;
    detected: string;
    status: PronunciationStatus;
    confidence: number;
    now?: Date;
  }
): LearningProgressState {
  const now = entry.now ?? new Date();
  const dateKey = getDateKey(now);
  const iso = now.toISOString();

  const prevChar = state.byChar[entry.char] ?? {
    char: entry.char,
    attempts: 0,
    correct: 0,
    incorrect: 0,
    unclear: 0,
    lastPracticedAt: iso,
    lastStatus: entry.status,
  };

  const nextChar: CharProgress = {
    ...prevChar,
    attempts: prevChar.attempts + 1,
    correct: prevChar.correct + (entry.status === 'correct' ? 1 : 0),
    incorrect: prevChar.incorrect + (entry.status === 'incorrect' ? 1 : 0),
    unclear: prevChar.unclear + (entry.status === 'unclear' ? 1 : 0),
    lastPracticedAt: iso,
    lastStatus: entry.status,
  };

  const prevDay = state.byDate[dateKey] ?? {
    dateKey,
    attempts: 0,
    correct: 0,
    incorrect: 0,
  };

  const nextDay: DailyProgress = {
    ...prevDay,
    attempts: prevDay.attempts + 1,
    correct: prevDay.correct + (entry.status === 'correct' ? 1 : 0),
    incorrect: prevDay.incorrect + (entry.status === 'incorrect' ? 1 : 0),
  };

  const logEntry: PracticeLogEntry = {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    char: entry.char,
    detected: entry.detected,
    status: entry.status,
    confidence: entry.confidence,
    timestamp: iso,
  };

  return {
    ...state,
    totalAttempts: state.totalAttempts + 1,
    correctCount: state.correctCount + (entry.status === 'correct' ? 1 : 0),
    incorrectCount: state.incorrectCount + (entry.status === 'incorrect' ? 1 : 0),
    unclearCount: state.unclearCount + (entry.status === 'unclear' ? 1 : 0),
    byChar: {
      ...state.byChar,
      [entry.char]: nextChar,
    },
    byDate: {
      ...state.byDate,
      [dateKey]: nextDay,
    },
    recentLog: [logEntry, ...state.recentLog].slice(0, 40),
  };
}

export function getAccuracyPercent(correct: number, incorrect: number): number {
  const scored = correct + incorrect;
  if (scored === 0) return 0;
  return Math.round((correct / scored) * 100);
}

export function getWeakCharacters(state: LearningProgressState, limit = 8): Array<CharProgress & { accuracy: number }> {
  return Object.values(state.byChar)
    .filter((item) => item.correct + item.incorrect > 0)
    .map((item) => ({
      ...item,
      accuracy: getAccuracyPercent(item.correct, item.incorrect),
    }))
    .filter((item) => item.incorrect > 0 || item.accuracy < 80)
    .sort((a, b) => a.accuracy - b.accuracy || b.incorrect - a.incorrect)
    .slice(0, limit);
}

export function getLastSevenDays(state: LearningProgressState, today: Date = new Date()): Array<DailyProgress & { label: string; accuracy: number }> {
  const dayLabels = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
  const result: Array<DailyProgress & { label: string; accuracy: number }> = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getDateKey(d);
    const existing = state.byDate[key] ?? { dateKey: key, attempts: 0, correct: 0, incorrect: 0 };
    result.push({
      ...existing,
      label: dayLabels[d.getDay()],
      accuracy: getAccuracyPercent(existing.correct, existing.incorrect),
    });
  }
  return result;
}

export function loadProgressFromStorage(): LearningProgressState {
  if (typeof window === 'undefined') return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    if (typeof parsed.totalAttempts !== 'number' || !parsed.byChar || !parsed.byDate) {
      return createEmptyProgress();
    }
    return {
      totalAttempts: parsed.totalAttempts,
      correctCount: parsed.correctCount ?? 0,
      incorrectCount: parsed.incorrectCount ?? 0,
      unclearCount: parsed.unclearCount ?? 0,
      byChar: parsed.byChar,
      byDate: parsed.byDate,
      recentLog: Array.isArray(parsed.recentLog) ? parsed.recentLog : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      writtenChars: Array.isArray(parsed.writtenChars) ? parsed.writtenChars : [],
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgressToStorage(state: LearningProgressState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota failures
  }
}
