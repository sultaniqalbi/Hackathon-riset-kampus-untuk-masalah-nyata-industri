# Daftar Pustaka & Audit Lisensi Library

Dokumen ini mencatat seluruh sumber data resmi, referensi literatur, library perangkat lunak, dan agent skill yang digunakan dalam **Dashboard Geospasial Pengelolaan Sampah Kota & Kabupaten Bandung**, dengan pemisahan ketat antara **Data Resmi (`REAL_OPEN_DATA`)** dan **Data Simulasi (`SIMULATED_DUMMY`)**.

---

## 1. Sumber Data Resmi & Referensi Akademik (Format APA)

1. **Kementerian Dalam Negeri Republik Indonesia.** (2025). *Keputusan Menteri Dalam Negeri Nomor 300.2.2-2430 Tahun 2025 tentang Pemberian dan Pemutakhiran Kode, Data Wilayah Administrasi Pemerintahan dan Pulau*. Dikompilasi dalam `cahyadsn/wilayah` (Lisensi MIT). Diakses dari https://github.com/cahyadsn/wilayah
2. **Badan Informasi Geospasial (BIG) & Cahyadsn.** (2025). *Batas Wilayah Administrasi Pemerintahan Indonesia (Provinsi Jawa Barat: Kota Bandung `32.73` dan Kabupaten Bandung `32.04`)* (`cahyadsn/wilayah_boundaries`, Lisensi MIT). Sumber geometri dasar: Ina-Geoportal BIG (https://tanahair.indonesia.go.id/). Diakses dari https://github.com/cahyadsn/wilayah_boundaries
3. **Yonatanyl.** (2025). *Kode Wilayah Administrasi Pemerintahan Berdasarkan Kepmendagri No. 300.2.2-2138 Tahun 2025* (Referensi pembanding kode wilayah, Lisensi CC BY 4.0). Diakses dari https://github.com/yonatanyl/KODE-WILAYAH-KEPMENDAGRI-2025
4. **Dinas Lingkungan Hidup Kota Bandung.** (2025). *Dataset Lokasi Tempat Penampungan Sementara (TPS), Produksi Sampah Menurut Jenis, dan Capaian Penanganan Sampah Kota Bandung*. Open Data Kota Bandung & Bandung Geodata. Diakses dari https://opendata.bandung.go.id/ dan https://geodata.bandung.go.id/
5. **Kementerian Lingkungan Hidup / Badan Pengendalian Lingkungan Hidup (KLHK).** (2025). *Sistem Informasi Pengelolaan Sampah Nasional (SIPSN): Data Timbulan Sampah & Pedoman Bank Sampah / Daur Ulang*. Diakses dari https://sipsn.menlhk.go.id/
6. **OpenStreetMap Contributors.** (2025). *OpenStreetMap Geographic Data* (Lisensi ODbL 1.0) & *OpenFreeMap Vector Tiles*. Diakses dari https://www.openstreetmap.org/copyright dan https://openfreemap.org/
7. **Mapzen / AWS Open Data Registry.** (2025). *Terrain Tiles (Terrarium Elevation DEM)* untuk visualisasi kontur dan analisis kemiringan lereng. Diakses dari https://registry.opendata.aws/terrain-tiles/
8. **Project OSRM.** (2025). *Open Source Routing Machine* (Lisensi BSD-2-Clause) untuk perhitungan rute jalan dan jarak antar TPS–TPA. Diakses dari https://project-osrm.org/

---

## 2. Pemisahan Data Asli vs Data Simulasi di Sistem

| Entitas / Layer | Status Sumber Data | Keterangan |
| :--- | :--- | :--- |
| Kode & nama wilayah (`32.73` Kota Bandung, `32.04` Kab. Bandung, kecamatan, kelurahan/desa) | `REAL_OPEN_DATA` | Diimpor langsung dari `cahyadsn/wilayah_boundaries` (Kepmendagri 2430-2025 & BIG) |
| Polygon batas wilayah Kab/Kota & Kelurahan/Desa | `REAL_OPEN_DATA` | File GeoJSON RFC 7946 hasil konversi `public/geo/real/*.geojson` |
| Lokasi & koordinat TPS Bandung (TU001–TU015, dll.) + TPA Sarimukti | `REAL_OPEN_DATA` | Koordinat referensi Open Data Kota Bandung / DLH |
| Aturan pengetahuan daur ulang sampah → produk olahan | `REAL_OPEN_DATA` | Berbasis panduan KLHK / Bank Sampah & literatur pengolahan sampah |
| Volume sampah harian kelurahan, threshold 3 warna (`<2t`, `2–4.9t`, `>=5t`) | `SIMULATED_DUMMY` | Simulasi awal sampai integrasi sensor/pelaporan lapangan aktif |
| Riwayat setoran harian 30 hari, laporan titik sampah liar, tiket truk, katalog marketplace, akun demo | `SIMULATED_DUMMY` | Dipisahkan di `prisma/seeds/dummy/` dan diberi badge **Data Simulasi** di UI |

---

## 3. Audit Lisensi Library & Perangkat Lunak

| Library / Tool | Versi / Sumber | Lisensi | Kegunaan |
| :--- | :--- | :--- | :--- |
| Next.js & React | `next@15`, `react@19` | MIT | Framework full-stack React App Router |
| TypeScript | `typescript@5.8` | Apache-2.0 | Type safety FE/BE |
| Tailwind CSS | `tailwindcss@4` | MIT | Styling palet 60-30-10 |
| Host Grotesk | Google Fonts (`next/font/google`) | SIL OFL 1.1 | Tipografi utama (uniwidth variable font 300–800) |
| MapLibre GL JS | `maplibre-gl@4.7` | BSD-3-Clause | Engine peta geospasial WebGL tunggal |
| MapLibre Contour | `maplibre-contour@0.1` | BSD-3-Clause | Garis kontur elevasi dari Terrarium DEM |
| Prisma ORM | `prisma@6.5` | Apache-2.0 | ORM & migrasi PostgreSQL |
| Auth.js / NextAuth | `next-auth@5-beta` | ISC | Autentikasi Credentials, Google OAuth, RBAC |
| Nodemailer | `nodemailer` & `@types/nodemailer` | MIT | Pengiriman email kode OTP pemulihan kata sandi (SMTP) |
| Zod | `zod@3.24` | MIT | Validasi payload API & form server-side |
| Framer Motion | `framer-motion@12` | MIT | Animasi halus landing page (`prefers-reduced-motion`) |
| Lucide React | `lucide-react@0.475` | ISC | Ikon antarmuka |
| jsPDF & AutoTable | `jspdf@2.5`, `jspdf-autotable@3.8` | MIT | Ekspor laporan kinerja TPS ke PDF |
| QGIS (Offline Paralel) | Desktop GIS | GPL-2.0 | Olah DEMNAS BIG → ekspor `.geojson` ke `public/geo/qgis/` |
| Ponytail & Caveman | `DietrichGebert/ponytail`, `JuliusBrussee/caveman` | MIT / Apache-2.0 | Agent coding skills selama pengembangan |
