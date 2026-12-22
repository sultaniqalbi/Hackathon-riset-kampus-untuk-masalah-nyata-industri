export interface FaqItem {
  id: string;
  category: "Umum" | "Peta & Wilayah" | "Pelaporan" | "Truk & TPA" | "AI Daur Ulang";
  question: string;
  answer: string;
  keywords?: string;
  featuredOnLanding?: boolean;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Umum",
    featuredOnLanding: true,
    question: "Apa fungsi utama GeoSirkul?",
    answer:
      "GeoSirkul memantau kapasitas TPS di Kota dan Kabupaten Bandung secara real-time, memetakan kelurahan ke TPS terdekat, mengatur antrean truk ke TPA Sarimukti, menampung laporan sampah berfoto dari pengguna terdaftar, serta memberi rekomendasi daur ulang lokal.",
    keywords: "fungsi geosirkul dashboard tujuan bandung",
  },
  {
    id: "faq-2",
    category: "Umum",
    featuredOnLanding: true,
    question: "Apa perbedaan hak akses Warga, Admin TPS, dan Pemerintah (DLH/KLHK)?",
    answer:
      "Warga dapat memantau peta/TPS, mengirim laporan sampah berfoto (maksimal 5/hari), dan memakai AI Daur Ulang. Admin TPS memverifikasi laporan masuk, mencatat setoran harian/CSV, dan memesan slot truk TPA. Pemerintah (DLH/KLHK) memantau statistik, SLA penanganan 2×24 jam, peringkat TPS, dan ekspor PDF/CSV.",
    keywords: "role akses warga admin tps pemerintah dlh klhk super admin",
  },
  {
    id: "faq-3",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara membaca status warna wilayah dan persen kapasitas TPS?",
    answer:
      "Klik satu titik TPS atau aktifkan tombol Lihat Semua Data untuk mewarnai poligon kelurahan: Hijau berarti Aman (<70%), Kuning berarti Waspada (70–89%), dan Merah berarti Kritis (≥90%), lengkap dengan persentase kapasitas terkini.",
    keywords: "warna merah kuning hijau persen kapasitas lihat semua data poligon",
  },
  {
    id: "faq-4",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja peta peringatan sampah liar dan sungai?",
    answer:
      "Laporan warga yang masuk muncul sebagai ikon peringatan di peta. Klik ikon tersebut untuk melihat foto bukti, keterangan lokasi, waktu lapor, serta status penanganannya (Menunggu, Diproses, atau Selesai).",
    keywords: "sampah liar sungai ikon peringatan pop up foto status",
  },
  {
    id: "faq-5",
    category: "Truk & TPA",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja tiket antrean truk ke TPA Sarimukti dan rute landai?",
    answer:
      "Jadwal bongkar TPA Sarimukti dibagi per slot 30 menit agar truk tidak menumpuk. Petugas memilih slot sebelum berangkat, lalu sistem menyiapkan rute paling landai yang bisa langsung dibuka di Google Maps.",
    keywords: "truk tpa sarimukti slot booking rute landai google maps",
  },
  {
    id: "faq-6",
    category: "Pelaporan",
    question: "Apakah warga perlu login untuk mengirim laporan titik sampah liar?",
    answer:
      "Tidak perlu login. Anda dapat langsung membuka menu Pelaporan, mengunggah foto bukti dari kamera/galeri, serta mengisi lokasi dan nomor WhatsApp aktif. Demi mencegah spam, pengiriman dibatasi maksimal 5 laporan per hari dan laporan ditindaklanjuti petugas maksimal 2×24 jam.",
    keywords: "lapor pelaporan warga tanpa login foto kamera whatsapp gps batas kuota",
  },
  {
    id: "faq-7",
    category: "AI Daur Ulang",
    question: "Bagaimana cara kerja AI Daur Ulang tanpa API eksternal?",
    answer:
      "Menu AI Daur Ulang dapat langsung dipakai tanpa login. Unggah foto sampah atau pilih kategorinya, lalu sistem memproses gambar secara lokal di perangkat Anda dan mencocokkannya dengan basis pengetahuan internal untuk merekomendasikan produk olahan bernilai ekonomi.",
    keywords: "ai daur ulang foto gambar kamera lokal tanpa api rekomendasi tanpa login",
  },
  {
    id: "faq-8",
    category: "Pelaporan",
    question: "Format CSV seperti apa yang didukung pada halaman Input Data Admin TPS?",
    answer:
      "Gunakan header: tpsCode,date,volumeKg,wasteType,notes (contoh: TU001,2026-12-20,450,Organik,Setoran pagi). Setiap baris divalidasi otomatis sebelum disimpan ke database.",
    keywords: "csv input data setoran bulk import format admin tps",
  },
  {
    id: "faq-9",
    category: "Pelaporan",
    question: "Apakah laporan kinerja TPS bisa diunduh dalam format PDF dan CSV?",
    answer:
      "Ya. Pemerintah (DLH/KLHK), Admin TPS, dan Super Admin dapat mengunduh peringkat serta rekap kinerja seluruh TPS dalam format PDF maupun CSV dari menu Laporan.",
    keywords: "ekspor pdf csv laporan peringkat kinerja dlh",
  },
  {
    id: "faq-10",
    category: "Umum",
    question: "Bagaimana aturan keamanan akun, lupa kata sandi OTP, dan daftar akun?",
    answer:
      "Semua akses masuk dan daftar akun dilindungi Google reCAPTCHA v2. Sandi baru minimal 8 karakter (kombinasi huruf, angka, dan simbol). Salah sandi 5 kali membekukan akun bertahap (5, 10, 15 menit, dst.), dan sesi keluar otomatis jika tidak aktif atau offline lebih dari 5 menit. Untuk lupa sandi, masukkan email, verifikasi OTP 6 digit dari inbox, lalu buat sandi baru.",
    keywords: "login lupa sandi otp email recaptcha captcha keamanan daftar register beku logout",
  },
];

export const LANDING_FAQ_FIVE = FAQ_ITEMS.filter((item) => item.featuredOnLanding).slice(0, 5);
