# Daftar Pustaka, Riwayat Data Resmi & Audit Lisensi — GeoSirkul

Dokumen ini mencatat seluruh sumber data resmi (`REAL_OPEN_DATA`), endpoint/berkas arsip, periode data, tanggal pengambilan, referensi wawancara lapangan, serta lisensi perangkat lunak yang digunakan pada **GeoSirkul**.

---

## 1. Sumber Data Resmi & Riwayat Pengambilan API/Dataset

| No | Dataset & Lokasi di Repo | Instansi Sumber & Tautan Resmi | Cakupan & Periode Data | Tanggal Akses / Arsip | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Ritasi Sampah Masuk TPA Sarimukti** (`src/lib/data/galura-ritasi-sarimukti.json` + Live API proxy `/api/official-stats`) | **Pemprov Jawa Barat — Galura Data Jabar** ([Dataset Ritasi Sarimukti](https://galura.jabarprov.go.id/dataset/jumlah-ritasi-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat)) | 96 baris bulanan (Kota Bandung, Kab. Bandung, KBB, Cimahi; Jan 2024–Des 2025; satuan `RIT`) | Desember 2026 (API JSON & snapshot resmi) | `REAL_OPEN_DATA` |
| 2 | **Tonase Sampah Masuk TPA Sarimukti** (`src/lib/data/galura-tonase-sarimukti.json`) | **Pemprov Jawa Barat — Galura Data Jabar** (`galura.jabarprov.go.id`) | 144 baris bulanan (2023–2025; satuan `TON`) + kalkulasi rasio resmi ton/rit 2024 | Desember 2026 (API JSON) | `REAL_OPEN_DATA` |
| 3 | **Produksi Sampah Kota Bandung Menurut Jenisnya** (`src/lib/data/kota-bandung-produksi-jenis.json`) | **DLH Kota Bandung — Open Data Kota Bandung** ([Dataset Produksi per Jenis](https://opendata.bandung.go.id/dataset/jumlah-produksi-sampah-menurut-jenisnya-di-kota-bandung)) | 72 baris (9 jenis sampah; 2018–2025; satuan `TON/HARI`; total 2025: 550.365,59 ton/tahun atau ±1.507,85 ton/hari) | Desember 2026 (API JSON) | `REAL_OPEN_DATA` |
| 4 | **Capaian Penanganan Sampah Bulanan Kota Bandung** (`src/lib/data/kota-bandung-penanganan-bulanan.json`) | **DLH Kota Bandung — Open Data Kota Bandung** ([Dataset Capaian Penanganan](https://opendata.bandung.go.id/dataset/jumlah-capaian-penanganan-sampah-di-kota-bandung)) | 108 baris bulanan (Jan 2017–Des 2025; satuan `TON`; terkelola 2025: 479.508,96 ton atau 87,13%) | Desember 2026 (API JSON) | `REAL_OPEN_DATA` |
| 5 | **Arsip Sebaran 154 TPS & 90 Armada Kota Bandung** (`src/lib/data/envbandung-real.json` + tabel `Tps` DB 157 titik) | **DLH Kota Bandung via `mohrosidi/envbandung`** ([GitHub envbandung](https://github.com/mohrosidi/envbandung)) | 154 titik TPS Kota Bandung berkoordinat GPS + 3 TPS 3R Kab. Bandung + rekap 90 armada | Desember 2026 | `REAL_OPEN_DATA` |
| 6 | **Potensi Timbulan & Volume Sampah Dikelola Kab. Bandung (`DLH/081`)** (`src/lib/data/official-bandung-waste.ts`) | **DLH Kab. Bandung — Satu Data Kab. Bandung** ([Timbulan](https://satudata.bandungkab.go.id/dataset/DLH/potensi-timbulan-sampah) & [Dikelola](https://satudata.bandungkab.go.id/dataset/DLH/sampah-yang-dikelola)) | Kode BPS `32.04`: Potensi 2021–2025 (`462.939`–`494.940` ton/thn), Terkelola 2021–2024 (`62,40%`–`87,65%`) | Rilis API 9 Sep 2025, diakses Des 2026 | `REAL_OPEN_DATA` |
| 7 | **Keberadaan TPS per Desa Kab. Bandung** (`src/lib/data/kab-bandung-tps-desa.json`) | **Satu Data Kab. Bandung / BPS Podes** (`satudata.bandungkab.go.id`) | 270 desa Kab. Bandung tahun 2023 (`210` Ada TPS, `60` Belum Ada TPS) | Desember 2026 | `REAL_OPEN_DATA` |
| 8 | **Batas 431 Kelurahan/Desa & Kode Wilayah** (`public/geo/real/*.geojson`) | **Kemendagri RI** (Kepmendagri No. 300.2.2-2430 Tahun 2025) & **BIG Ina-Geoportal** via [`cahyadsn/wilayah_boundaries`](https://github.com/cahyadsn/wilayah_boundaries) (MIT) | 151 kelurahan Kota Bandung (`32.73`) + 280 desa/kelurahan Kab. Bandung (`32.04`) | 2025–2026 | `REAL_OPEN_DATA` |
| 9 | **Rekapitulasi Nasional SIPSN KLH RI** | **Kementerian Lingkungan Hidup RI** ([SIPSN](https://sampahnasional.kemenlh.go.id/)) | Data indikatif nasional 2025 pasca-pengetatan kriteria non-*open dumping* (~32% terkelola, ~68% belum) & pedoman daur ulang Bank Sampah | 2025–2026 | `REAL_OPEN_DATA` |
| 10 | **Spesifikasi TPA Regional Sarimukti & TPPAS Legok Nangka** (`REGIONAL_TPA_SPECS`) | **Pemprov Jawa Barat & Pemkot Bandung** (`jabarprov.go.id`, `plan/catatan_bisnis_proposal.md`) | Kuota Sarimukti ~970–983 ton/hari, luas 25–43 Ha, APBD persampahan DLH ±Rp348 M, biaya pengalihan darurat ±Rp385.000/ton, target Legok Nangka 2029 | 2025–2026 | `REAL_OPEN_DATA` |
| 11 | **Riset Primer Lapangan (Wawancara TPS 3R)** (`plan/transkrip_wawancara_tps.md`) | **Wawancara Mahasiswa Telkom University bersama Petugas TPS 3R Rancasari–Buahbatu (DLH Kota Bandung)** | Durasi 20:48 (`wawancara tps.mp3`): tanpa timbangan harian, antrean Sarimukti 2–5 km, beban 60–70 ton/hari vs mesin gibrik 5 ton/hari, alur pengaduan SWK DLH & MPP Jl. Sukabumi | 2026 | Riset Primer Terverifikasi |

---

## 2. Catatan Transparansi Fitur Estimasi & Placeholder

- **Rute Jalan & Kemiringan Lereng (`/api/routing`)**: Menggunakan OSRM (`router.project-osrm.org`, BSD-2-Clause) ditambah estimasi kemiringan lereng berbasis elevasi AWS Terrarium DEM; selalu diberi label *"OSRM + Estimasi Kemiringan Lereng"*.
- **Kontak Cepat WhatsApp di Dashboard**: Menggunakan nomor placeholder demi menjaga privasi nomor pribadi di demo publik, diberi label persegi `Nomor Simulasi / Demo`.
- **Proyeksi Kapasitas TPS & Tonase per Kelurahan**: Bila data setoran harian atau tonase resmi per kelurahan belum tersedia dari DLH, antarmuka menampilkan `"Data belum tersedia"` tanpa angka karangan.
- **Absensi & Pelacakan Truk (`/lacak-truk/[token]` & `/histori-truk`)**: Menggunakan data scan QR statis per lokasi TPS/TPA dengan validasi GPS radius `<= 500 m` dan log akumulatif di PostgreSQL.

---

## 3. Audit Lisensi Library & Peta

| Library / Layanan | Lisensi | Kegunaan |
| :--- | :--- | :--- |
| Next.js 15, React 19, Tailwind CSS v4, Framer Motion, jsPDF, AutoTable, Nodemailer, Zod, Prisma, `qrcode` | MIT / Apache-2.0 | Full-stack web, UI, PDF ekspor, validasi, ORM, generator QR SVG |
| Host Grotesk & IBM Plex Mono (`next/font/google`) | SIL OFL 1.1 | Tipografi utama & kode teknis |
| MapLibre GL JS & MapLibre Contour | BSD-3-Clause | Peta WebGL & kontur elevasi |
| OpenStreetMap / OpenFreeMap & AWS Terrarium DEM | ODbL 1.0 / Open Data | Peta dasar & elevasi kontur |
| Project OSRM | BSD-2-Clause | Perhitungan rute jalan antar TPS–TPA |
| NextAuth v5 & Lucide React | ISC | Autentikasi RBAC & ikon antarmuka |
