export interface FaqItem {
  id: string;
  category: "Umum" | "Peta & Wilayah" | "Input & Laporan" | "Truk & TPA" | "Marketplace & AI";
  question: string;
  answer: string;
  featuredOnLanding?: boolean;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: "faq-1",
    category: "Umum",
    featuredOnLanding: true,
    question: "Apa fungsi utama Dashboard Geospasial Sampah Bandung ini?",
    answer:
      "Platform ini memantau kapasitas seluruh TPS di Kota dan Kabupaten Bandung, memetakan persebaran sampah per kelurahan, memprediksi kepenuhan 30 hari ke depan, mengatur tiket antrean truk ke TPA Sarimukti, serta menyediakan marketplace dan AI rekomendasi daur ulang.",
  },
  {
    id: "faq-2",
    category: "Umum",
    featuredOnLanding: true,
    question: "Bagaimana perbedaan hak akses Warga, Admin TPS, Pemantau, dan Super Admin?",
    answer:
      "Warga dapat memantau peta/status TPS, melapor titik sampah liar berfoto, dan membeli produk daur ulang. Admin TPS menambah setoran harian/CSV, memesan slot truk TPA, mengelola laporan, serta berjualan di marketplace. Pemantau (KLHK/DLH) melihat peringkat & mengekspor laporan PDF/CSV. Super Admin memiliki akses penuh termasuk metadata model AI dan filter sumber data.",
  },
  {
    id: "faq-3",
    category: "Peta & Wilayah",
    featuredOnLanding: true,
    question: "Apakah data batas kelurahan dan lokasi TPS yang ditampilkan data asli?",
    answer:
      "Batas administrasi Kota Bandung (32.73), Kabupaten Bandung (32.04), serta 431 kelurahan/desa berasal dari data asli Kepmendagri 2025 & BIG (cahyadsn/wilayah_boundaries, lisensi MIT), dan koordinat TPS berasal dari Open Data Bandung/SIPSN. Volume harian dan transaksi operasional ditandai jelas dengan badge Data Simulasi agar tidak tercampur.",
  },
  {
    id: "faq-4",
    category: "Truk & TPA",
    featuredOnLanding: true,
    question: "Bagaimana cara kerja sistem ticketing truk TPS menuju TPA Sarimukti?",
    answer:
      "Kapasitas bongkar TPA dibagi menjadi slot waktu per 30 menit (default 4 truk/slot). Admin TPS memesan slot sebelum berangkat. Jika kondisi TPA berubah menjadi Jalur Becek/Hujan atau Alat Berat Terbatas, kuota slot otomatis menyesuaikan agar tidak terjadi antrean macet panjang.",
  },
  {
    id: "faq-5",
    category: "Marketplace & AI",
    featuredOnLanding: true,
    question: "Bagaimana cara melaporkan titik sampah liar dan menggunakan AI Rekomendasi Daur Ulang?",
    answer:
      "Warga cukup membuka menu Lapor Sampah, menandai lokasi di peta atau memilih koordinat, lalu mengunggah foto bukti agar langsung muncul di Peta Titik Sampah Liar. Untuk AI Daur Ulang, pilih jenis sampah yang dimiliki lalu sistem menghitung rekomendasi produk olahan bernilai ekonomi beserta estimasi harga per kg.",
  },
  {
    id: "faq-6",
    category: "Peta & Wilayah",
    question: "Apa arti tiga warna hijau, kuning, dan merah pada peta kelurahan?",
    answer:
      "Pada Tab Kelurahan, warna hijau berarti timbulan harian simulasi < 2 ton (aman), kuning berarti 2 hingga 4,9 ton (waspada), dan merah berarti >= 5 ton (prioritas pengangkutan). Klik kelurahan untuk melihat saran TPS terdekat beserta jarak dan sisa kapasitasnya.",
  },
  {
    id: "faq-7",
    category: "Peta & Wilayah",
    question: "Bagaimana sistem menentukan rute jalan paling landai menuju TPS/TPA?",
    answer:
      "Peta MapLibre menampilkan garis kontur elevasi dari AWS Terrarium DEM (serta mendukung file GeoJSON hasil olahan QGIS DEMNAS BIG). Saat menghitung rute jalan via OSRM, sistem mengevaluasi kemiringan lereng (Landai < 8%, Sedang 8–15%, Curam > 15%) dan menyediakan tautan langsung ke Google Maps.",
  },
  {
    id: "faq-8",
    category: "Input & Laporan",
    question: "Format CSV seperti apa yang didukung pada halaman Input Data Admin TPS?",
    answer:
      "Gunakan kolom header: tpsCode,date,volumeKg,wasteType,notes (contoh: TU001,2026-12-14,450,Organik,Setoran pagi). Sistem menampilkan pratinjau validasi sebelum menyimpan batch ke database.",
  },
  {
    id: "faq-9",
    category: "Input & Laporan",
    question: "Apakah laporan kinerja seluruh TPS bisa diunduh dalam format PDF dan CSV?",
    answer:
      "Ya. Pemantau (KLHK/DLH), Admin TPS, dan Super Admin dapat membuka halaman Laporan untuk melihat peringkat kinerja seluruh TPS serta mengunduhnya langsung sebagai file CSV maupun dokumen PDF.",
  },
  {
    id: "faq-10",
    category: "Marketplace & AI",
    question: "Siapa saja yang boleh menjual produk olahan sampah di Marketplace?",
    answer:
      "Fitur Seller (menambah dan mengelola produk olahan seperti kompos, flakes PET, paving blok plastik, dan maggot BSF) tersedia bagi Admin TPS dan Super Admin, sedangkan seluruh peran (Warga, Pemantau, Admin TPS, Super Admin) dapat membeli sebagai Buyer.",
  },
  {
    id: "faq-11",
    category: "Umum",
    question: "Mengapa halaman login menggunakan Google reCAPTCHA dan tersedia login Google?",
    answer:
      "Google reCAPTCHA mencegah spam bot pada akun maupun laporan publik, sementara Login Google mempermudah warga umum masuk cepat tanpa perlu menghafal kata sandi baru.",
  },
  {
    id: "faq-12",
    category: "Peta & Wilayah",
    question: "Bagaimana cara melihat peta pada skala detail 1:1000?",
    answer:
      "Pada pojok kontrol Peta Geospasial tersedia Scale Bar metrik aktif dan tombol cepat 'Skala 1:1000' yang langsung memfokuskan kamera ke tingkat zoom detail jalan dan titik TPS.",
  },
];

export const LANDING_FAQ_FIVE = FAQ_ITEMS.filter((item) => item.featuredOnLanding).slice(0, 5);
