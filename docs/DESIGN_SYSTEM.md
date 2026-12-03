# DESIGN_SYSTEM.md — Sistem Desain Editorial Technical Textbook

## 1. Karakter Visual

Gaya visual **Understanding C** terinspirasi dari buku teks teknik cetak bermutu tinggi dan dokumentasi sistem modern: tenang, fokus pada keterbacaan (*readability-first*), presisi struktural, dan berhierarki jelas.

Aturan Anti-AI-Slop:
- Nol gradient dekoratif.
- Nol glassmorphism tanpa fungsi.
- Nol card grid pemasaran atau statistik palsu.
- Nol emoji.
- Nol animasi pengganggu fokus membaca.

## 2. Palet Warna & Design Tokens (`src/styles/tokens.css`)

### Light Mode (Default — Kertas Editorial Hangat)
- `--bg-canvas`: `#FAF8F5` (latar utama halaman, mengurangi silau putih murni)
- `--bg-surface`: `#FFFFFF` (panel materi, simulator, tabel)
- `--bg-subtle`: `#F2EFE9` (sidebar, callout netral, header tabel)
- `--bg-companion`: `#F4F7FA` (latar pembeda halus untuk lapisan Interactive Companion)
- `--bg-code`: `#F6F5F1` (blok kode ringan di light mode, atau `#181A1F` kontras tinggi konsisten — kita gunakan `#1B1E24` agar syntax highlighting tajam di kedua mode atau token adaptif)
- `--text-primary`: `#1A1C1E`
- `--text-secondary`: `#4A5058`
- `--text-muted`: `#6B7280`
- `--border-subtle`: `#E2DDD5`
- `--border-strong`: `#C7C0B5`

### Dark Mode (Tinta Malam Kontras Nyaman)
- `--bg-canvas`: `#111317`
- `--bg-surface`: `#181B20`
- `--bg-subtle`: `#1F2329`
- `--bg-companion`: `#151B24`
- `--text-primary`: `#E8EAED`
- `--text-secondary`: `#B4BAC2`
- `--text-muted`: `#8B939E`
- `--border-subtle`: `#2A2F37`
- `--border-strong`: `#3B424D`

### Warna Aksen Terbatas & Semantik
- `--accent-primary`: `#1D4ED8` (light) / `#60A5FA` (dark) — tautan aktif, bab aktif, elemen fokus
- `--accent-companion`: `#0F766E` (light) / `#2DD4BF` (dark) — penanda lapisan Interactive Companion
- `--semantic-changed`: `#D97706` (light) / `#FBBF24` (dark) — highlight perubahan state di simulator
- `--semantic-pointer`: `#7C3AED` (light) / `#A78BFA` (dark) — relasi pointer & alamat
- `--semantic-danger`: `#B91C1C` (light) / `#F87171` (dark) — Undefined Behavior, segfault, memory leak, error
- `--semantic-ok`: `#15803D` (light) / `#4ADE80` (dark) — validasi benar, output sesuai

## 3. Tipografi & Ukuran Baca

- **Prosa Buku**: System editorial sans/serif stack yang cepat & bersih tanpa bergantung CDN eksternal (`'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif` untuk UI & prosa terstruktur; atau opsi font baca editorial).
- **Kode & Alamat Memori**: `'JetBrains Mono', 'Cascadia Code', 'Fira Code', ui-monospace, SFMono-Regular, Consolas, monospace` dengan `font-variant-numeric: tabular-nums` agar bit, hex, dan alamat memori sejajar sempurna.
- **Panjang Baris Ideal**: `max-width: 72ch` pada kolom baca utama; panel simulator lebar dapat meluas hingga `960px` di area tengah bila diagram membutuhkan ruang tambahan.
- **Skala Heading**:
  - `h1` (Judul Bab): `2rem`–`2.25rem`, weight `700`, letter-spacing `-0.02em`
  - `h2` (Subbab): `1.5rem`, weight `650`, pemisah border atas halus
  - `h3`: `1.2rem`, weight `600`
  - Body text: `1.03rem` (`16.5px`), `line-height: 1.72`

## 4. Layout Tiga Wilayah (Desktop)

1. **Sidebar Kiri (`280px`)**: Daftar isi seluruh buku (Bab 0 + Pengelompokan Bagian Bab 1–41), status progres per bab, tombol pencarian (`Ctrl+K`), dan tautan cepat Glosarium & Audit Cakupan. Dapat di-collapse pada desktop dan menjadi drawer pada mobile/tablet.
2. **Area Utama (`1fr`, terpusat)**: Header bab (nomor bab, label lapisan/status, waktu baca, tombol tandai selesai), isi bab dual-layer, diagram lebar, dan navigasi Previous / Next Chapter di bagian bawah.
3. **Panel Kanan (`240px`, xl screens)**: *On This Page* (Table of Contents subbab aktif dengan scroll-spy) + kontrol mode tampilan (*Lengkap* vs *Fokus Teks Asli*).
