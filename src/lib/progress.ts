/**
 * LocalStorage-backed learning progress & bookmark tracker, partitioned per book ID.
 * Automatically migrates legacy Understanding C progress ("understanding-c:progress:v1")
 * into "gudanganakit:progress:v2:c" without losing user state.
 */

export interface LearningProgressState {
  version: number;
  bookId: string;
  completedChapters: string[];
  lastVisitedChapter: string | null;
  bookmarks: string[];
  completedLabs: string[];
  answeredQuizzes: Record<string, { selectedIndex: number; correct: boolean }>;
  readingMode: "complete" | "textbook-only";
}

const STORAGE_PREFIX = "gudanganakit:progress:v2:";
const LEGACY_KEYS_BY_BOOK: Record<string, string[]> = {
  c: ["understanding-c:progress:v1"],
  "understanding-c": ["understanding-c:progress:v1"],
};

export function normalizeBookId(bookId: string = "c"): string {
  return bookId === "understanding-c" ? "c" : bookId;
}

export function getProgressStorageKey(bookId: string = "c"): string {
  return `${STORAGE_PREFIX}${normalizeBookId(bookId)}`;
}

export function createDefaultProgress(bookId: string = "c"): LearningProgressState {
  return {
    version: 2,
    bookId: normalizeBookId(bookId),
    completedChapters: [],
    lastVisitedChapter: null,
    bookmarks: [],
    completedLabs: [],
    answeredQuizzes: {},
    readingMode: "complete",
  };
}

export const DEFAULT_PROGRESS: LearningProgressState = createDefaultProgress("c");

function parseProgressPayload(
  raw: string,
  normalizedBookId: string
): LearningProgressState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      version: 2,
      bookId: normalizedBookId,
      completedChapters: Array.isArray(parsed.completedChapters)
        ? parsed.completedChapters
        : [],
      lastVisitedChapter:
        typeof parsed.lastVisitedChapter === "string"
          ? parsed.lastVisitedChapter
          : null,
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      completedLabs: Array.isArray(parsed.completedLabs)
        ? parsed.completedLabs
        : [],
      answeredQuizzes:
        parsed.answeredQuizzes && typeof parsed.answeredQuizzes === "object"
          ? parsed.answeredQuizzes
          : {},
      readingMode:
        parsed.readingMode === "textbook-only" ? "textbook-only" : "complete",
    };
  } catch {
    return null;
  }
}

export function loadProgress(
  bookIdOrStorage?: string | Storage,
  maybeStorage?: Storage
): LearningProgressState {
  const bookId =
    typeof bookIdOrStorage === "string" ? normalizeBookId(bookIdOrStorage) : "c";
  const storage =
    typeof bookIdOrStorage === "object" && bookIdOrStorage !== null
      ? bookIdOrStorage
      : maybeStorage ??
        (typeof window !== "undefined" ? window.localStorage : undefined);

  if (!storage) return createDefaultProgress(bookId);

  const key = getProgressStorageKey(bookId);
  try {
    const raw = storage.getItem(key);
    if (raw) {
      const parsed = parseProgressPayload(raw, bookId);
      if (parsed) return parsed;
    }

    // One-time migration from legacy keys (e.g. understanding-c:progress:v1 -> v2:c)
    const legacyKeys = LEGACY_KEYS_BY_BOOK[bookId] ?? [];
    for (const legacyKey of legacyKeys) {
      const legacyRaw = storage.getItem(legacyKey);
      if (legacyRaw) {
        const migrated = parseProgressPayload(legacyRaw, bookId);
        if (migrated) {
          storage.setItem(key, JSON.stringify(migrated));
          return migrated;
        }
      }
    }
    return createDefaultProgress(bookId);
  } catch {
    return createDefaultProgress(bookId);
  }
}

export function saveProgress(
  state: LearningProgressState,
  storage?: Storage
): void {
  const target =
    storage ?? (typeof window !== "undefined" ? window.localStorage : undefined);
  if (!target) return;
  const bookId = normalizeBookId(state.bookId || "c");
  const normalized: LearningProgressState = {
    ...state,
    version: 2,
    bookId,
  };
  try {
    target.setItem(getProgressStorageKey(bookId), JSON.stringify(normalized));
  } catch {
    // Ignore quota or private-mode errors gracefully
  }
}

export function toggleChapterComplete(
  state: LearningProgressState,
  chapterId: string
): LearningProgressState {
  const exists = state.completedChapters.includes(chapterId);
  const completedChapters = exists
    ? state.completedChapters.filter((id) => id !== chapterId)
    : [...state.completedChapters, chapterId];
  return { ...state, completedChapters };
}

export function toggleBookmark(
  state: LearningProgressState,
  chapterId: string
): LearningProgressState {
  const current = Array.isArray(state.bookmarks) ? state.bookmarks : [];
  const exists = current.includes(chapterId);
  const bookmarks = exists
    ? current.filter((id) => id !== chapterId)
    : [...current, chapterId];
  return { ...state, bookmarks };
}

export function toggleLabComplete(
  state: LearningProgressState,
  labId: string
): LearningProgressState {
  const exists = state.completedLabs.includes(labId);
  const completedLabs = exists
    ? state.completedLabs.filter((id) => id !== labId)
    : [...state.completedLabs, labId];
  return { ...state, completedLabs };
}

export function recordQuizAnswer(
  state: LearningProgressState,
  quizId: string,
  selectedIndex: number,
  correct: boolean
): LearningProgressState {
  return {
    ...state,
    answeredQuizzes: {
      ...state.answeredQuizzes,
      [quizId]: { selectedIndex, correct },
    },
  };
}
