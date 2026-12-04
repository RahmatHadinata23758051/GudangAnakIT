# GudangAnakIT

> **Ilmu IT, gratis untuk semua.**

**GudangAnakIT** adalah perpustakaan digital interaktif berbahasa Indonesia untuk mempelajari pemrograman, arsitektur komputer, dan sistem operasi dari prinsip dasar (*first principles*). Dibangun dengan arsitektur **static-first** yang dapat diakses gratis tanpa registrasi, tanpa iklan, dan tanpa paywall.

Buku perdana yang tersedia saat ini adalah **Memahami Bahasa C**: buku teks teknis interaktif terdiri dari **42 bab (Bab 0–41)** yang disusun khusus untuk pemula mutlak—menghubungkan setiap baris kode C dengan alamat memori, register CPU, `stack`, `heap`, *virtual memory*, hingga praktikum lokal di VS Code dan WSL Ubuntu (`gcc` & `gdb`).

---

## Fitur Utama

- **Arsitektur Perpustakaan Multi-Buku (`src/data/books.ts`)**: Katalog berbasis metadata yang siap menampung buku baru cukup melalui pendaftaran metadata dan koleksi MDX tanpa mengubah arsitektur layout maupun routing.
- **Dual-Layer Learning Experience**:
  - **Materi Inti (`<TextbookLayer>`)**: Penjelasan orisinal berbahasa Indonesia yang terstruktur, mencakup standar ISO C, *implementation-defined behavior*, *unspecified behavior*, dan *undefined behavior*.
  - **Pendamping Interaktif (`<CompanionLayer>`)**: Pertanyaan pemantik (*predict-first*), penjelasan tingkat mesin, jebakan umum, praktikum terminal WSL (`<HandsOnLab>`), dan kuis pemahaman (`<KnowledgeCheck>`). Pembaca dapat mengaktifkan **Mode: Fokus Materi Inti** untuk menyembunyikan panel pendamping saat ingin membaca teks inti saja.
- **Simulator & Visualisasi Interaktif**:
  - Representasi data & arsitektur CPU: `BitByteExplorer`, `TwosComplementVisualizer`, `EndiannessVisualizer`, `FetchDecodeExecuteSim`, `CompilationPipelineDiagram`, `MemoryHierarchySVG`, `ProcessMemoryMapSVG`.
  - Memori, pointer, dan alokasi: `CodeMemoryStepper` (pointer dasar, aritmetika pointer, `NULL`/dangling), `StackFrameSim`, `HeapAllocatorSim`, `StructLayoutVisualizer`, `VirtualMemoryMMUSim`.
- **Pencarian Statis Offline-Ready**: Indeks pencarian penuh di browser menggunakan Pagefind (`Ctrl+K`).
- **Progres & Bookmark Lokal Tanpa Akun**: Progres bab selesai, praktikum, jawaban kuis, mode baca, serta bookmark tersimpan per buku di `localStorage` (`gudanganakit:progress:v2:<bookId>`).
- **Tema Terang & Gelap**: Dukungan penuh Light Mode dan Dark Mode dengan font WOFF2 lokal (`@fontsource/anton`, `@fontsource/dm-sans`, `@fontsource/ibm-plex-mono`).

---

## Peta Rute & Struktur Proyek

### Rute Utama Website

- `/` — Beranda GudangAnakIT, pencarian materi (`Ctrl+K`), strip *Lanjutkan membaca*, dan koleksi buku aktif.
- `/library/` — Katalog seluruh buku dengan filter dinamis kategori, tingkat kesulitan, dan status publikasi.
- `/about/` — Halaman informasi misi platform, tim editorial, sumber kurikulum, lisensi, dan pelaporan kesalahan materi.
- `/learn/c/` — Halaman ikhtisar buku *Memahami Bahasa C*, peta kurikulum 42 bab, detail publikasi & lisensi.
- `/learn/c/<slug>/` — Ruang baca tiap bab (`00-dasar-komputer` hingga `41-specifiers-dan-alignment`).
- `/learn/c/glossary/` & `/learn/c/coverage/` — Glosarium istilah teknis dan tabel audit cakupan materi.
- `/bab/<slug>/`, `/glossary/`, `/coverage/` — Rute pengalihan statis untuk kompatibilitas tautan lama.

