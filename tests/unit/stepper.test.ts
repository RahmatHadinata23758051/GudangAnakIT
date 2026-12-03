import { describe, expect, it } from "vitest";
import { clampStepIndex, nextStepIndex, prevStepIndex } from "@/lib/stepper";
import {
  createDefaultProgress,
  DEFAULT_PROGRESS,
  getProgressStorageKey,
  loadProgress,
  recordQuizAnswer,
  saveProgress,
  toggleBookmark,
  toggleChapterComplete,
  toggleLabComplete,
} from "@/lib/progress";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => Array.from(map.keys())[i] ?? null,
    removeItem: (k: string) => {
      map.delete(k);
    },
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe("stepper utilities", () => {
  it("clamps step indices safely within bounds", () => {
    expect(clampStepIndex(-5, 4)).toBe(0);
    expect(clampStepIndex(2, 4)).toBe(2);
    expect(clampStepIndex(99, 4)).toBe(3);
    expect(nextStepIndex(3, 4)).toBe(3);
    expect(prevStepIndex(0, 4)).toBe(0);
    expect(nextStepIndex(1, 4)).toBe(2);
    expect(prevStepIndex(2, 4)).toBe(1);
  });
});

describe("progress persistence, bookmarks, and book-ID migration", () => {
  it("loads default progress and persists updates & bookmarks per book ID", () => {
    const storage = createMemoryStorage();
    let state = loadProgress("c", storage);
    expect(state).toEqual(DEFAULT_PROGRESS);

    state = toggleChapterComplete(state, "ch00");
    state = toggleBookmark(state, "ch05");
    state = toggleLabComplete(state, "lab-hello");
    state = recordQuizAnswer(state, "q1", 2, true);
    state = { ...state, readingMode: "textbook-only", lastVisitedChapter: "ch05" };
    saveProgress(state, storage);

    const reloaded = loadProgress("c", storage);
    expect(reloaded.bookId).toBe("c");
    expect(reloaded.completedChapters).toEqual(["ch00"]);
    expect(reloaded.bookmarks).toEqual(["ch05"]);
    expect(reloaded.completedLabs).toEqual(["lab-hello"]);
    expect(reloaded.answeredQuizzes["q1"]).toEqual({ selectedIndex: 2, correct: true });
    expect(reloaded.readingMode).toBe("textbook-only");
    expect(reloaded.lastVisitedChapter).toBe("ch05");

    // Per-book isolation: another book ID starts clean
    const otherBook = loadProgress("rust", storage);
    expect(otherBook).toEqual(createDefaultProgress("rust"));
  });

  it("migrates legacy understanding-c:progress:v1 seamlessly to gudanganakit:progress:v2:c", () => {
    const storage = createMemoryStorage();
    storage.setItem(
      "understanding-c:progress:v1",
      JSON.stringify({
        version: 1,
        completedChapters: ["ch00", "ch02"],
        lastVisitedChapter: "ch05",
        completedLabs: ["lab-ch00-setup-wsl"],
        answeredQuizzes: { "q-ptr": { selectedIndex: 1, correct: true } },
        readingMode: "textbook-only",
      })
    );

    const migrated = loadProgress("c", storage);
    expect(migrated.version).toBe(2);
    expect(migrated.bookId).toBe("c");
    expect(migrated.completedChapters).toEqual(["ch00", "ch02"]);
    expect(migrated.lastVisitedChapter).toBe("ch05");
    expect(migrated.bookmarks).toEqual([]);
    expect(migrated.readingMode).toBe("textbook-only");
    expect(storage.getItem(getProgressStorageKey("c"))).not.toBeNull();
  });
});
