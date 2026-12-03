export interface GlossaryTerm {
  term: string;
  englishTerm?: string;
  category: "Memori" | "Arsitektur" | "Bahasa C" | "Kompilasi & OS" | "Standar & Perilaku";
  definition: string;
  introducedIn: string;
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: "Bit",
    englishTerm: "Binary Digit",
    category: "Arsitektur",
    definition: "Satuan informasi terkecil di komputer yang hanya memiliki dua keadaan: 0 atau 1.",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Byte",
    englishTerm: "Byte",
    category: "Arsitektur",
    definition: "Kelompok yang umumnya terdiri dari 8 bit. Satu byte dapat menyimpan nilai unsigned 0 hingga 255 dan merupakan unit pengalamatan memori terkecil pada arsitektur modern.",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Two's Complement",
    englishTerm: "Two's Complement",
    category: "Arsitektur",
    definition: "Metode standar representasi bilangan bulat bertanda (negatif dan positif) dalam biner sehingga operasi penjumlahan biner bekerja seragam tanpa sirkuit terpisah.",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Endianness",
    englishTerm: "Little-Endian / Big-Endian",
    category: "Memori",
    definition: "Urutan penempatan byte penyusun tipe data multi-byte di dalam memori. x86-64 memakai little-endian (byte paling tidak signifikan disimpan di alamat terendah).",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Register",
    englishTerm: "CPU Register",
    category: "Arsitektur",
    definition: "Lokasi penyimpanan berukuran kecil dan berkecepatan sangat tinggi yang terletak langsung di dalam inti CPU (mis. RAX, RSP, RIP pada x86-64).",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Memory Address",
    englishTerm: "Memory Address",
    category: "Memori",
    definition: "Bilangan bulat unik yang mengidentifikasi lokasi suatu byte di ruang alamat memori proses.",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Virtual Memory",
    englishTerm: "Virtual Memory & MMU",
    category: "Kompilasi & OS",
    definition: "Abstraksi sistem operasi dan perangkat keras MMU yang memberi setiap proses ruang alamat virtual terisolasi sebelum diterjemahkan ke alamat RAM fisik.",
    introducedIn: "00-dasar-komputer",
  },
  {
    term: "Pointer",
    englishTerm: "Pointer",
    category: "Bahasa C",
    definition: "Variabel yang nilainya adalah alamat memori dari objek atau fungsi lain.",
    introducedIn: "05-pointer",
  },
  {
    term: "Address-of Operator (&)",
    englishTerm: "Address-of Operator",
    category: "Bahasa C",
    definition: "Operator uner '&' yang menghasilkan alamat memori tempat sebuah objek berada.",
    introducedIn: "05-pointer",
  },
  {
    term: "Dereference Operator (*)",
    englishTerm: "Indirection / Dereference Operator",
    category: "Bahasa C",
    definition: "Operator uner '*' yang mengikuti alamat di dalam pointer untuk membaca atau mengubah nilai objek yang ditunjuk.",
    introducedIn: "05-pointer",
  },
  {
    term: "NULL Pointer",
    englishTerm: "Null Pointer",
    category: "Bahasa C",
    definition: "Nilai pointer khusus yang dijamin tidak menunjuk ke objek atau fungsi sah mana pun. Melakukan dereference terhadap NULL pointer merupakan undefined behavior.",
    introducedIn: "05-pointer",
  },
  {
    term: "Stack Frame",
    englishTerm: "Stack Frame / Activation Record",
    category: "Memori",
    definition: "Blok memori sementara di call stack untuk satu pemanggilan fungsi, yang dapat memuat parameter, return address, saved registers, dan variabel lokal.",
    introducedIn: "04-fungsi",
  },
  {
    term: "Heap",
    englishTerm: "Dynamic Heap Allocation",
    category: "Memori",
    definition: "Area memori proses untuk alokasi dinamis (malloc, calloc, realloc) yang masa hidupnya dikendalikan secara eksplisit oleh programmer hingga free dipanggil.",
    introducedIn: "12-alokasi-memori-manual",
  },
  {
    term: "Undefined Behavior (UB)",
    englishTerm: "Undefined Behavior",
    category: "Standar & Perilaku",
    definition: "Kondisi ketika kode C melanggar aturan standar bahasa sehingga standar tidak memberi jaminan apa pun; compiler bebas mengasumsikan UB tidak pernah terjadi.",
    introducedIn: "03-variabel-dan-pernyataan",
  },
  {
    term: "Implementation-Defined Behavior",
    englishTerm: "Implementation-Defined Behavior",
    category: "Standar & Perilaku",
    definition: "Perilaku yang bergantung pada compiler/platform tertentu (seperti ukuran int atau endianness) dan wajib didokumentasikan oleh implementasi tersebut.",
    introducedIn: "03-variabel-dan-pernyataan",
  },
];
