/**
 * Metadata-driven book registry for GudangAnakIT.
 * Adding a new book only requires registering metadata here and adding its
 * chapters in a content collection — without modifying layout or routing code.
 */

export type DifficultyLevel = "Pemula" | "Pemula – Menengah" | "Menengah" | "Lanjutan";
export type PublicationStatus = "Draf" | "Diterbitkan" | "Arsip";

export interface LicenseInfo {
  name: string;
  codeExamplesLicense?: string;
  url: string;
  attribution: string;
  notes: string;
}

export interface BookCoverSpec {
  codeTag: string;
  eyebrow: string;
  accentHexLight: string;
  accentHexDark: string;
  image?: string;
  webp?: string;
  webpSmall?: string;
}

export interface BookSourceInfo {
  title: string;
  author: string;
  url: string;
  repo?: string;
  version: string;
  commit?: string;
  relationship: string;
}

export interface ChapterSummaryRef {
  chapterId: string;
  chapterNumber: number;
  slug: string;
  title: string;
  part: string;
}

export interface BookMetadata {
  id: string;
  slug: string;
  legacyIds?: string[];
  title: string;
  subtitle: string;
  description: string;
  seoTitle?: string;
  seoDescription?: string;
  cover: BookCoverSpec;
  category: string;
  difficulty: DifficultyLevel;
  prerequisites: string[];
  chapterCountLabel: string;
  sectionCountLabel: string;
  language: string;
  author: string;
  source?: BookSourceInfo;
  /** Backwards-compatible aliases used by existing components */
  originalTitle?: string;
  originalAuthor?: string;
  sourceUrl?: string;
  sourceRepo?: string;
  sourceVersion?: string;
  sourceCommit?: string;
  license: LicenseInfo;
  version: string;
  publicationStatus: PublicationStatus;
  completenessStatus: string;
  updatedAt: string;
  chapters?: ChapterSummaryRef[];
}

export const PLATFORM_IDENTITY = {
  brand: "GudangAnakIT",
  repository: "gudanganakit",
  tagline: "Ilmu IT, gratis untuk semua.",
  description:
    "Perpustakaan digital interaktif berbahasa Indonesia yang menyajikan materi pemrograman, sistem komputer, dan teknologi dari prinsip dasar secara terbuka tanpa registrasi, iklan, ataupun paywall.",
  language: "id",
  accessSummary: "Gratis · Tanpa Registrasi · Tanpa Iklan · Tanpa Paywall",
} as const;

export const BOOKS: Record<string, BookMetadata> = {
  c: {
    id: "c",
    slug: "c",
    legacyIds: ["understanding-c"],
    title: "Memahami Bahasa C",
    subtitle: "Buku Teks Interaktif Pemrograman C, Memori, dan Arsitektur Komputer",
    description:
      "Panduan pemrograman C berbahasa Indonesia untuk pemula mutlak hingga konsep konkurensi C17/C23—membongkar hubungan langsung antara kode C, alamat memori, stack, heap, dan CPU.",
    seoTitle: "Belajar Bahasa C dari Nol — Memahami Bahasa C | GudangAnakIT",
    seoDescription:
      "Belajar bahasa C dari nol dalam bahasa Indonesia: dari biner, memori, pointer, stack, heap, hingga multithreading disertai simulator interaktif.",
    cover: {
      codeTag: "0x43",
      eyebrow: "SERI SISTEM · EDISI C17/C23",
      accentHexLight: "#116B36",
      accentHexDark: "#34D399",
      image: "/covers/c.png",
      webp: "/covers/c.webp",
      webpSmall: "/covers/c-sm.webp",
    },
    category: "Pemrograman Sistem & Arsitektur Komputer",
    difficulty: "Pemula – Menengah",
    prerequisites: [
      "Tidak memerlukan pengalaman pemrograman sebelumnya (dimulai dari Bab 0: Dasar-Dasar Komputer & Memori).",
    ],
    chapterCountLabel: "42 Bab (Bab 0–41)",
    sectionCountLabel: "395 Subbab Silabus",
    language: "id",
    author: "Tim Editorial GudangAnakIT",
    source: {
      title: "Beej's Guide to C Programming",
      author: 'Brian "Beej Jorgensen" Hall',
      url: "https://beej.us/guide/bgc/html/",
      repo: "https://github.com/beejjorgensen/bgc",
      version: "v1.1.0, Copyright © November 24, 2026",
      commit: "bfcff690122302c532984e0107199e93f4ce38cf",
      relationship:
        "Prosa berbahasa Indonesia ditulis 100% orisinal dengan mengikuti peta silabus 41 bagian Beej ditambah Bab 0 orisinal dan simulator memori.",
    },
    originalTitle: "Beej's Guide to C Programming",
    originalAuthor: 'Brian "Beej Jorgensen" Hall',
    sourceUrl: "https://beej.us/guide/bgc/html/",
    sourceRepo: "https://github.com/beejjorgensen/bgc",
    sourceVersion: "v1.1.0, Copyright © November 24, 2026",
    sourceCommit: "bfcff690122302c532984e0107199e93f4ce38cf",
    license: {
      name: "Materi Orisinal GudangAnakIT · Kode Contoh Public Domain",
      codeExamplesLicense: "Public Domain (Beej's Guide to C Programming)",
      url: "https://beej.us/guide/bgc/html/",
      attribution:
        'Materi bahasa Indonesia ditulis orisinal oleh GudangAnakIT dengan referensi struktur kurikulum dari Beej\'s Guide to C Programming karya Brian "Beej Jorgensen" Hall.',
      notes:
        "Contoh source code C dari buku sumber berstatus Public Domain. Seluruh narasi bahasa Indonesia, diagram SVG, simulator interaktif, kuis, dan modul praktikum WSL disusun secara orisinal.",
    },
    version: "1.1.0-id",
    publicationStatus: "Diterbitkan",
    completenessStatus: "Lengkap (42/42 Bab)",
    updatedAt: "2026-12-03",
  },
};

export const ACTIVE_BOOK_ID = "c";

export function getAllPublishedBooks(): BookMetadata[] {
  return Object.values(BOOKS).filter((b) => b.publicationStatus === "Diterbitkan");
}

export function getBookBySlug(slug: string): BookMetadata | undefined {
  return Object.values(BOOKS).find((b) => b.slug === slug || b.id === slug);
}

export function getBookCategories(books: BookMetadata[] = getAllPublishedBooks()): string[] {
  return Array.from(new Set(books.map((b) => b.category)));
}
