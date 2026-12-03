# BACKLOG.md — Backlog Pengembangan Understanding C

## Phase 0 — Research & Planning
- [x] Clone & audit repository sumber `beejjorgensen/bgc` (`bfcff690122302c532984e0107199e93f4ce38cf`, v1.1.0)
- [x] Generate `upstream/manifest.json` (41 bab, 395 subbab, 2.979 paragraf, 805 blok kode, 65 tabel, 130 footnote, 89 referensi)
- [x] Buat dokumentasi persisten (`AGENTS.md`, `docs/*.md`)
- [x] Buat script audit cakupan `scripts/audit_coverage.py` dan `docs/CONTENT_COVERAGE.md`

## Phase 1 — Website Foundation
- [x] Inisialisasi Astro + TypeScript + React + MDX + Tailwind CSS + Vitest + Playwright + Pagefind
- [x] Implementasikan `tokens.css` & `textbook.css` (Light & Dark mode editorial)
- [x] Implementasikan layout utama (`TextbookLayout.astro`, Sidebar, Right ToC, Prev/Next Pager)
- [x] Implementasikan komponen belajar reusable (`TextbookLayer`, `CompanionLayer`, `HandsOnLab`, `KnowledgeCheck`, `CodingExercise`, `UnderTheHood`, `BehaviorBadge`, `GlossaryTerms`)
- [x] Implementasikan pelacakan progres `localStorage` & tampilan mode ganda (*Lengkap* vs *Fokus Materi Inti*)
- [x] Integrasikan Pagefind static search

## Phase 2 — Visualization Foundation
- [x] Reusable stepper engine (`src/lib/stepper.ts`) & `<StepControllerBar />`
- [x] Data representation primitives & widgets (`BitByteExplorer`, `TwosComplementVisualizer`, `EndiannessVisualizer`)
- [x] Architecture & virtual memory simulators (`FetchDecodeExecuteSim`, `CompilationPipelineDiagram`, `MemoryHierarchySVG`, `VirtualMemoryMMUSim`, `ProcessMemoryMapSVG`)
- [x] Memory, pointer, stack & heap simulators (`CodeMemoryStepper`, `StackFrameSim`, `HeapAllocatorSim`, `StructLayoutVisualizer`)
- [x] Unit test logika deterministik di `tests/unit/`

## Phase 3 — Learning Quality Baseline
- [x] Implementasikan Bab 0 (`ch00`): Dasar-Dasar Komputer (*Computer Fundamentals*) lengkap
- [x] Implementasikan Bab 1 (`ch01`): Kata Pengantar (*Foreword*) — materi inti orisinal Indonesia + atribusi sumber
- [x] Implementasikan Bab 2 (`ch02`): Halo, Dunia! (*Hello, World!*) — materi inti orisinal Indonesia + companion + lab WSL
- [x] Implementasikan Bab 3 (`ch03`): Variabel dan Pernyataan (*Variables and Statements*) — materi inti orisinal Indonesia + companion + visualisasi
- [x] Implementasikan Bab 4 (`ch04`): Fungsi (*Functions*) — materi inti orisinal Indonesia + Stack Frame visualizer
- [x] Implementasikan Bab 5 (`ch05`): Pointer — Gemetarlah dalam Ketakutan! (*Pointers*) — materi inti orisinal Indonesia + Pointer stepper (`int x = 10; int *p = &x; *p = 25;`) + GDB lab
- [x] Audit bahasa, akurasi teknis, kompilasi C, dan inspeksi visual browser

## Phase 4 — Full Curriculum Production
- [x] Batch A (`ch06`–`ch10`): Arrays, Strings, Structs, File I/O, `typedef`
- [x] Batch B (`ch11`–`ch16`): Pointers II, Manual Memory Allocation (`malloc`), Scope, Types II–IV
- [x] Batch C (`ch17`–`ch22`): Multifile Projects, Outside Environment, C Preprocessor, Structs II, Strings II, `enum`
- [x] Batch D (`ch23`–`ch28`): Pointers III, Bitwise, Variadic, Locale, Unicode, Exiting a Program
- [x] Batch E (`ch29`–`ch35`): Signal Handling, VLAs, `goto`, Types V, Arrays II, `setjmp`/`longjmp`, Incomplete Types
- [x] Batch F (`ch36`–`ch41`): Complex Numbers, Fixed Width Ints, Date & Time, Multithreading, Atomics, Noreturn/Align

## Phase 5 — Final Audit
- [x] Audit cakupan 100% seluruh 42 bab (`python scripts/audit_coverage.py --strict`)
- [x] Audit kompilasi seluruh 117 contoh kode C sumber (`python scripts/verify_c_examples.py`)
- [x] Typecheck Astro & TypeScript (`npm run typecheck`)
- [x] Jalankan Vitest (7/7) & Playwright E2E (5/5) terhadap produksi
- [x] Production build (`astro build` + `pagefind`, 45 halaman / 7.086 kata) & update `docs/TEST_REPORT.md`
