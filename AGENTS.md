# AGENTS.md — GudangAnakIT Platform & Understanding C

Dokumen ini adalah kontrak kerja persisten bagi setiap engineer maupun agent yang melanjutkan pengembangan platform perpustakaan digital **GudangAnakIT** (`gudanganakit`) beserta buku perdananya **Memahami Bahasa C** (*Understanding C*, berbasis silabus *Beej's Guide to C Programming*).

## 1. Identitas Platform & Prinsip Utama

- **Platform**: **GudangAnakIT** (`gudanganakit`) — *"Ilmu IT, gratis untuk semua."* Perpustakaan digital interaktif berbahasa Indonesia (gratis, tanpa registrasi, tanpa iklan, tanpa paywall).
- **Arsitektur Rute Utama**:
  - `/` — Beranda GudangAnakIT, pencarian, *Lanjutkan Membaca*, dan katalog buku aktif.
  - `/library/` — Katalog seluruh buku berbasis metadata dinamis (`src/data/books.ts`), tanpa buku fiktif/placeholder.
  - `/learn/[bookSlug]/` — Ruang belajar dinamis per buku (saat ini `/learn/c/` untuk **Memahami Bahasa C**; siap untuk buku masa depan tanpa mengubah layout/routing).
- **Produk Buku Perdana (`/learn/c/`)**: Interactive Technical Textbook berbahasa Indonesia (bukan LMS, bukan dashboard admin, bukan online IDE).
- **Target Pembaca**: Pemula mutlak di bahasa C yang belum memahami pointer, memory address, stack/heap, register, assembly, dan virtual memory, menggunakan VS Code + WSL Ubuntu, dengan minat ke low-level/systems programming, reverse engineering, dan cybersecurity.
- **Sumber Kurikulum & Kode Contoh**:
  - Website referensi silabus: `https://beej.us/guide/bgc/html/`
  - Repository referensi: `https://github.com/beejjorgensen/bgc`
  - Commit hash teraudit: `bfcff690122302c532984e0107199e93f4ce38cf` (2026-11-29)
  - Versi referensi: `v1.1.0, Copyright © November 24, 2026`
- **Model Konten & Kepatuhan Lisensi**: Seluruh prosa buku ditulis **100% orisinal dalam bahasa Indonesia** (bukan terjemahan harfiah/reprint karya Beej, sehingga tidak melanggar ketentuan *NoDerivatives* CC BY-NC-ND 3.0). Contoh source code C dari buku referensi berstatus *public domain* sesuai pernyataan eksplisit penulis sumber. Lihat [docs/LICENSE_COMPLIANCE.md](./docs/LICENSE_COMPLIANCE.md).

## 2. Aturan Dual-Layer Content (Wajib)

Setiap bab (`ch01`–`ch41`) memisahkan dua lapisan pengalaman belajar secara eksplisit:
1. **Lapisan Materi Inti (`<TextbookLayer>`)**: Penjelasan konsep bahasa C yang ditulis **100% orisinal dalam bahasa Indonesia** dengan alur berpikir alami (intuisi -> model mental di memori/CPU -> contoh kode C -> detail teknis & edge case/UB), mencakup seluruh topik silabus `upstream/manifest.json` (`chXX-sYY`) tanpa gaya bahasa terjemahan kaku atau basa-basi ala buku Barat.
2. **Lapisan Interactive Companion (`<CompanionLayer>`)**: Materi pendamping interaktif (pertanyaan pembuka *predict-first*, *under the hood*, jebakan klasik, diagram SVG/simulator interaktif, praktikum VS Code + WSL, dan kuis pemahaman).

Bab 0 (`ch00`) adalah modul pendamping pra-kurikulum sepenuhnya orisinal (*Computer Fundamentals*) yang membangun fondasi sebelum memasuki Bab 1 (*Foreword*) dan Bab 2 (*Hello, World!*).

## 3. Aturan Bahasa, Gaya Penulisan, & Anti-AI-Slop

- Bahasa Indonesia natural, komunikatif, teknis namun ramah pemula (seperti senior engineer membimbing junior).
- Pertahankan istilah teknis Inggris penting (`pointer`, `memory address`, `stack frame`, `heap`, `register`, `undefined behavior`, `endianness`, `page table`) dan jelaskan saat pertama kali diperkenalkan.
- **Dilarang**:
  - Emoji di konten, UI, maupun kode.
  - Gradient dekoratif berlebihan, glassmorphism tanpa fungsi, card generik, hero marketing, statistik palsu.
  - Kalimat pengisi generik khas AI, terjemahan kaku, atau analogi yang menyesatkan secara teknis.

## 4. Akurasi Teknis (Wajib)

Bedakan secara tegas:
- **C language standard** (ISO C99/C11/C17/C23 sebagaimana dibahas Beej).
- **Implementation-defined behavior** (mis. ukuran `int`, signedness `char`, endianness).
- **Unspecified behavior** (mis. urutan evaluasi argumen fungsi).
- **Undefined behavior (UB)** (mis. dereferencing `NULL` atau dangling pointer, out-of-bounds access, use-after-free, signed integer overflow).
- **Perilaku spesifik platform** (GCC, Linux, x86-64 System V ABI).

Semua simulator wajib menyatakan asumsi arsitektur dan memberi label jelas bahwa alamat memori di simulator adalah **alamat ilustratif**, bukan hasil eksekusi program nyata.

## 5. Stack & Struktur Direktori

- **Stack**: Astro (static-first) + MDX + React (islands untuk simulator/quiz/latar `WakeGlyph`) + TypeScript.
- **Styling**: CSS Design Tokens (`tokens.css` & `textbook.css`), font lokal `@fontsource/ibm-plex-sans` dan `@fontsource-variable/jetbrains-mono`.
- **Pencarian**: Pagefind (static search index saat build).
- **Progres Belajar & Bookmark**: `localStorage` terpartisi per `bookId` (`gudanganakit:progress:v2:<bookId>`, bermigrasi otomatis dari `understanding-c:progress:v1`), tanpa backend/auth.
- **Branding Assets**: `public/branding/` (`logo.svg`, `logo-light.svg`, `logo-dark.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png`) — placeholder wordmark sementara.
- **SEO & Discovery**: `BaseHead.astro` (title dinamis, Open Graph, canonical URL), `public/robots.txt`, `src/pages/sitemap.xml.ts`, serta dukungan `SITE_URL` & `BASE_PATH` untuk Cloudflare Pages dan GitHub Pages.
- **Testing**: Vitest (unit test engine visualisasi, utilitas, migrasi progres) + Playwright (E2E & inspeksi visual) + `scripts/audit_coverage.py` (audit 100% cakupan konten) + `gcc` (verifikasi kompilasi contoh kode C).

## 6. Alur Kerja Sebelum & Sesudah Mengubah Proyek

1. Baca `docs/PROGRESS.md`, `docs/BACKLOG.md`, dan `docs/DECISIONS.md` sebelum mulai bekerja.
2. Untuk setiap bab yang dikerjakan:
   - Periksa daftar topik/subbab di `upstream/bgc/src/bgc_part_*.md` dan `upstream/manifest.json` (`sections`) agar tidak ada konsep teknis yang terlewat.
   - Tulis materi inti **100% orisinal dalam bahasa Indonesia** di `<TextbookLayer>` dengan alur yang runtut, komunikatif, tidak bertele-tele, dan bebas dari gaya terjemahan harfiah.
   - Rancang komponen Interactive Companion yang relevan (jangan memaksakan semua widget jika tidak cocok).
   - Catat status cakupan topik per bab di `docs/CONTENT_COVERAGE.md`.
3. Jalankan verifikasi (`python scripts/audit_coverage.py --strict`, `npm run test`, `npm run build`, dan Playwright) dan catat hasilnya di `docs/TEST_REPORT.md` serta `docs/PROGRESS.md`.

## 7. Pedoman Pengembangan Jangka Panjang & Extensibility

1. **Future Extensibility Tanpa Overengineering**:
   - Arsitektur website tidak boleh di-hardcode khusus untuk satu bahasa/topik saja. Gunakan metadata terstruktur (`bookId`, kategori, bagian, bab, subbab, sumber, dan lisensi) sehingga platform siap menjadi perpustakaan buku teknis gratis berbahasa Indonesia di masa depan, sambil **tetap fokus 100% menyelesaikan materi C terlebih dahulu**.
   - Komponen visualisasi (memory grid, bit/byte explorer, stepper, stack/heap visualizer, diagram arsitektur) harus tetap modular dan reusable untuk topik sistem komputer lain.
2. **Kualitas Pembelajaran (Predict -> Observe -> Explain)**:
   - Asumsikan pembaca benar-benar belum memahami C dan arsitektur komputer; jangan memperkenalkan istilah sebelum menjelaskan fondasinya.
   - Terapkan alur **Predict, Observe, Explain** dan pancing pembaca berpikir sebelum melihat jawaban atau solusi.
   - Jelaskan *mengapa* suatu kode bekerja di tingkat memori/CPU, bukan sekadar *bagaimana* sintaksnya dipakai.
3. **Kualitas Visual & Kenyamanan Baca**:
   - Prioritaskan diagram SVG yang akurat, ilustrasi edukatif, dan animasi bermakna—bukan dokumentasi biasa yang ditempeli card.
   - Pastikan materi panjang tetap nyaman dibaca dengan tipografi bersih, spasi lega, dan hierarki jelas.
4. **Akses Terbuka & Static-First**:
   - Nol akun pengguna, nol layanan berbayar, nol API eksternal saat runtime, progres disimpan di `localStorage`, dan kompatibel penuh dengan Cloudflare Pages & GitHub Pages.
5. **Urutan Prioritas Pengembangan**:
   1. Akurasi materi
   2. Kelengkapan materi
   3. Kualitas pembelajaran
   4. Kualitas visualisasi
   5. Kenyamanan membaca
   6. Performa website
   7. Extensibility
