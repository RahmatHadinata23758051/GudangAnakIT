# CONTENT_STANDARD.md — Standar Konten & Terjemahan

## 1. Integritas Lapisan Original Textbook

1. **Kelengkapan 100%**: Setiap heading (`#`, `##`, `###`, `####`), paragraf, list item, kutipan (*blockquote*), blok kode, tabel, catatan kaki (`^[...]`), serta tautan catatan kaki (`[fl[...]]`, `[flw[...]]`) dari `upstream/bgc/src/bgc_part_*.md` wajib diterjemahkan dan dihadirkan.
2. **Larangan Ringkasan**: Dilarang memotong lelucon teknis Beej, analogi asli Beej, catatan pinggir, atau peringatan karena lisensi CC BY-NC-ND 3.0 mensyaratkan terjemahan utuh (*reprinted in its entirety*).
3. **Kode Sumber Asli**: Kode C asli Beej dipertahankan identik secara fungsional; komentar dalam kode boleh diterjemahkan jika membantu atau diberi terjemahan di luar blok kode apabila mempertahankan teks asli lebih jelas, namun kode harus tetap terkompilasi dengan hasil sama.
4. **Penandaan ID Audit**: Setiap subbab dan blok utama terhubung ke ID pada `upstream/manifest.json` melalui atribut/tag komentar audit atau komponen `<SourceAnchor id="ch05-p001" />` / metadata section agar `scripts/audit_coverage.py` dapat memverifikasi kesesuaian 1:1.

## 2. Standar Lapisan Interactive Companion

Setiap bab/subbab dilengkapi materi pendamping **hanya bila relevan dengan konsep**:
1. **Learning Objectives** (di awal bab): Apa yang benar-benar bisa dipahami dan dilakukan pembaca setelah selesai.
2. **Prerequisite Concepts**: Konsep sebelumnya yang perlu dikuasai.
3. **Pertanyaan Pembuka**: Pertanyaan singkat yang memicu rasa ingin tahu sebelum penjelasan dimulai.
4. **Penjelasan Intuitif & Teknis Mendalam**: Membangun mental model dari *first principles*.
5. **Visualisasi / Simulasi Interaktif**: Menggambarkan mekanisme memori, CPU, pointer, stack, heap, atau representasi data.
6. **Code Walkthrough**: Bedah baris demi baris untuk kode yang krusial.
7. **Under the Hood**: Kaitan ke assembly, register, ABI, sistem operasi, atau hardware (dengan label eksplisit asumsi platform).
8. **Common Misconceptions & Mistakes**: Kesalahpahaman pemula dan jebakan undefined behavior.
9. **Hands-On Experiment (VS Code + WSL Ubuntu)**:
   - Tujuan eksperimen
   - Nama file (mis. `latihan_pointer.c`)
   - Instruksi langkah demi langkah
   - Starter code (bila perlu)
   - Perintah kompilasi (`gcc -Wall -Wextra -std=c17 -g ...`) & eksekusi
   - Expected output & ajakan memprediksi sebelum menjalankan
   - Penjelasan hasil + pertanyaan eksplorasi + tantangan modifikasi
   - Penggunaan tool bertahap: `gcc` → `gdb` → `valgrind` / `-fsanitize=address` → `objdump` / `readelf`
10. **Knowledge Check & Coding Exercise**: Pertanyaan konseptual dengan umpan balik diagnostik serta hint bertahap (jawaban/solusi tertutup default dan dibuka manual oleh pengguna).
11. **Review & Glossary**: Ringkasan konsep inti dan istilah baru.

## 3. Standar Bahasa Indonesia Teknis

- Gunakan kalimat aktif, lugas, dan tepat secara teknis.
- Istilah yang dipertahankan dalam bahasa Inggris saat merujuk konsep teknis standar: `pointer`, `memory address`, `dereference`, `address-of`, `stack`, `stack frame`, `heap`, `register`, `undefined behavior`, `implementation-defined behavior`, `unspecified behavior`, `endianness`, `little-endian`, `big-endian`, `null pointer`, `dangling pointer`, `memory leak`, `segmentation fault`, `buffer overflow`, `page table`, `virtual memory`, `MMU`, `TLB`.
- Ketika istilah pertama kali muncul, berikan definisi singkat yang akurat dalam bahasa Indonesia.
- Jangan menerjemahkan nama fungsi/keyword C (`printf`, `malloc`, `sizeof`, `struct`, `typedef`, `int`, `void`, `return`).
- Jangan gunakan emoji atau gaya bahasa promosi/berbunga-bunga.

## 4. Klasifikasi Perilaku Bahasa C (Wajib Eksplisit)

Setiap contoh atau diskusi tentang perilaku spesifik wajib ditandai secara jelas apakah ia:
- **Standar ISO C** (dijamin oleh standar C99/C11/C17/C23 di semua sistem yang patuh).
- **Implementation-Defined** (compiler/platform menentukan, mis. `sizeof(int)` atau tipe `char` bertanda/tak bertanda).
- **Unspecified** (standar mengizinkan beberapa pilihan tanpa wajib mendokumentasikan, mis. urutan evaluasi argumen fungsi).
- **Undefined Behavior (UB)** (tidak ada jaminan sama sekali — bisa tampak berjalan benar, salah, atau crash). Contoh kode UB wajib diberi peringatan visual `<BehaviorBadge type="ub" />`.
