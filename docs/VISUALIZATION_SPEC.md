# VISUALIZATION_SPEC.md — Spesifikasi Sistem Visualisasi Teknis

## 1. Prinsip Umum

1. Setiap simulator interaktif adalah representasi konseptual berbasis state machine deterministik, bukan hasil eksekusi proses OS nyata.
2. Setiap simulator wajib menampilkan panel **Asumsi Simulasi** (mis. `Arsitektur: x86-64 (64-bit) | Endianness: Little-Endian | OS/ABI: Linux System V | Alamat: Ilustratif`).
3. Kontrol wajib pada semua simulator bertahap:
   - **Previous Step** (`Mundur`)
   - **Next Step** (`Maju`)
   - **Play / Pause** (interval terukur, mis. 1400ms per langkah)
   - **Reset** (kembali ke langkah 0)
   - **Indikator Langkah** (`Langkah X dari Y`) + penjelasan tekstual di setiap langkah
   - **Highlight State Berubah**: Sel memori, register, panah pointer, atau baris kode yang berubah pada langkah aktif diberi sorotan visual konsisten (`--semantic-changed`) plus teks penanda agar tetap aksesibel tanpa mengandalkan warna saja.

## 2. Daftar Modul Visualisasi Wajib

### A. Data Representation (Bab 0, Bab 3, Bab 14, Bab 24, Bab 27, Bab 37)
1. **Bit & Byte Interactive Explorer (`BitByteExplorer`)**:
   - Toggle 8 bit (atau 16/32 bit) secara langsung.
   - Menampilkan bobot pangkat dua ($2^7 \dots 2^0$), nilai desimal unsigned, heksadesimal, dan karakter ASCII (jika printable).
2. **Signed & Two's Complement Visualizer (`TwosComplementVisualizer`)**:
   - Membandingkan interpretasi unsigned vs signed two's complement pada lebar 8-bit (`-128..127` vs `0..255`).
   - Memperlihatkan langkah invert bit + tambah 1 secara visual.
3. **Endianness Visualizer (`EndiannessVisualizer`)**:
   - Mengambil nilai 32-bit `0x12345678` (dapat diedit) dan menampilkan tata letak 4 byte berturut-turut di memori alamat rendah ke tinggi pada **Little-Endian (x86-64)** vs **Big-Endian**.

### B. Computer Architecture (Bab 0, Bab 39, Bab 40)
4. **CPU, Register & Fetch-Decode-Execute Cycle (`FetchDecodeExecuteSim`)**:
   - Memperlihatkan PC (`RIP`), IR, Register Umum (`RAX`, `RBX`), ALU, dan RAM dalam eksekusi instruksi penjumlahan sederhana.
5. **Source Code ke Executable Pipeline (`CompilationPipelineDiagram`)**:
   - Diagram interaktif bertahap: `main.c` -> Preprocessor (`#include`, `#define`) -> Compiler (Assembly) -> Assembler (Object file `.o`) -> Linker (ELF Executable) -> OS Loader (Process).
6. **Memory Hierarchy & Cache Diagram (`MemoryHierarchyVisualizer`)**:
   - Latensi & ukuran relatif: Register -> L1/L2/L3 Cache -> RAM -> SSD/Storage.

### C. Memory & Pointer Visualization (Bab 5, Bab 6, Bab 8, Bab 11, Bab 16, Bab 20, Bab 23)
7. **Core Pointer Stepper (`CodeMemoryStepper` / `PointerVisualizer`)**:
   - Kasus standar wajib untuk kode:
     ```c
     int x = 10;
     int *p = &x;
     *p = 25;
     ```
   - Langkah wajib:
     1. Deklarasi & inisialisasi `x = 10` (alokasi 4 byte untuk `x` di alamat ilustratif `0x7ffd0010`, representasi little-endian `0A 00 00 00`).
     2. Pembuatan pointer `p` (alokasi 8 byte pada 64-bit di `0x7ffd0018`, belum diinisialisasi / nilai tak tentu sebelum diisi).
     3. Evaluasi `&x` dan penyimpanan alamat `0x7ffd0010` ke dalam `p` (terlihat dalam byte little-endian + panah SVG dari `p` menuju `x`).
     4. Eksekusi `*p = 25`: dereference mengikuti alamat di `p`, menuju `x`, mengubah nilai `x` menjadi `25` (`19 00 00 00`).
8. **Pointer Arithmetic & Array Visualizer (`PointerArithmeticSim`)**:
   - Menampilkan `int a[4]` bersebelahan di memori dan bagaimana `p + 1` melompat `sizeof(int)` = 4 byte, bukan 1 byte.
9. **Pointer Hazards: NULL & Dangling Pointer (`PointerHazardSim`)**:
   - Memvisualisasikan `NULL` (`0x0`, tidak merujuk objek sah) dan dangling pointer setelah fungsi return / `free()`.
10. **Struct Layout, Alignment & Padding Visualizer (`StructLayoutVisualizer`)**:
    - Membandingkan `struct { char a; int b; char c; }` (12 byte karena padding) vs `struct { int b; char a; char c; }` (8 byte).

### D. Stack & Heap Visualization (Bab 4, Bab 12, Bab 13, Bab 34)
11. **Call Stack & Stack Frame Stepper (`StackFrameSim`)**:
    - Memperlihatkan pertumbuhan & penyusutan stack saat fungsi memanggil fungsi lain atau rekursi: argumen, return address, saved frame pointer, dan variabel lokal tiap frame.
12. **Heap Allocator Visualizer (`HeapAllocatorSim`)**:
    - Simulasi `malloc`, `calloc` (zero-initialized), `realloc`, `free`, memory leak (pointer hilang sebelum `free`), fragmentasi eksternal, use-after-free, dan double free.

### E. Virtual Memory & Process Space (Bab 0 lanjutan / Bab 5 & 12 Pendamping)
13. **Virtual Memory, Page Table & MMU Stepper (`VirtualMemoryMMUSim`)**:
    - Memetakan Virtual Address -> Page Number + Offset -> Lookup TLB / Page Table -> Physical Frame Number -> Physical Address, termasuk skenario Page Fault dan Memory Protection (Read/Write/Execute).
14. **Process Address Space Layout (`ProcessLayoutDiagram`)**:
    - Peta segmen memori proses Linux ELF: Text/Code, `.rodata`, `.data`, `.bss`, Heap (tumbuh ke atas), Memory Mapping, Stack (tumbuh ke bawah).
