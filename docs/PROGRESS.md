# PROGRESS.md — Log Progres & Checkpoint

## Checkpoint Saat Ini
- **Fase Aktif**: **UI/UX Refinement, Branding (`Logo.webp`/`favicon.webp`), & Anti-AI-Slop** selesai — antarmuka GudangAnakIT dirombak ke desain editorial minimalis (*Less interface, more knowledge*) dengan logo & favicon resmi, solid canvas bebas background pattern, navbar teks bersih (`Beranda`, `Perpustakaan`), presentasi publikasi digital (`BookCover.astro`), serta ruang baca bebas card-in-card slop.
- **Cakupan Saat Ini**: `42/42` bab berstatus `Complete`, **0 error** audit struktural (`python scripts/audit_coverage.py --strict`), **0 errors/warnings/hints** `npm run typecheck` (`58` file), **8/8** unit test (`Vitest`), **5/5** E2E (`Playwright`), dan **91 halaman** static build (`47` halaman / `7.154` kata terindeks Pagefind).
- **Terakhir Diperbarui**: 2026-12-03

## Riwayat Checkpoint

### 2026-12-03 — Phase 0 (Research & Planning)
- Mengkloning `https://github.com/beejjorgensen/bgc` ke `upstream/bgc` pada commit `bfcff690122302c532984e0107199e93f4ce38cf` (2026-11-29).
- Membuat `scripts/audit_upstream.py` dan `upstream/manifest.json` (41 bab Beej, 395 subbab, 2.979 paragraf, 805 blok kode, 65 tabel, 130 inline footnote, 89 footnote link).
- Menyiapkan seluruh dokumentasi persisten (`AGENTS.md`, `ARCHITECTURE.md`, `CONTENT_STANDARD.md`, `DESIGN_SYSTEM.md`, `VISUALIZATION_SPEC.md`, `BACKLOG.md`, `DECISIONS.md`, `LICENSE_COMPLIANCE.md`, `TEST_REPORT.md`).

### 2026-12-03 — Phase 1 & Phase 2 (Website & Visualization Foundation)
- Menginisialisasi Astro 5.18.2 + MDX + React 19 + TypeScript + Pagefind + Vitest + Playwright.
- Membangun `TextbookLayout.astro`, `SidebarNav.astro`, `RightToc.astro`, `ChapterPager.astro`, `SearchModal.tsx`, serta mode baca ganda (`Mode: Lengkap` vs `Mode: Fokus Materi Inti`), tema terang/gelap, dan progres `localStorage`.
- Membangun modul visualisasi: `BitByteExplorer`, `TwosComplementVisualizer`, `EndiannessVisualizer`, `FetchDecodeExecuteSim`, `CompilationPipelineDiagram`, `CodeMemoryStepper` (pointer dasar, aritmetika pointer, NULL/dangling), `StackFrameSim`, `HeapAllocatorSim`, `VirtualMemoryMMUSim`, `StructLayoutVisualizer`, serta ilustrasi SVG `MemoryHierarchySVG` dan `ProcessMemoryMapSVG`.

### 2026-12-03 — Phase 3 & Phase 4 (Full Curriculum Production, `ch00`–`ch41`)
- Menyelesaikan `ch00` (modul pendamping orisinal *Computer Fundamentals*) serta membangun seluruh `41` bab silabus (`ch01`–`ch41`) beserta lapisan `<CompanionLayer>` interaktif, simulator, diagram, praktikum WSL/GCC/GDB/ASan, serta kuis.

