# ARCHITECTURE.md — Arsitektur Teknis GudangAnakIT

## 1. Prinsip Arsitektur

Platform **GudangAnakIT** dibangun dengan pendekatan **static-first** menggunakan Astro. Seluruh halaman katalog dan bab dirender menjadi HTML statis pada waktu build agar ringan, cepat dibuka, bebas ketergantungan backend/database, dan siap di-host gratis di Cloudflare Pages maupun GitHub Pages (`SITE_URL` & `BASE_PATH` melalui `src/lib/urls.ts`).

Interaktivitas (simulator memori, konverter biner, stepper eksekusi pointer/stack/heap/MMU, latar `WakeGlyph`, pencarian Pagefind, knowledge check, dan pelacakan progres + bookmark per buku) dijalankan melalui **React Islands** serta skrip ringan berbasis `localStorage`.

## 2. Peta Direktori

```text
Buku/
├── src/
│   ├── components/
│   │   ├── layout/          # Shell platform & buku: BaseHead, SiteHeader, SidebarNav, RightToc, ChapterPager, SearchModal
│   │   ├── learning/        # Dual-layer wrappers, Callouts, HandsOnLab, CodeWalkthrough, LearningObjectives
│   │   ├── illustrations/   # Diagram terstruktur & SVG (MemoryHierarchySVG, ProcessMemoryMapSVG)
│   │   ├── visualizers/     # Simulator interaktif, WakeGlyph, & engine visualisasi reusable (React + SVG)
│   │   └── quizzes/         # KnowledgeCheck, CodingExercise (hint bertahap)
│   ├── content.config.ts    # Astro 5 Content Collections schema (zod)
│   ├── content/
│   │   ├── fundamentals/    # Bab 0 (Computer Fundamentals — modul orisinal)
│   │   └── chapters/        # Bab 1..41 (MDX Dual-Layer: Materi Inti Orisinal + Pendamping Interaktif)
│   ├── data/
│   │   ├── books.ts         # Book Registry berbasis metadata + identitas platform GudangAnakIT
│   │   ├── curriculum.ts    # Metadata terurut seluruh bab per bookId, prasyarat, estimasi waktu
│   │   └── glossary.ts      # Indeks istilah teknis terpusat
│   ├── layouts/
│   │   ├── LibraryLayout.astro  # Shell katalog & beranda GudangAnakIT (/) dan (/library)
│   │   └── TextbookLayout.astro # Shell ruang belajar tiga kolom (/learn/[bookSlug]/...)
│   ├── lib/
│   │   ├── progress.ts      # Abstraksi localStorage per bookId + migrasi v1 -> v2 + bookmarks
│   │   ├── stepper.ts       # Reusable execution-step state machine untuk visualizers
│   │   ├── representation.ts# Fungsi murni bit, byte, two's complement, hex, ASCII, endianness
│   │   └── urls.ts          # Helper withBase() untuk kompatibilitas root & subpath deploy
│   ├── pages/
│   │   ├── index.astro              # Beranda GudangAnakIT (/)
│   │   ├── library.astro            # Katalog buku dengan filter metadata (/library/)
│   │   ├── sitemap.xml.ts           # Sitemap statis XML dinamis (/sitemap.xml)
│   │   ├── learn/[bookSlug]/        # Ruang belajar dinamis (index, [chapterSlug], glossary, coverage)
│   │   └── bab/[slug].astro         # Rute pengalihan kompatibilitas ke /learn/c/[slug]/
│   └── styles/
│       ├── tokens.css       # Design tokens (warna, tipografi IBM Plex Sans + JetBrains Mono, light/dark)
│       └── textbook.css     # Tipografi editorial, dual-layer styling, code block, tabel
├── public/
│   ├── branding/            # Placeholder aset identitas GudangAnakIT (logo*.svg, favicon.*, og-image.png)
│   └── robots.txt           # Kebijakan crawler & lokasi sitemap
├── upstream/
│   ├── bgc/                 # Clone resmi https://github.com/beejjorgensen/bgc
│   └── manifest.json        # Inventaris struktural hasil audit upstream/bgc/src/
├── scripts/
│   ├── audit_upstream.py    # Ekstraktor manifest dari upstream/bgc/src/bgc_part_*.md
│   ├── audit_coverage.py    # Pemeriksa kelengkapan 100%, placeholder, broken links, dan kode
│   └── verify_c_examples.py # Penguji kompilasi contoh kode C menggunakan gcc
├── tests/
│   ├── unit/                # Vitest untuk representation, stepper, progress, coverage utils
│   └── e2e/                 # Playwright untuk navigasi, dual-layer, visualizers, search, a11y
├── docs/                    # Dokumentasi persisten proyek
├── AGENTS.md
└── README.md
```

