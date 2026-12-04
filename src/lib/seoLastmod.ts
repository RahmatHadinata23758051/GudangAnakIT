import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const cache = new Map<string, string>();

/**
 * Returns the real ISO-8601 modification timestamp for a repository-tracked file
 * from git history, falling back to filesystem mtime or the provided fallback.
 */
export function getContentLastMod(relPath: string, fallback = "2026-12-03"): string {
  const normalized = relPath.replace(/\\/g, "/");
  const hit = cache.get(normalized);
  if (hit) return hit;

  let resolved = "";
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", normalized], {
      cwd: process.cwd(),
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) {
      resolved = out;
    }
  } catch {
    // ignore git fallback when running outside a git repository
  }

  if (!resolved) {
    try {
      const abs = path.resolve(process.cwd(), normalized);
      if (fs.existsSync(abs)) {
        resolved = fs.statSync(abs).mtime.toISOString();
      }
    } catch {
      // ignore fs fallback
    }
  }

  const finalVal = resolved || fallback;
  cache.set(normalized, finalVal);
  return finalVal;
}

export function getChapterContentRelPath(chapterNumber: number, slug: string): string {
  if (chapterNumber === 0) {
    return `src/content/fundamentals/${slug}.mdx`;
  }
  return `src/content/chapters/${slug}.mdx`;
}
