# DECISIONS.md — Catatan Keputusan Teknis (ADR)

## ADR-001: Pemisahan Dual-Layer Content untuk Kepatuhan Lisensi & Pedagogi
- **Konteks**: Lisensi *Beej's Guide to C Programming* adalah CC BY-NC-ND 3.0 yang melarang karya turunan kecuali terjemahan lengkap yang akurat (*reprinted in its entirety*). Sementara itu, proyek ini membutuhkan materi pendamping visual dan interaktif untuk pemula mutlak.
- **Keputusan**: Setiap bab turunan Beej (`ch01`–`ch41`) memisahkan secara eksplisit komponen `<TextbookLayer>` (terjemahan penuh yang tidak disingkat) dan `<CompanionLayer>` (materi orisinal pendamping). Bab 0 (`ch00`) berdiri sebagai modul pendamping pra-kurikulum sepenuhnya orisinal.
- **Konsekuensi**: Pembaca mendapatkan integritas penuh buku Beej sekaligus pengalaman belajar visual/interaktif tanpa melanggar klausul *No Derivative Works*.

## ADR-002: Stack Statis Astro + React Islands + Pagefind + Tailwind/CSS Tokens
- **Konteks**: Kebutuhan aplikasi adalah buku teks teknis statis tanpa backend, database, autentikasi, atau runtime AI, namun memiliki simulator memori/CPU interaktif berbasis SVG/DOM.
- **Keputusan**: Menggunakan Astro dengan `@astrojs/mdx` dan `@astrojs/react`, CSS design tokens (`tokens.css` & `textbook.css`) yang dipadukan Tailwind CSS untuk layout responsif, Pagefind untuk pencarian statis offline-ready, `localStorage` untuk progres belajar, Vitest untuk unit test, dan Playwright untuk E2E/visual QA.
- **Konsekuensi**: Bundle HTML sangat ringan untuk bab bacaan, dan JavaScript hanya dihidrasi pada island simulator/quiz.

## ADR-003: Penomoran Bab Konsisten (`ch00`..`ch41`)
- **Konteks**: `upstream/bgc/src/` memiliki 41 bagian berurutan (`bgc_part_0100_boilerplate.md` sampai `bgc_part_3500_noreturn_align.md`), dimulai dari *Foreword* hingga *Function Specifiers, Alignment Specifiers/Operators*.
- **Keputusan**: Bab 0 (`ch00`) adalah *Dasar-Dasar Komputer*; `ch01` adalah *Kata Pengantar (Foreword)*; `ch02` adalah *Halo, Dunia! (Hello, World!)*, dan seterusnya berurutan hingga `ch41` mengikuti urutan exact `bgc_part_*.md`.
- **Konsekuensi**: Mapping 1:1 antara `upstream/manifest.json` dan `src/content/chapters/` tetap deterministik dan mudah diaudit otomatis.

## ADR-004: Asumsi Eksplisit pada Simulator Memori & Arsitektur
- **Konteks**: Bahasa C tidak menetapkan ukuran `int`, endianness, atau tata letak stack/virtual memory dalam satu bentuk tunggal di semua hardware.
- **Keputusan**: Semua simulator memori/pointer/stack/heap menyertakan banner asumsi eksplisit (`x86-64 Linux, GCC, System V AMD64 ABI, little-endian, ILP32/LP64 — int 4 byte, pointer 8 byte, alamat ilustratif`) dan di teks pendamping dijelaskan apa yang dijamin standar C vs *implementation-defined*.


## ADR-005: Ekspansi Platform GudangAnakIT & Pemisahan Rute Perpustakaan vs Ruang Belajar
- **Konteks**: Proyek berkembang dari satu buku teks C menjadi fondasi perpustakaan digital gratis berbahasa Indonesia **GudangAnakIT** (`/` untuk beranda platform, `/library/` untuk katalog dinamis, dan `/learn/[bookSlug]/` untuk ruang belajar per buku) tanpa mengorbankan kualitas buku perdana **Memahami Bahasa C** maupun memutus tautan lama `/bab/*`.
- **Keputusan**:
  - Mengimplementasikan metadata-driven Book Registry di `src/data/books.ts` dengan `id: "c"` (`slug: "c"`, `legacyIds: ["understanding-c"]`) dan routing dinamis `src/pages/learn/[bookSlug]/`.
  - Mempartisi penyimpanan progres & bookmark di `localStorage` per `bookId` (`gudanganakit:progress:v2:<bookId>`) disertai migrasi otomatis satu kali dari `understanding-c:progress:v1`.
  - Menyediakan rute redirect statis pada `/bab/[slug]/`, `/glossary/`, dan `/coverage/` menuju `/learn/c/...`.
- **Konsekuensi**: Penambahan buku masa depan (mis. C++, Rust, Python, Sistem Operasi) cukup menambah entri metadata di `BOOKS` serta koleksi kontennya tanpa mengubah arsitektur layout/routing, sementara seluruh progres pengguna C lama tetap terjaga.