## 3. Model Konten & Pemisahan Lapisan

Setiap file bab di `src/content/chapters/` memakai frontmatter tervalidasi skema:
- `chapterNumber`: `0`–`41`
- `chapterId`: `ch00`–`ch41`
- `slug`: URL slug yang konsisten (mis. `00-dasar-komputer`, `01-kata-pengantar`, `05-pointer`)
- `title`: Judul bab berbahasa Indonesia
- `originalTitle`: Judul asli Beej (untuk `ch01`–`ch41`)
- `sourceFile`: Path ke `upstream/bgc/src/bgc_part_*.md`
- `sourceCommit`: Hash commit sumber (`bfcff690...`)
- `coverageStatus`: `Pending` | `Translated` | `Reviewed` | `Technically validated` | `Complete`
- `part`: Pengelompokan kurikulum (`Fondasi`, `Inti Bahasa C`, `Memori & Pointer`, `Tipe Data & Struktur`, `Sistem & Environment`, `Topik Lanjutan`)
- `prerequisites`: Daftar `chapterId` prasyarat
- `learningObjectives`: Daftar tujuan belajar terukur

Di dalam badan MDX, dua lapisan dipisahkan secara tegas dengan komponen:
- `<TextbookLayer sourceRef="ch05-s01">` ... `</TextbookLayer>` — berisi materi inti yang ditulis 100% orisinal dalam bahasa Indonesia dari prinsip dasar, memetakan seluruh topik silabus (`chXX-sYY`), contoh kode C, tabel, peringatan, dan *edge case*/UB.
- `<CompanionLayer title="..." kind="intuition | under-the-hood | visualizer | lab | check">` ... `</CompanionLayer>` — berisi materi pendamping interaktif (pertanyaan pemantik, *under the hood*, simulator, praktikum WSL, dan kuis).

Pengguna juga dapat mengaktifkan mode tampilan di navbar ruang belajar:
- **Mode: Lengkap**: Menampilkan Materi Inti dan Pendamping Interaktif berurutan sesuai alur belajar.
- **Mode: Fokus Materi Inti**: Menyembunyikan panel pendamping yang dapat dilipat agar pembaca dapat fokus pada materi konsep inti.

## 4. Reusable Visualization Engine (`src/lib/stepper.ts` & `src/components/visualizers/`)

Semua simulator stateful berbagi arsitektur yang seragam:
- Model `SimulationTrace<TState>` berisi:
  - `assumptions`: Objek eksplisit (`arch`, `os`, `compiler`, `abi`, `endianness`, `note`)
  - `steps`: Array `SimulationStep<TState>` dengan `stepIndex`, `title`, `explanation`, `codeHighlightLine`, `changedIds`, dan `state`
- Hook `useStepController` + komponen `<StepControllerBar />` menyediakan kontrol standar:
  - `Previous Step`, `Next Step`, `Play / Pause`, `Reset`, indikator progres langkah, dan dukungan keyboard (panah kiri/kanan).
- Komponen primitif memori yang dapat dipakai ulang lintas bab:
  - `<MemoryGrid />` (alamat ilustratif, sel byte heksadesimal, label variabel, highlight sel berubah)
  - `<PointerArrowOverlay />` (panah SVG antara sel pointer dan alamat target)
  - `<RegisterView />` (tampilan register CPU ilustratif)
  - `<BitRow />` (bit interaktif 8/16/32-bit dengan bobot pangkat 2)

## 5. Pencarian Statis

Pagefind diintegrasikan pada perintah build (`astro build && npx pagefind --site dist`). Indeks dihasilkan statis di `dist/pagefind/` tanpa server. Di UI, komponen `<SearchModal />` memuat Pagefind secara lazy saat pengguna menekan tombol Cari atau `Ctrl+K` / `/`.
