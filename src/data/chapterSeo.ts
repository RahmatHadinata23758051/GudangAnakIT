export interface RelatedChapterLink {
  slug: string;
  anchorText: string;
}

export interface ChapterSeoSpec {
  seoTitle: string;
  seoDescription: string;
  related: RelatedChapterLink[];
}

export const CHAPTER_SEO: Record<string, ChapterSeoSpec> = {
  ch00: {
    seoTitle: "Dasar Arsitektur Komputer, Memori, dan Virtual Memory",
    seoDescription:
      "Pelajari cara kerja bit, byte, biner, heksadesimal, CPU, register, RAM, little-endian, virtual memory MMU, dan persiapan WSL GCC sebelum menulis kode C.",
    related: [
      { slug: "05-pointer", anchorText: "Hubungan alamat memori dengan pointer di bahasa C" },
      { slug: "04-fungsi", anchorText: "Cara kerja stack frame dan pemanggilan fungsi di CPU" },
      { slug: "12-alokasi-memori-manual", anchorText: "Alokasi memori heap dengan malloc dan free" },
    ],
  },
  ch01: {
    seoTitle: "Kata Pengantar Belajar Bahasa C dari Nol",
    seoDescription:
      "Mengenal tujuan belajar bahasa C dari nol, peta kurikulum Memahami Bahasa C, standar ISO C99–C23, serta pendekatan belajar berbasis arsitektur memori.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Fondasi arsitektur komputer, biner, dan virtual memory" },
      { slug: "02-halo-dunia", anchorText: "Menulis dan mengompilasi program C pertama dengan GCC" },
    ],
  },
  ch02: {
    seoTitle: "Membuat Program C Pertama (Hello World) dengan GCC",
    seoDescription:
      "Tutorial bahasa C pemula: struktur fungsi main(), header stdio.h, proses kompilasi gcc, preprocessor, linker, dan menjalankan binary pertama di terminal.",
    related: [
      { slug: "03-variabel-dan-pernyataan", anchorText: "Variabel, tipe data dasar, dan ekspresi di bahasa C" },
      { slug: "00-dasar-komputer", anchorText: "Memahami alur kompilasi ke kode mesin dan RAM" },
    ],
  },
  ch03: {
    seoTitle: "Variabel, Tipe Data, Operator, dan Alur Kontrol C",
    seoDescription:
      "Pelajari deklarasi variabel int, float, char, operator aritmetika dan logika, percabangan if-else, switch, serta perulangan for dan while dalam bahasa C.",
    related: [
      { slug: "04-fungsi", anchorText: "Memecah program dengan fungsi dan pass-by-value di C" },
      { slug: "14-tipe-data-lanjutan", anchorText: "Ukuran memori dan batas tipe integer lanjutan" },
    ],
  },
  ch04: {
    seoTitle: "Fungsi dan Stack Frame dalam Bahasa C",
    seoDescription:
      "Pahami cara kerja fungsi bahasa C di memori: function prototype, parameter pass-by-value, stack frame, register return, dan simulasi stack pemanggilan.",
    related: [
      { slug: "05-pointer", anchorText: "Mengubah variabel di luar scope fungsi menggunakan pointer" },
      { slug: "13-scope", anchorText: "Scope variabel lokal, blok, dan file di bahasa C" },
      { slug: "00-dasar-komputer", anchorText: "Tata letak stack pada virtual memory proses" },
    ],
  },
  ch05: {
    seoTitle: "Memahami Pointer dalam Bahasa C",
    seoDescription:
      "Panduan lengkap pointer bahasa C: alamat memori, operator & dan *, tipe pointer, dereferencing, pass-by-pointer, serta bahaya NULL dan dangling pointer.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Cara memori menyimpan byte dan alamat heksadesimal" },
      { slug: "11-pointer-aritmetika", anchorText: "Aritmetika pointer dan pergeseran alamat memori" },
      { slug: "06-array", anchorText: "Hubungan erat antara array dan pointer di bahasa C" },
    ],
  },
  ch06: {
    seoTitle: "Array dan Tata Letak Memori Kontigu dalam Bahasa C",
    seoDescription:
      "Pelajari cara deklarasi array, akses indeks, out-of-bounds undefined behavior, array decay menjadi pointer, dan pengiriman array ke fungsi dalam bahasa C.",
    related: [
      { slug: "11-pointer-aritmetika", anchorText: "Aritmetika pointer untuk menelusuri elemen array" },
      { slug: "07-string", anchorText: "String bahasa C sebagai array karakter null-terminated" },
      { slug: "33-array-bagian-ii", anchorText: "Array multidimensi dan pointer ke array di C" },
    ],
  },
  ch07: {
    seoTitle: "String dan Null Terminator dalam Bahasa C",
    seoDescription:
      "Pahami cara C merepresentasikan string dengan array char dan '\\0', perbedaan string literal read-only di .rodata vs array, serta fungsi strlen dan strcpy.",
    related: [
      { slug: "06-array", anchorText: "Dasar array kontigu dan array decay ke pointer" },
      { slug: "21-karakter-dan-string-ii", anchorText: "Escape sequence dan manipulasi string lanjutan" },
    ],
  },
  ch08: {
    seoTitle: "Struct, Padding Memori, dan Operator Panah (->) di C",
    seoDescription:
      "Pelajari cara mengelompokkan data dengan struct, akses field dengan titik (.) dan panah (->), alignment padding di memori, serta penyalinan struct di C.",
    related: [
      { slug: "10-typedef", anchorText: "Membuat alias tipe struct yang bersih dengan typedef" },
      { slug: "20-struct-lanjutan", anchorText: "Nested struct, bit-field, dan union dalam C" },
    ],
  },
  ch09: {
    seoTitle: "File I/O Bahasa C: fopen, fread, fwrite, dan fprintf",
    seoDescription:
      "Tutorial operasi berkas bahasa C: membaca dan menulis file teks serta biner dengan FILE*, fopen(), fclose(), fscanf(), fread(), fwrite(), dan endianness.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Pengaruh endianness pada file biner lintas mesin" },
      { slug: "18-lingkungan-eksternal", anchorText: "Argumen command-line argc/argv dan exit status" },
    ],
  },
  ch10: {
    seoTitle: "Menggunakan typedef untuk Alias Tipe Data Bahasa C",
    seoDescription:
      "Pahami kapan dan bagaimana memakai typedef pada struct, pointer, dan array agar kode bahasa C lebih jelas dibaca tanpa menyembunyikan semantik memori.",
    related: [
      { slug: "08-struct", anchorText: "Dasar definisi dan tata letak struct di memori" },
      { slug: "22-enum", anchorText: "Mendefinisikan konstanta bernama menggunakan enum" },
    ],
  },
  ch11: {
    seoTitle: "Pointer II: Aritmetika Pointer dan void* di Bahasa C",
    seoDescription:
      "Pelajari aritmetika pointer (p + 1 berdasarkan sizeof), pengurangan pointer, perbedaan array vs pointer, serta penggunaan pointer generik void* pada qsort.",
    related: [
      { slug: "05-pointer", anchorText: "Konsep dasar alamat memori dan dereference pointer" },
      { slug: "06-array", anchorText: "Cara array meluruh menjadi pointer ke elemen awal" },
      { slug: "12-alokasi-memori-manual", anchorText: "Mengelola blok memori dinamis hasil malloc" },
    ],
  },
  ch12: {
    seoTitle: "Alokasi Memori Dinamis (Heap) dengan malloc dan free",
    seoDescription:
      "Pahami perbedaan stack dan heap, penggunaan malloc(), calloc(), realloc(), dan free(), serta cara mencegah memory leak, dangling pointer, dan use-after-free.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Peta memori proses: posisi Stack, Heap, dan MMU" },
      { slug: "04-fungsi", anchorText: "Perbedaan automatic storage stack frame vs heap" },
      { slug: "20-struct-lanjutan", anchorText: "Alokasi struct dinamis dan linked data di heap" },
    ],
  },
  ch13: {
    seoTitle: "Scope dan Lifetime Variabel dalam Bahasa C",
    seoDescription:
      "Pelajari perbedaan block scope, file scope, variabel global vs lokal, serta bahaya shadowing dan variabel stack yang sudah keluar dari cakupan.",
    related: [
      { slug: "04-fungsi", anchorText: "Masa hidup variabel lokal di dalam stack frame" },
      { slug: "16-qualifiers-dan-specifiers", anchorText: "Storage class static, extern, const, dan volatile" },
    ],
  },
  ch14: {
    seoTitle: "Tipe Data Lanjutan C: signed, unsigned, char, dan IEEE-754",
    seoDescription:
      "Mengupas tipe integer signed vs unsigned, short, long, two's complement, integer overflow, presisi floating-point IEEE-754, serta limits.h dan float.h.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Representasi biner two's complement untuk bilangan negatif" },
      { slug: "15-konversi-tipe", anchorText: "Aturan integer promotion dan casting tipe di C" },
      { slug: "37-fixed-width-integers", anchorText: "Tipe integer lebar tetap uint32_t di stdint.h" },
    ],
  },
  ch15: {
    seoTitle: "Konversi Tipe, Integer Promotion, dan Casting di C",
    seoDescription:
      "Pahami konversi tipe implisit, usual arithmetic conversions, explicit cast, konversi pointer aman, serta kesalahan umum saat konversi string ke angka.",
    related: [
      { slug: "14-tipe-data-lanjutan", anchorText: "Rentang nilai tipe signed, unsigned, dan floating-point" },
      { slug: "32-compound-literals-dan-generic", anchorText: "Pemilihan tipe statis dengan _Generic di C11" },
    ],
  },
  ch16: {
    seoTitle: "Type Qualifiers dan Storage-Class Specifiers Bahasa C",
    seoDescription:
      "Pelajari penggunaan const, volatile, restrict, static, extern, auto, dan register beserta dampaknya pada optimasi compiler dan keterbacaan memori.",
    related: [
      { slug: "13-scope", anchorText: "Cakupan variabel lokal dan file scope di bahasa C" },
      { slug: "17-proyek-multifile", anchorText: "Berbagi deklarasi lintas berkas dengan extern" },
    ],
  },
  ch17: {
    seoTitle: "Proyek Multi-Berkas, Header File, dan Linking di C",
    seoDescription:
      "Cara memecah kode C ke beberapa file .c dan .h, header include guards, object file, static linking, serta mengelola kompilasi multi-berkas dengan GCC.",
    related: [
      { slug: "19-c-preprocessor", anchorText: "Cara kerja #include dan makro C Preprocessor" },
      { slug: "35-incomplete-types", anchorText: "Menyembunyikan implementasi struct dengan opaque pointer" },
    ],
  },
  ch18: {
    seoTitle: "Argumen Command-Line (argc, argv) dan Environment di C",
    seoDescription:
      "Pelajari cara menerima parameter terminal melalui argc dan argv, membaca environment variables dengan getenv(), dan mengembalikan exit status ke OS.",
    related: [
      { slug: "28-keluar-dari-program", anchorText: "Cara keluar dari program dengan exit(), atexit(), dan abort()" },
      { slug: "09-file-io", anchorText: "Mengolah berkas input/output dari argumen CLI" },
    ],
  },
  ch19: {
    seoTitle: "C Preprocessor: #define, Macro, dan Kompilasi Kondisional",
    seoDescription:
      "Mengenal fase preprocessor C sebelum kompilasi: #include, object-like dan function-like macro, jebakan evaluasi ganda, serta #ifdef dan pragma.",
    related: [
      { slug: "17-proyek-multifile", anchorText: "Include guard pada file header proyek C multi-berkas" },
      { slug: "32-compound-literals-dan-generic", anchorText: "Macro tipe-aman modern dengan _Generic" },
    ],
  },
  ch20: {
    seoTitle: "Struct Lanjutan, Padding Alignment, Union, dan Bit-Field",
    seoDescription:
      "Pendalaman tata letak struct di memori: padding dan alignment, flexible array members, bit-field, serta union dan tagged union untuk efisiensi memori.",
    related: [
      { slug: "08-struct", anchorText: "Konsep dasar struct dan operator panah di C" },
      { slug: "41-specifiers-dan-alignment", anchorText: "Operator alignof dan specifier alignas pada C11/C23" },
    ],
  },
  ch21: {
    seoTitle: "Karakter, Escape Sequence, dan Animasi Terminal di C",
    seoDescription:
      "Pelajari escape sequence (\\n, \\t, \\r, hex/octal), manipulasi tampilan baris tunggal di terminal, dan detail penanganan karakter ASCII di bahasa C.",
    related: [
      { slug: "07-string", anchorText: "Dasar string bahasa C dan null terminator" },
      { slug: "27-unicode-dan-wide-character", anchorText: "Mengelola UTF-8 dan wide character di luar ASCII" },
    ],
  },
  ch22: {
    seoTitle: "Tipe Enumerasi (enum) dalam Bahasa C",
    seoDescription:
      "Cara menggunakan enum untuk konstanta berurutan yang bersih di C, nilai integer di baliknya, perbedaan scope enum, dan integrasinya dengan switch.",
    related: [
      { slug: "10-typedef", anchorText: "Menyederhanakan penulisan tipe dengan typedef" },
      { slug: "03-variabel-dan-pernyataan", anchorText: "Pernyataan switch dan kontrol alur di C" },
    ],
  },
  ch23: {
    seoTitle: "Pointer III: Pointer ke Pointer, Function Pointer, dan Pointer Membaca",
    seoDescription:
      "Kuasai double pointer (int **), pointer aritmetika lanjut, function pointer untuk callback, memcpy, serta aturan strict aliasing dalam bahasa C.",
    related: [
      { slug: "11-pointer-aritmetika", anchorText: "Aritmetika pointer dan konversi void*" },
      { slug: "05-pointer", anchorText: "Dasar pointer dan alamat memori di C" },
    ],
  },
  ch24: {
    seoTitle: "Operasi Bitwise Bahasa C: AND, OR, XOR, NOT, dan Bit Shift",
    seoDescription:
      "Pelajari manipulasi level bit dengan operator &, |, ^, ~, <<, dan >> untuk bitmask, flag register, dan optimasi representasi biner di bahasa C.",
    related: [
      { slug: "00-dasar-komputer", anchorText: "Representasi bit, byte, dan heksadesimal di memori" },
      { slug: "37-fixed-width-integers", anchorText: "Penggunaan uint8_t/uint32_t untuk operasi bitwise portabel" },
    ],
  },
  ch25: {
    seoTitle: "Fungsi Variadic di C: stdarg.h, va_list, va_start, dan va_arg",
    seoDescription:
      "Cara kerja fungsi dengan jumlah argumen dinamis seperti printf(), menggunakan makro va_list, va_start, va_arg, dan va_end secara aman di bahasa C.",
    related: [
      { slug: "04-fungsi", anchorText: "Mekanisme stack frame dan parameter fungsi C" },
      { slug: "23-pointer-ke-pointer", anchorText: "Passing pointer dan konvensi argumen tingkat lanjut" },
    ],
  },
  ch26: {
    seoTitle: "Locale dan Internasionalisasi Bahasa C (locale.h)",
    seoDescription:
      "Pahami pengaturan format angka, mata uang, tanggal, dan karakter lokal di bahasa C melalui setlocale(), struct lconv, dan LC_ALL.",
    related: [
      { slug: "27-unicode-dan-wide-character", anchorText: "Multibyte UTF-8 dan wide character di bahasa C" },
      { slug: "38-tanggal-dan-waktu", anchorText: "Pemformatan tanggal dan waktu sesuai locale dengan strftime" },
    ],
  },
  ch27: {
    seoTitle: "Unicode, UTF-8, Multibyte, dan Wide Character dalam Bahasa C",
    seoDescription:
      "Pelajari cara bahasa C menangani Unicode, encoding UTF-8, perbedaan multibyte vs wide character (wchar_t, char16_t, char32_t), serta konversi aman.",
    related: [
      { slug: "21-karakter-dan-string-ii", anchorText: "Escape sequence dan string ASCII di C" },
      { slug: "26-locale-internasionalisasi", anchorText: "Peran locale dalam pengkodean karakter multibyte" },
    ],
  },
  ch28: {
    seoTitle: "Mengakhiri Program C: exit(), atexit(), _Exit(), dan abort()",
    seoDescription:
      "Bandingkan return dari main(), exit(), quick_exit(), _Exit(), serta pendaftaran cleanup handler dengan atexit() untuk proses keluar yang bersih.",
    related: [
      { slug: "18-lingkungan-eksternal", anchorText: "Mengirim kode status keluar ke shell dan OS" },
      { slug: "29-penanganan-sinyal", anchorText: "Menangani sinyal penghentian proses dari sistem operasi" },
    ],
  },
  ch29: {
    seoTitle: "Signal Handling Bahasa C dengan signal.h dan sig_atomic_t",
    seoDescription:
      "Pelajari cara program C merespons sinyal OS seperti SIGINT dan SIGSEGV melalui signal(), raise(), aturan async-signal-safe, dan sig_atomic_t.",
    related: [
      { slug: "28-keluar-dari-program", anchorText: "Penghentian normal vs abort pada program C" },
      { slug: "40-atomics", anchorText: "Operasi atomik bebas race condition di C11" },
    ],
  },
  ch30: {
    seoTitle: "Variable-Length Arrays (VLA) dan Risikonya di Bahasa C",
    seoDescription:
      "Mengenal Variable-Length Arrays (VLA) sejak C99, perbedaan alokasi di stack vs heap, operator sizeof saat runtime, serta risiko stack overflow.",
    related: [
      { slug: "06-array", anchorText: "Array berukuran tetap dan batas stack di C" },
      { slug: "12-alokasi-memori-manual", anchorText: "Mengganti VLA besar dengan alokasi heap malloc()" },
    ],
  },
  ch31: {
    seoTitle: "Pernyataan goto dalam Bahasa C: Kapan Terlarang dan Kapan Berguna",
    seoDescription:
      "Memahami cara kerja goto di C, bahaya spaghetti code, serta pola sah yang masih dipakai di kernel Linux dan sistem C untuk cleanup error terpusat.",
    related: [
      { slug: "03-variabel-dan-pernyataan", anchorText: "Struktur kontrol percabangan dan perulangan C" },
      { slug: "34-setjmp-longjmp", anchorText: "Lompatan non-lokal antar fungsi dengan setjmp dan longjmp" },
    ],
  },
  ch32: {
    seoTitle: "Compound Literals, Designated Initializers, dan _Generic di C",
    seoDescription:
      "Pelajari fitur C99–C11 untuk membuat objek anonim lewat compound literals, inisialisasi field spesifik, dan generic selection dengan _Generic.",
    related: [
      { slug: "19-c-preprocessor", anchorText: "Menggabungkan makro C Preprocessor dengan _Generic" },
      { slug: "20-struct-lanjutan", anchorText: "Inisialisasi struct dan union kompleks secara bersih" },
    ],
  },
  ch33: {
    seoTitle: "Array Bagian II: Array Multidimensi dan Pointer ke Array di C",
    seoDescription:
      "Pendalaman array 2D dan multidimensi di memori baris-demi-baris (row-major), decay menjadi pointer ke array, dan cara passing yang benar ke fungsi.",
    related: [
      { slug: "06-array", anchorText: "Konsep dasar array 1D dan array decay di C" },
      { slug: "23-pointer-ke-pointer", anchorText: "Perbedaan int ** dan pointer ke array int (*)[N]" },
    ],
  },
  ch34: {
    seoTitle: "Long Jumps dengan setjmp() dan longjmp() di Bahasa C",
    seoDescription:
      "Pahami mekanisme lompatan alur eksekusi lintas stack frame dengan setjmp.h, penyimpanan konteks register, serta keharusan memakai qualifier volatile.",
    related: [
      { slug: "16-qualifiers-dan-specifiers", anchorText: "Mengapa variabel lokal perlu volatile sebelum setjmp()" },
      { slug: "31-goto", anchorText: "Perbedaan goto lokal vs lompatan non-lokal longjmp()" },
    ],
  },
  ch35: {
    seoTitle: "Incomplete Types dan Opaque Pointer dalam Bahasa C",
    seoDescription:
      "Pelajari cara kerja tipe tak lengkap seperti struct forward declaration dan array berukuran tak tentu untuk enkapsulasi API modul dan ADT di C.",
    related: [
      { slug: "17-proyek-multifile", anchorText: "Menyembunyikan struktur internal di file header .h" },
      { slug: "20-struct-lanjutan", anchorText: "Definisi lengkap struct dan flexible array members" },
    ],
  },
  ch36: {
    seoTitle: "Bilangan Kompleks (_Complex dan complex.h) dalam Bahasa C",
    seoDescription:
      "Panduan penggunaan tipe _Complex, konstanta I, serta fungsi kompleks cexp, csqrt, creal, dan cimag dari pustaka standar complex.h di C99 ke atas.",
    related: [
      { slug: "14-tipe-data-lanjutan", anchorText: "Dasar tipe floating-point float, double, dan long double" },
    ],
  },
  ch37: {
    seoTitle: "Fixed-Width Integers (stdint.h & inttypes.h) di Bahasa C",
    seoDescription:
      "Mengapa ukuran int berbeda antar platform dan cara menulis kode C portabel dengan int32_t, uint64_t, size_t, uintptr_t, dan makro format PRIu64.",
    related: [
      { slug: "14-tipe-data-lanjutan", anchorText: "Keterbatasan ukuran integer standar C lintas arsitektur" },
      { slug: "24-operasi-bitwise", anchorText: "Operasi bitwise presisi dengan integer lebar tetap" },
    ],
  },
  ch38: {
    seoTitle: "Tanggal dan Waktu (time.h): time_t, struct tm, dan timespec",
    seoDescription:
      "Pelajari pengolahan waktu di C menggunakan time(), localtime(), gmtime(), mktime(), strftime(), clock(), dan resolusi nanodetik lewat timespec_get().",
    related: [
      { slug: "08-struct", anchorText: "Membaca field dalam struct tm dan struct timespec" },
      { slug: "26-locale-internasionalisasi", anchorText: "Format nama hari dan bulan sesuai pengaturan locale" },
    ],
  },
  ch39: {
    seoTitle: "Multithreading Bahasa C (threads.h): Mutex dan Condition Variable",
    seoDescription:
      "Panduan pemrograman konkuren C11 dengan threads.h: membuat thread (thrd_create), sinkronisasi mutex (mtx_lock), condition variable, dan thread-local storage.",
    related: [
      { slug: "40-atomics", anchorText: "Operasi atomik bebas mutex untuk variabel bersama" },
      { slug: "12-alokasi-memori-manual", anchorText: "Berbagi memori heap secara aman antar thread" },
    ],
  },
  ch40: {
    seoTitle: "Atomics (stdatomic.h) dan Memory Order dalam Bahasa C",
    seoDescription:
      "Pahami cara mencegah data race tanpa lock di level CPU dengan _Atomic, atomic_load, atomic_fetch_add, memory_order, dan lock-free programming.",
    related: [
      { slug: "39-multithreading", anchorText: "Dasar pembuatan thread dan mutex dengan threads.h" },
      { slug: "29-penanganan-sinyal", anchorText: "Keamanan sinkronisasi pada signal handler" },
    ],
  },
  ch41: {
    seoTitle: "Function Specifiers (inline, _Noreturn) dan Memory Alignment di C",
    seoDescription:
      "Bab penutup: mengoptimasi fungsi dengan inline, menandai fungsi tidak kembali (_Noreturn), serta mengatur alignment memori dengan alignas dan alignof.",
    related: [
      { slug: "20-struct-lanjutan", anchorText: "Hubungan padding struct dengan kebutuhan alignment CPU" },
      { slug: "39-multithreading", anchorText: "Pengaruh cache line alignment pada performa multithreading" },
    ],
  },
};