### 2026-12-03 — Phase 5 & Perombakan Materi Orisinal Bahasa Indonesia (`kamu/kita`)
- Merombak menyeluruh seluruh prosa pada `42` berkas bab MDX (`ch00`–`ch41`) serta salinan teks antarmuka (`src/pages/index.astro`, `src/pages/glossary.astro`, `src/pages/coverage.astro`, `src/pages/bab/[slug].astro`, `src/components/learning/TextbookLayer.astro`, `src/layouts/TextbookLayout.astro`, `src/data/books.ts`, `src/components/visualizers/CompilationPipelineDiagram.tsx`) menjadi **100% tulisan orisinal berbahasa Indonesia** dengan gaya senior-ke-junior (`kamu/kita`, `0` kemunculan `\bAnda\b` di `src/`), alur berpikir *first principles* (intuisi -> memori/CPU -> kode C -> edge case/UB), dan tanpa gaya terjemahan harfiah sehingga selaras dengan `AGENTS.md` serta `docs/LICENSE_COMPLIANCE.md`.

### 2026-12-03 — UI/UX Systems Overhaul (`IBM Plex Sans`, `JetBrains Mono`, & `WakeGlyph`)
- Menyelaraskan sistem desain (`src/styles/tokens.css`, `src/styles/textbook.css`) ke gaya dokumentasi sistem teknis (*Lab Paper & Cobalt* pada Light Mode; *Obsidian & Sapphire* pada Dark Mode) dengan dukungan `prefers-reduced-motion: reduce` dan tanpa font serif dekoratif.
- Membundel font lokal `@fontsource/ibm-plex-sans` (400/500/600/700) dan `@fontsource-variable/jetbrains-mono` ke dalam build statis Astro tanpa permintaan jaringan eksternal saat runtime.
- Menambahkan `src/components/visualizers/WakeGlyph.tsx` sebagai latar kanvas full-bleed berbasis `Float32Array` & ASCII ramp (` .:-=+*#%@`) yang adaptif terhadap `data-theme` dan `prefers-reduced-motion`.
- Memperbarui `TextbookLayout.astro` (indikator progres baca gulir, crest SVG kustom, frame kode + tombol salin), `SidebarNav.astro`, `RightToc.astro` (scroll-spy `IntersectionObserver`), `ChapterPager.astro`, `SearchModal.tsx`, `index.astro`, `bab/[slug].astro`, `coverage.astro`, `glossary.astro`, komponen pembelajaran/interaktif, serta merapikan diagram `MemoryHierarchySVG.astro` (`L0`–`L3`) dan `ProcessMemoryMapSVG.astro` agar bebas teks terpotong/berantakan.
- Memverifikasi ulang pasca-perombakan akhir: `npm run typecheck` (`47` file: `0 errors, 0 warnings, 0 hints`), `npm test` (`7/7`, `715ms`), `npm run build` (`45` halaman dalam `23.16s`, `7.147` kata terindeks Pagefind), `npm run test:e2e` (`5/5` tes Playwright dalam `14.4s`), serta inspeksi tangkapan layar Light & Dark Mode termasuk diagram Bab 0.

