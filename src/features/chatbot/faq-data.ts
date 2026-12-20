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
      "GeoSirkul memantau kapasitas seluruh TPS di Kota dan Kabupaten Bandung secara real-time, memetakan relasi kelurahan ke TPS terdekat, mengatur tiket antrean truk menuju TPA Sarimukti, menerima laporan sampah liar warga tanpa login, dan memberi rekomendasi daur ulang lokal.",
    keywords: "fungsi geosirkul dashboard tujuan bandung",
  },
  {
    id: "faq-2",
    category: "Umum",
    featuredOnLanding: true,
    question: "Apa perbedaan hak akses Warga, Admin TPS, dan Pemerintah (DLH/KLHK)?",
    answer:
      "Warga dapat melihat peta/status TPS, mengirim laporan titik sampah liar berfoto, serta memakai AI Daur Ulang. Admin TPS memverifikasi laporan masuk di wilayahnya, mencatat setoran harian/CSV, dan memesan slot truk TPA. Pemerintah (Pemantau DLH/KLHK) memantau statistik agregat, SLA penanganan, peringkat kinerja, dan ekspor PDF/CSV.",
    keywords: "role akses warga admin tps pemerintah dlh klhk super admin",
  },
  {
    id: "faq-3",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara membaca status warna wilayah dan persen kapasitas TPS?",
    answer:
      "Setiap poligon kelurahan terhubung ke TPS terdekat yang menaunginya. Saat pertama dibuka, poligon belum berwarna. Klik titik TPS tertentu atau aktifkan tombol Lihat Semua Data untuk menyalakan warna status: Hijau (Aman <70%), Kuning (Waspada 70–89%), dan Merah (Kritis >=90%) lengkap dengan persentase kapasitas.",
    keywords: "warna merah kuning hijau persen kapasitas lihat semua data poligon",
  },
  {
    id: "faq-4",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja peta peringatan sampah liar dan sungai?",
    answer:
      "Titik sungai atau lokasi rawan yang dilaporkan warga muncul dengan ikon peringatan di peta. Klik ikon tersebut untuk membuka pop-up infografis berisi foto bukti, deskripsi masalah, waktu pelaporan, dan status verifikasi petugas.",
    keywords: "sampah liar sungai ikon peringatan pop up foto status",
  },
  {
    id: "faq-5",
    category: "Truk & TPA",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja tiket antrean truk ke TPA Sarimukti dan rute landai?",
    answer:
      "Kapasitas bongkar TPA Sarimukti dibagi dalam slot waktu 30 menit. Admin TPS memesan slot sebelum armada berangkat. Sistem memprioritaskan rute jalan paling landai berdasarkan kontur elevasi dan tombol Google Maps mengirim koordinat asal serta tujuan akurat sesuai rute di layar.",
    keywords: "truk tpa sarimukti slot booking rute landai google maps",
  },
  {
    id: "faq-6",
    category: "Pelaporan",
    question: "Apakah warga perlu login untuk mengirim laporan titik sampah liar?",
    answer:
      "Tidak. Warga bisa langsung membuka menu Pelaporan dari navbar, mengunggah atau mengambil foto dari kamera HP, mengisi lokasi (GPS otomatis atau alamat), nama lengkap, dan nomor WhatsApp aktif agar petugas bisa menindaklanjuti.",
    keywords: "lapor pelaporan warga tanpa login foto kamera whatsapp gps",
  },
  {
    id: "faq-7",
    category: "AI Daur Ulang",
    question: "Bagaimana cara kerja AI Daur Ulang tanpa API eksternal?",
    answer:
      "Anda dapat mengunggah foto/mengambil gambar sampah atau memilih jenis sampah secara langsung. Sistem menganalisis karakteristik warna/kategori secara lokal di browser dan basis pengetahuan internal untuk menghasilkan rekomendasi produk olahan bernilai ekonomi.",
    keywords: "ai daur ulang foto gambar kamera lokal tanpa api rekomendasi",
  },
  {
    id: "faq-8",
    category: "Pelaporan",
    question: "Format CSV seperti apa yang didukung pada halaman Input Data Admin TPS?",
    answer:
      "Gunakan kolom header: tpsCode,date,volumeKg,wasteType,notes (contoh: TU001,2026-12-20,450,Organik,Setoran pagi). Sistem memvalidasi setiap baris sebelum menyimpan batch ke database.",
    keywords: "csv input data setoran bulk import format admin tps",
  },
  {
    id: "faq-9",
    category: "Pelaporan",
    question: "Apakah laporan kinerja TPS bisa diunduh dalam format PDF dan CSV?",
    answer:
      "Ya. Pemerintah (Pemantau DLH/KLHK), Admin TPS, dan Super Admin dapat membuka menu Laporan/Rekap untuk melihat peringkat kinerja seluruh TPS serta mengunduhnya sebagai CSV atau PDF.",
    keywords: "ekspor pdf csv laporan peringkat kinerja dlh",
  },
  {
    id: "faq-10",
    category: "Umum",
    question: "Bagaimana cara kerja verifikasi lupa kata sandi OTP dan keamanan login?",
    answer:
      "Login dilindungi verifikasi Google reCAPTCHA v2 manual. Untuk lupa kata sandi, masukkan email terdaftar, validasi kode OTP 6 digit pada tahap kedua, lalu masukkan kata sandi baru dua kali untuk konfirmasi.",
    keywords: "login lupa sandi otp email recaptcha captcha keamanan",
  },
];

export const LANDING_FAQ_FIVE = FAQ_ITEMS.filter((item) => item.featuredOnLanding).slice(0, 5);
