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
      "GeoSirkul memantau kapasitas TPS di Kota dan Kabupaten Bandung berbasis Open Data DLH & input operasional petugas TPS, memetakan cakupan kelurahan ke TPS terdekat, mengatur antrean truk ke TPA Sarimukti, menampung laporan sampah berfoto dari warga terdaftar (otomatis ke TPS terdekat 5–20 km), serta memberi rekomendasi daur ulang.",
    keywords: "fungsi geosirkul dashboard tujuan bandung",
  },
  {
    id: "faq-2",
    category: "Umum",
    featuredOnLanding: true,
    question: "Apa perbedaan hak akses Warga, Admin TPS, dan Pemerintah (DLH/KLHK)?",
    answer:
      "Warga (wajib login untuk lapor & AI) melihat TPS terdekat ≤ 8 km, mengirim laporan sampah liar berfoto (maksimal 5/hari), dan memakai AI Daur Ulang. Admin TPS hanya melihat & mengelola TPS miliknya, mencatat setoran harian lewat foto ber-GPS, menindaklanjuti laporan terdekat beserta foto bukti, dan memesan slot truk TPA. Pemerintah (DLH/KLHK) memantau seluruh statistik, SLA 2×24 jam, peringkat TPS, dan ekspor PDF.",
    keywords: "role akses warga admin tps pemerintah dlh klhk super admin login",
  },
  {
    id: "faq-3",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara membaca status warna wilayah dan persen kapasitas TPS?",
    answer:
      "Klik satu titik TPS atau aktifkan tombol Lihat Semua Data untuk mewarnai poligon kelurahan: Hijau berarti Aman (<70%), Kuning berarti Waspada (70–89%), dan Merah berarti Kritis (≥90%), lengkap dengan persentase kapasitas dan cakupan resmi DLH / estimasi terdekat.",
    keywords: "warna merah kuning hijau persen kapasitas lihat semua data poligon",
  },
  {
    id: "faq-4",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja peta peringatan sampah liar dan sungai?",
    answer:
      "Laporan warga yang masuk otomatis diteruskan ke TPS terdekat (radius 5 km, naik 10–20 km jika belum ada) dan muncul sebagai pin peringatan di peta. Klik pin atau kartu untuk melihat foto laporan, status (Menunggu, Diproses, Selesai), serta foto bukti tindak lanjut petugas.",
    keywords: "sampah liar sungai ikon peringatan pop up foto status bukti tindak lanjut",
  },
  {
    id: "faq-5",
    category: "Truk & TPA",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja tiket antrean truk ke TPA Sarimukti dan rute landai?",
    answer:
      "Jadwal bongkar TPA Sarimukti dibagi per slot 30 menit agar truk tidak menumpuk. Petugas memilih slot sebelum berangkat, memindai QR statis lokasi, lalu sistem menyiapkan rute paling landai yang bisa langsung dibuka di Google Maps.",
    keywords: "truk tpa sarimukti slot booking rute landai google maps qr",
  },
  {
    id: "faq-6",
    category: "Pelaporan",
    question: "Apakah warga perlu login untuk mengirim laporan titik sampah liar?",
    answer:
      "Ya, wajib login dengan akun Warga terlebih dahulu untuk mengirim laporan sampah liar. Setelah masuk, buka menu Lapor Sampah, unggah foto bukti dari kamera/galeri, kunci titik GPS, dan isi nomor WhatsApp aktif. Pengiriman dibatasi maksimal 5 laporan/hari, otomatis diteruskan ke TPS terdekat, dan ditindaklanjuti maksimal 2×24 jam beserta foto bukti.",
    keywords: "lapor pelaporan warga wajib login foto kamera whatsapp gps batas kuota bukti",
  },
  {
    id: "faq-7",
    category: "AI Daur Ulang",
    question: "Bagaimana cara kerja AI Daur Ulang dan apakah perlu login?",
    answer:
      "Menu AI Daur Ulang (/rekomendasi-ai) memerlukan login akun Warga terlebih dahulu. Unggah atau potret foto sampah untuk dianalisis oleh Vision AI (dengan cadangan analisis pola visual di perangkat bila server AI sedang limit/offline), lalu sistem mencocokkan kategorinya dengan basis pengetahuan daur ulang dan nilai ekonomi.",
    keywords: "ai daur ulang foto gambar kamera vision api rekomendasi wajib login",
  },
  {
    id: "faq-8",
    category: "Pelaporan",
    question: "Bagaimana cara Admin TPS mencatat setoran sampah harian?",
    answer:
      "Admin TPS mencatat setoran harian langsung melalui menu Input Data dengan mengunggah foto bukti dari kamera atau galeri (bukan import CSV). Sistem otomatis menyematkan stempel koordinat GPS, tanggal, dan jam pada bukti foto serta menyimpannya di riwayat setoran TPS terkait.",
    keywords: "input data setoran foto kamera galeri koordinat gps riwayat admin tps",
  },
  {
    id: "faq-9",
    category: "Pelaporan",
    question: "Apakah laporan kinerja TPS bisa diunduh dalam format PDF?",
    answer:
      "Ya. Pemerintah (DLH/KLHK), Admin TPS, dan Super Admin dapat mengunduh ringkasan dan peringkat kinerja TPS dalam format PDF resmi (seluruh ekspor data di GeoSirkul menggunakan format PDF).",
    keywords: "ekspor pdf laporan peringkat kinerja dlh unduh",
  },
  {
    id: "faq-10",
    category: "Umum",
    question: "Bagaimana aturan keamanan akun, lupa kata sandi OTP, dan daftar akun?",
    answer:
      "Semua akses masuk dan daftar akun dilindungi Google reCAPTCHA v2. Sandi baru minimal 8 karakter (kombinasi huruf, angka, dan simbol). Salah sandi 5 kali membekukan akun bertahap (5, 10, 15 menit, dst.), dan sesi keluar otomatis jika tidak aktif atau offline lebih dari 5 menit. Untuk lupa sandi, masukkan email, verifikasi OTP 6 digit dari inbox, lalu buat sandi baru.",
    keywords: "login lupa sandi otp email keamanan daftar register beku logout recaptcha",
  },
];

export const LANDING_FAQ_FIVE = FAQ_ITEMS.filter((item) => item.featuredOnLanding).slice(0, 5);