### Struktur Direktori

```text
.
├── public/
│   ├── branding/          # Logo.webp, logo-dark.webp, favicon.webp, dan aset identitas
│   └── robots.txt
├── scripts/               # Skrip audit upstream, cakupan 42 bab, dan kompilasi contoh kode C
├── src/
│   ├── components/
│   │   ├── illustrations/ # Diagram arsitektur (MemoryHierarchySVG, ProcessMemoryMapSVG)
│   │   ├── layout/        # SiteHeader, BaseHead, SidebarNav, RightToc, SearchModal, ChapterPager
│   │   ├── learning/      # TextbookLayer, CompanionLayer, HandsOnLab, OpeningQuestion, dll.
│   │   ├── library/       # BookCover
│   │   ├── quizzes/       # KnowledgeCheck, CodingExercise
│   │   ├── seo/           # SeoHead (canonical, Open Graph, Twitter Card, JSON-LD)
│   │   └── visualizers/   # Simulator memori/CPU berbasis React
│   ├── content/
│   │   ├── fundamentals/  # Bab 0 orisinal (Dasar-Dasar Komputer & Memori)
│   │   └── chapters/      # Bab 01–41 materi bahasa C berbahasa Indonesia
│   ├── data/              # books.ts (registry), curriculum.ts, glossary.ts
│   ├── layouts/           # LibraryLayout.astro & TextbookLayout.astro
│   ├── lib/               # progress.ts, representation.ts, stepper.ts, urls.ts
│   ├── pages/             # Halaman statis & dynamic routes (/learn/[bookSlug]/...)
│   └── styles/            # tokens.css & textbook.css
└── tests/
    ├── unit/              # Unit test Vitest (representasi biner, stepper, progres/migrasi)
    └── e2e/               # Pengujian end-to-end & responsivitas Playwright
```

---

## Tech Stack

- **Framework**: Astro 5 (`output: "static"`) + `@astrojs/mdx` + `@astrojs/react`
- **UI & Logika Interaktif**: React 19 + TypeScript 5.8 + CSS Design Tokens (`tokens.css` & `textbook.css`)
- **Pencarian**: Pagefind 1.6
- **Pengujian**: Vitest + Playwright

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js 20+** dan **Python 3** (untuk skrip audit). Untuk praktikum pemrograman C secara lokal, disarankan menggunakan **VS Code + WSL Ubuntu** (`gcc`, `gdb`, `valgrind`).

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan (mode dev)
npm run dev

# 3. Verifikasi tipe Astro & TypeScript
npm run typecheck

# 4. Jalankan unit test (Vitest)
npm test

# 5. Audit cakupan kurikulum 42 bab
npm run audit:coverage

# 6. Build produksi statis + bangun indeks pencarian Pagefind
npm run build

# 7. Audit regresi SEO pada hasil build dist/
npm run audit:seo
npm run preview

# 8. Jalankan pengujian E2E Playwright terhadap hasil build
npm run test:e2e
```

---

## Deployment Statis (Cloudflare Workers Static Assets & GitHub Pages)

Hasil build statis disimpan di direktori `dist/` dan tidak membutuhkan server backend maupun basis data. Domain produksi default dikonfigurasi ke `https://gudanganakit.web.id`.

Untuk deployment di root domain (seperti Cloudflare Workers Static Assets / Cloudflare Pages):

```bash
npm run build
```

Untuk deployment di sub-path (seperti GitHub Pages pada `/<nama-repo>/`):

```bash
BASE_PATH=/GudangAnakIT SITE_URL=https://username.github.io npm run build
```

---

## Atribusi Materi & Lisensi

- Seluruh prosa bahasa Indonesia, Bab 0 (*Dasar-Dasar Komputer*), diagram visual, simulator memori/CPU, kuis, dan modul praktikum di **GudangAnakIT** disusun secara orisinal.
- Peta silabus **Memahami Bahasa C** mengacu pada *Beej's Guide to C Programming* (`v1.1.0`, commit `bfcff690122302c532984e0107199e93f4ce38cf`) karya Brian "Beej Jorgensen" Hall; contoh kode sumber C dari buku referensi tersebut berstatus *Public Domain*.