### 2026-12-03 — Ekspansi Platform GudangAnakIT & Redesain Navbar Editorial
- Menetapkan identitas platform **GudangAnakIT** (`gudanganakit`, tagline *"Ilmu IT, gratis untuk semua."*, gratis tanpa registrasi/iklan/paywall) pada `src/data/books.ts` dengan skema `BookMetadata` dinamis serta helper `getAllPublishedBooks()`, `getBookBySlug()`, `getBookCategories()`, `getCurriculumForBook()`, dan `getAdjacentChapters()`.
- Memisahkan tiga area rute utama: Beranda `/` (`src/pages/index.astro` dengan pencarian, *Lanjutkan Membaca*, daftar buku aktif, dan kategori), Katalog `/library/` (`src/pages/library.astro` dengan filter dinamis Kategori/Tingkat Kesulitan/Status Publikasi yang hanya menampilkan *Memahami Bahasa C*), dan Ruang Belajar Dinamis `/learn/[bookSlug]/` (`index.astro`, `[chapterSlug].astro`, `glossary.astro`, `coverage.astro`) plus redirect statis di `/bab/[slug]/`, `/glossary/`, dan `/coverage/` (serta pembaruan tautan internal di `14` file MDX ke `/learn/c/`).
- Merancang ulang navbar di `src/components/layout/SiteHeader.astro` (`LibraryLayout.astro` + `TextbookLayout.astro` + `BaseHead.astro`) menjadi header editorial solid tanpa glassmorphism dengan wordmark placeholder `GudangAnakIT`, breadcrumb buku di ruang belajar, tautan primer (`Beranda`, `Perpustakaan`, `Ruang Belajar C`), kontrol seragam (`Mode`, `Tema`, `Cari`), dan `.mobile-subnav` responsif pada lebar `<= 900px`.
- Mempartisi penyimpanan progres `localStorage` per buku (`gudanganakit:progress:v2:<bookId>`) dengan migrasi satu kali dari `understanding-c:progress:v1`, menambahkan fitur bookmark bab (`toggleBookmark()` / `#chapter-bookmark-btn`), serta dukungan `SITE_URL` & `BASE_PATH` (`src/lib/urls.ts`, `astro.config.mjs`).
- Menyiapkan placeholder aset di `public/branding/` (`logo.svg`, `logo-light.svg`, `logo-dark.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png`, `README.md`), SEO (`public/robots.txt`, `src/pages/sitemap.xml.ts`), serta memperbarui `README.md`, `AGENTS.md`, `docs/ARCHITECTURE.md`, dan `docs/DECISIONS.md` (`ADR-005`).
- Meluluskan seluruh verifikasi dan audit `/anti-ui-slop`: `npm run typecheck` (`57` file: `0 errors, 0 warnings, 0 hints`), `npm test` (`8/8` dalam `688ms`), `python scripts/audit_coverage.py --strict` (`0/42` incomplete), `npm run build` (`91` halaman dalam `23.66s`, `47` halaman & `7.179` kata terindeks Pagefind), `npm run test:e2e` (`5/5` dalam `15.2s`), dan inspeksi screenshot `1440x900` Light/Dark (`/`, `/library/`, `/learn/c/05-pointer/`) serta `390x844` Mobile (`/`) dengan nol horizontal overflow.

### 2026-12-03 — UI/UX Refinement, Branding Resmi, & Anti-AI-Slop
- Menerapkan `public/branding/Logo.webp` (disertai varian adaptif dark mode `public/branding/logo-dark.webp`) pada header situs (`SiteHeader.astro`) serta `public/branding/favicon.webp` pada `BaseHead.astro`.
- Menghapus elemen dekoratif/slop di seluruh tata letak dan komponen (`WakeGlyph` canvas, fake macOS code dots, nested card-in-card di `HandsOnLab.tsx` / `LearningObjectives.astro`, shadow/glassmorphism, pengulangan disclaimer gratis, badge pill status, serta pemakaian `.mono` di luar konteks teknis).
- Merancang ulang `SiteHeader.astro` menjadi navbar teks minimalis (`Beranda`, `Perpustakaan` tanpa "Ruang Belajar C" permanen, tanpa kotak/pemisah vertikal) dengan ikon pencarian & tema terang/gelap di kanan.
- Menyederhanakan `src/pages/index.astro` (identitas, satu deskripsi singkat, pencarian, *Lanjutkan membaca*, koleksi buku dengan `BookCover.astro`, footer minimalis) dan `src/pages/library.astro`, memindahkan detail publikasi/versi/lisensi/glosarium/audit ke `/learn/c/` (`src/pages/learn/[bookSlug]/index.astro`), serta merapikan ruang baca bab (`TextbookLayer`, `CompanionLayer`, `OpeningQuestion`, `CommonMistake`, `SidebarNav`, `RightToc`, `ChapterPager`).
- Memverifikasi ulang seluruh pengujian (`npm run typecheck`: `58` file, `0` error; `npm test`: `8/8` dalam `463ms`; `npm run build`: `91` halaman dalam `18.75s`, Pagefind `47` halaman / `7.154` kata; `npm run test:e2e`: `5/5` dalam `15.1s`) serta inspeksi visual Desktop (`1440x900`), Laptop (`1280x800`), Tablet (`768x1024`), dan Mobile (`390x844`) pada Light & Dark Mode dengan nol horizontal overflow.
