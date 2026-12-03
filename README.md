# GudangAnakIT

> **Ilmu IT, gratis untuk semua.**

**GudangAnakIT** adalah perpustakaan digital interaktif berbahasa Indonesia untuk materi pemrograman, sistem komputer, dan teknologi—dibangun dengan pendekatan **static-first**, gratis tanpa registrasi, tanpa iklan, dan tanpa paywall.

Buku perdana yang tersedia saat ini adalah **Memahami Bahasa C** (*Understanding C*): buku teks interaktif 42 bab (Bab 0–41) yang membahas bahasa C dari prinsip paling dasar (*first principles*), lengkap dengan visualisasi memori/CPU, simulator interaktif, kuis prediksi, dan praktikum lokal di VS Code + WSL Ubuntu.

## Arsitektur Halaman

- `/` — **Beranda Platform**: Identitas GudangAnakIT, pencarian materi lintas buku (`Ctrl+K`), banner *Lanjutkan Membaca*, koleksi buku terbit, dan kategori pembelajaran.
- `/library/` — **Katalog Perpustakaan**: Daftar buku berbasis metadata dinamis (`src/data/books.ts`) dengan filter kategori, tingkat kesulitan, dan status publikasi.
- `/learn/c/` — **Ruang Belajar Memahami Bahasa C**: Peta kurikulum lengkap, progres belajar per buku (`localStorage`), dan akses ke 42 bab di `/learn/c/<slug>/`, glosarium di `/learn/c/glossary/`, serta audit cakupan di `/learn/c/coverage/`.
- `/bab/<slug>/`, `/glossary/`, `/coverage/` — Rute pengalihan kompatibilitas ke `/learn/c/...`.

## Menjalankan Secara Lokal

Prasyarat: Node.js 20+ dan Python 3 (untuk skrip audit). Untuk praktikum C di materi, gunakan VS Code + WSL Ubuntu (`gcc`, `gdb`, `valgrind`).

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan server pengembangan (mode dev)
npm run dev

# 3. Verifikasi tipe, unit test, & audit cakupan
npm run typecheck
npm test
python scripts/audit_coverage.py --strict

# 4. Build produksi statis + indeks pencarian Pagefind
npm run build
npm run preview

# 5. Jalankan pengujian E2E Playwright terhadap hasil build
npm run test:e2e
```

## Deployment Statis (Cloudflare Pages & GitHub Pages)

Output statis ditulis ke `dist/`. Untuk deploy ke sub-path seperti GitHub Pages (`/gudanganakit/`), atur variabel lingkungan sebelum build:

```bash
BASE_PATH=/gudanganakit SITE_URL=https://username.github.io npm run build
```

## Branding Assets

Lokasi aset identitas disiapkan di `public/branding/` (`logo.svg`, `logo-light.svg`, `logo-dark.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png`). Aset saat ini berupa *placeholder* wordmark sederhana sebelum aset final diserahkan oleh pemilik proyek.

## Lisensi & Atribusi Materi

- Materi narasi bahasa Indonesia, diagram visual, simulator memori/CPU, dan modul praktikum di **GudangAnakIT** disusun secara orisinal.
- Kurikulum buku **Memahami Bahasa C** mengacu pada peta topik *Beej's Guide to C Programming* (`v1.1.0`, commit `bfcff690122302c532984e0107199e93f4ce38cf`) karya Brian "Beej Jorgensen" Hall; contoh kode sumber C dari buku referensi berstatus *Public Domain*. Lihat [docs/LICENSE_COMPLIANCE.md](./docs/LICENSE_COMPLIANCE.md).
