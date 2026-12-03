# TEST_REPORT.md — Laporan Pengujian & Audit Kualitas

Laporan ini diperbarui setiap kali pengujian dijalankan.

## 1. Audit Sumber & Cakupan (`python scripts/audit_coverage.py --strict`)
- **Sumber Tervalidasi**: `upstream/bgc` commit `bfcff690122302c532984e0107199e93f4ce38cf` (`v1.1.0, Copyright © November 24, 2026`).
- **Hasil Audit Pasca-Revisi (`exit code 0`)**: **`42/42` bab berstatus `Complete`** (`incomplete chapters: 0/42`), mencakup modul orisinal `ch00` serta cakupan `100%` subbab silabus (`ch01`–`ch41`, total `395` subbab pada `upstream/manifest.json`) dengan penulisan **100% materi inti orisinal berbahasa Indonesia** (`0` temuan struktural).
- **Audit Gaya & Sintaks MDX**: `0` kemunculan `\bAnda\b` di seluruh `src/`, `0` komentar marker terjemahan `{/* chXX-pYYY */}`, serta `0` error pada `42/42` file MDX saat dikompilasi penuh lewat `@mdx-js/mdx`.

## 2. Typecheck (`npm run typecheck` — `astro check && tsc --noEmit`)
- **Hasil**: **0 errors, 0 warnings, 0 hints** pada `58` file `.astro`/TS (`exit code 0`).

## 3. Production Build & Indeks Pencarian (`npm run build`)
- **Astro 5.18.2 Static Build**: **91 halaman HTML** terbangun tanpa error dalam `18.75s` (mencakup `/`, `/library/`, `/learn/c/**`, halaman redirect kompatibilitas `/bab/**`, `/glossary/`, `/coverage/`, serta `/sitemap.xml`).
- **Pagefind 1.6.0**: **47 halaman, 7.154 kata** terindeks untuk bahasa `id`.

## 4. Unit Tests (`npm test` — Vitest 5.1.2)
- `tests/unit/representation.test.ts` & `tests/unit/stepper.test.ts`: **2 file, 8/8 tes lulus** (`exit code 0`, durasi `463ms`), termasuk uji isolasi progres per `bookId`, bookmark bab, serta migrasi otomatis `understanding-c:progress:v1` -> `gudanganakit:progress:v2:c`.

## 5. E2E & Visual Verification (`npm run test:e2e` — Playwright)
- `tests/e2e/textbook.spec.ts`: **5/5 tes lulus** (`15.1s`) terhadap hasil build produksi (`astro preview` + `dist/pagefind`), termasuk verifikasi `Logo.webp`, `logo-dark.webp`, dan `/branding/favicon.webp`.
- Inspeksi visual lintas perangkat (`1440x900` Desktop, `1280x800` Laptop, `768x1024` Tablet, `390x844` Mobile) pada Light Mode & Dark Mode untuk `/`, `/library/`, `/learn/c/`, dan `/learn/c/05-pointer/` (`0` horizontal overflow di seluruh viewport).
  - Beranda `/` & Katalog `/library/`: filter dinamis kategori/kesulitan/status menampilkan *Memahami Bahasa C*, `"Lanjutkan Membaca"`, serta `/robots.txt` & `/sitemap.xml` (`200 OK`, berisi `/learn/c/05-pointer/`).
  - Pengalih tema terang/gelap (`gudanganakit:theme`), pencarian Pagefind (`"pointer"`), dan kompatibilitas redirect rute lama `/bab/...` -> `/learn/c/...`.
  - Bab 0 (`/learn/c/00-fondasi-komputer/`): `BitByteExplorer`, `EndiannessVisualizer`, dan `FetchDecodeExecuteSim`.
  - Bab 5 (`/learn/c/05-pointer/`): `CodeMemoryStepper` (`int x = 10; int *p = &x; *p = 25;` langkah 1..5), pengalih mode baca ganda (`Mode: Lengkap` vs `Mode: Fokus Materi Inti`), serta persistensi status selesai bab dan bookmark di `gudanganakit:progress:v2:c`.
  - Responsivitas mobile (`390x844`): `.mobile-subnav`, drawer navigasi, dan nol overflow horizontal.

## 6. Verifikasi Kompilasi Kode C (`python scripts/verify_c_examples.py`)
- **Status Sesi Ini**: Tidak dijalankan hingga selesai pada verifikasi akhir (dihentikan setelah `120s` karena proses berurutan `wsl gcc` terhadap `upstream/bgc/source/examples/*.c` yang tidak dimodifikasi). Pada audit sebelumnya dengan `gcc 13.3.0` (`-std=c17 -Wall -Wextra -lm`), `117/117` contoh kode sumber lulus kompilasi.
