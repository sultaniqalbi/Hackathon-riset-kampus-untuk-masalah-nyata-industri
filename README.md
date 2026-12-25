<div align="center">

<img src="public/images/logo-geosirkul.png" alt="GeoSirkul Logo" width="210" />

# GeoSirkul
### Peta Operasional & Sirkularitas Sampah Bandung Raya

[![Live Web](https://img.shields.io/badge/Live-geosirkul.web.id-1D5C53?style=for-the-badge&logo=googlemaps&logoColor=white)](https://geosirkul.web.id)
[![Next.js 15](https://img.shields.io/badge/Next.js-15.5-0F172A?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![MapLibre GL](https://img.shields.io/badge/MapLibre_GL-GIS_&_DEM-D97706?style=for-the-badge)](https://maplibre.org/)
[![Supabase](https://img.shields.io/badge/PostgreSQL-Supabase_&_Prisma-1D5C53?style=for-the-badge&logo=postgresql&logoColor=white)](https://supabase.com/)
[![Hybrid AI](https://img.shields.io/badge/Hybrid_AI-Graphify_%2B_LLM_%3C2s-0F766E?style=for-the-badge)](#arsitektur-ai-hibrida-skema-kerjasama-hemat-token)

<p align="center">
  Satu peta kerja yang menghubungkan <strong>Warga</strong>, <strong>Petugas 157 TPS</strong>, <strong>Armada Truk TPA Sarimukti</strong>, dan <strong>Pemantau DLH/KLHK</strong> di seluruh <strong>431 kelurahan/desa</strong> Kota &amp; Kabupaten Bandung—dari titik tumpukan sampah liar sampai bukti foto penyelesaian di lapangan.
</p>

<p align="center">
  <a href="https://geosirkul.web.id"><strong>Buka Aplikasi</strong></a> ·
  <a href="https://geosirkul.web.id/peta"><strong>Peta Geospasial</strong></a> ·
  <a href="https://geosirkul.web.id/kredibilitas-data"><strong>Kredibilitas Data</strong></a> ·
  <a href="https://geosirkul.web.id/faq"><strong>Pusat Bantuan</strong></a>
</p>

</div>

---

<img src="public/images/hero-gedung-sate.jpg" alt="GeoSirkul Bandung Raya" width="100%" />

## Kenapa GeoSirkul Dibangun?

Kota Bandung menghasilkan **1.507,9 ton sampah setiap hari**, sementara jalur pembuangan akhir di Bandung Raya bertumpu pada **TPA Sarimukti** yang kerap mengalami antrean panjang armada. Di lapangan, masalah utamanya bukan sekadar kurang truk, melainkan **putusnya informasi antar-pihak**:

1. **Warga tidak tahu TPS mana yang masih aman** dan sering mendapati laporan sampah liar menggantung tanpa kepastian apakah benar-benar sudah diangkut.
2. **Admin TPS mencatat setoran secara terpisah**, sehingga risiko *overflow* baru disadari ketika bak sudah meluber ke jalan.
3. **Truk berangkat bersamaan tanpa slot jadwal & perhitungan tanjakan**, memicu penumpukan di akses masuk TPA Sarimukti.
4. **Potensi ekonomi sampah terbuang percuma** karena warga belum punya alat cepat untuk mengenali kategori bahan daur ulang dan nilai jualnya.

**GeoSirkul** menutup celah tersebut dalam satu alur kerja geospasial yang transparan, terukur per wilayah, dan dibatasi sesuai wewenang tiap peran.

---

## Angka Kunci Bandung Raya (Data Resmi Terverifikasi)

| Indikator Lapangan | Angka Terpetakan | Rujukan Resmi |
| :--- | :---: | :--- |
| **Titik TPS Operasional** | **157 TPS** | Open Data DLH Kota Bandung & `envbandung` (2025) |
| **Batas Wilayah Administratif** | **431 Kel/Desa** (`151` Kota + `280` Kab.) | Kepmendagri 2025 & BIG Ina-Geoportal |
| **Cakupan Resmi Kelurahan → TPS** | **124 Kelurahan** (`sumberSampah`) | Data Operasional DLH Kota Bandung (307 wilayah lain via jarak terdekat) |
| **Timbulan Sampah Harian** | **1.507,9 ton/hari** | Open Data DLH Kota Bandung (2025) |
| **Capaian Sampah Terkelola** | **87,1%** (`479.508,96` ton/tahun) | Open Data DLH Kota Bandung (2025) |
| **Kalibrasi Proyeksi 30 Hari** | **Ritase 2023–2025** | Dataset Galura Jabar — Ritase & Tonase TPA Sarimukti |

---

## Empat Pilar Operasional

| 1. Peta Geospasial & Kontur DEM | 2. Pantauan Kapasitas Bak TPS | 3. Laporan Warga Berbukti Foto | 4. Vision AI & Nilai Daur Ulang |
| :---: | :---: | :---: | :---: |
| <img src="public/images/wf-01-gis-map.jpg" alt="Peta Geospasial" width="220" /> | <img src="public/images/wf-02-cctv-tps.jpg" alt="Pantauan Bak TPS" width="220" /> | <img src="public/images/wf-03-lapor-warga.jpg" alt="Lapor Sampah Liar" width="220" /> | <img src="public/images/wf-04-ai-daur-ulang.jpg" alt="AI Daur Ulang" width="220" /> |
| Poligon 431 kelurahan/desa berwarna sesuai beban TPS (`Hijau <70%`, `Kuning 70–89%`, `Merah ≥90%`) + rute landai OSRM. | Pemantauan status kepenuhan harian & proyeksi *overflow* 30 hari per titik TPS. | *Auto-route* ke TPS terdekat (`5 → 10 → 20 km`) + bukti foto wajib saat **Diproses** & **Selesai**. | Deteksi 8 kategori sampah dari foto + kalkulasi produk olahan & estimasi rupiah. |

### Legenda Pin Peta & Simulasi Visual Bak `/cctv`

<table>
  <tr>
    <td align="center" width="25%"><img src="public/images/icon-tps.jpg" alt="Pin TPS" width="64" /><br /><strong>Pin TPS (157 Titik)</strong><br /><sub>Status kapasitas &amp; cakupan kelurahan</sub></td>
    <td align="center" width="25%"><img src="public/images/icon-tpa.jpg" alt="Pin TPA" width="64" /><br /><strong>Pin TPA Regional</strong><br /><sub>Sarimukti &amp; Legok Nangka</sub></td>
    <td align="center" width="25%"><img src="public/images/icon-truk.jpg" alt="Pin Armada" width="64" /><br /><strong>Armada &amp; Rute Landai</strong><br /><sub>Slot 30 menit + absensi QR 500 m</sub></td>
    <td align="center" width="25%"><img src="public/images/icon-sampah.jpg" alt="Pin Sampah Liar" width="64" /><br /><strong>Titik Laporan Warga</strong><br /><sub>Pop-up foto bukti &amp; catatan petugas</sub></td>
  </tr>
</table>

| Status Aman (`< 70%`) | Status Waspada (`70–89%`) | Status Kritis (`≥ 90%`) |
| :---: | :---: | :---: |
| <img src="public/images/cctv-aman.jpg" alt="Bak Aman" width="260" /> | <img src="public/images/cctv-waspada.jpg" alt="Bak Waspada" width="260" /> | <img src="public/images/cctv-kritis.jpg" alt="Bak Kritis" width="260" /> |

---

## Peta Alur Sistem (Knowledge Graph)

```mermaid
flowchart TB
    subgraph PUBLIC["Warga & Publik"]
        P1["Tamu Publik<br/>(/peta, /faq, /kredibilitas-data)"]
        W1["Warga Terdaftar<br/>(Filter Otomatis TPS <= 8 km)"]
    end

    subgraph OPS["Operasional Lapangan"]
        L1["Lapor Sampah Liar<br/>(Foto + GPS, Maks 5/hari)"]
        R1["Auto-Route Berjenjang<br/>(Radius 5 km -> 10 km -> 20 km)"]
        T1["Admin TPS Terdekat<br/>(Input Setoran Foto GPS & Bukti Selesai)"]
        Q1["Sopir Armada Truk<br/>(Slot 30 Menit + Scan QR <= 500 m)"]
    end

    subgraph GOV["Pengawasan & Data"]
        DB[("Supabase PostgreSQL<br/>+ Storage Bukti Foto")]
        G1["Pemantau DLH / KLHK<br/>(SLA 2x24 Jam & Ekspor PDF Resmi)"]
    end

    P1 --> DB
    W1 --> L1 --> R1 --> T1
    T1 -->|"Unggah Foto Diproses & Selesai"| DB
    Q1 -->|"Rute Landai OSRM + DEM"| DB
    DB -->|"Pop-up Bukti Tindak Lanjut"| W1
    DB --> G1
```

---

## Arsitektur AI Hibrida (Skema Kerjasama Hemat Token)

GeoSirkul memadukan **engine lokal deterministik** dengan **Cloud LLM/Vision** agar waktu tunggu obrolan terkunci **di bawah 2 detik** sekaligus menghemat hingga ~85% pemakaian token API:

```mermaid
flowchart LR
    U["Pesan Pengguna"] --> G["Layer 0: Guard Keamanan<br/>(Anti-XSS & Anti Prompt-Injection)"]
    G -->|"Terdeteksi Jailbreak"| B["Tolak Instan (< 10 ms)"]
    G -->|"Aman"| H{"Layer 1: Graphify Router<br/>(12 Topik Standar & Off-Topic)"}
    H -->|"Sapaan / 1 Topik Standar / Luar Konteks"| L["Jawab Otomatis Lokal<br/>(0 Token AI · < 30 ms)"]
    H -->|"Pertanyaan Domain Kompleks / Multi-Topik"| Q{"Kuota Cloud AI<br/>(<= 10 pesan/IP/menit)"}
    Q -->|"Tersedia"| C["Cloud LLM (Non-Thinking)<br/>Hard Timeout 1,72 Detik"]
    Q -->|"Kuota Habis / Timeout"| F["Fallback Graphify Lokal<br/>(Tetap Jawab < 2 Detik)"]
```

1. **Asisten Bantuan Percakapan (`/api/bantuan-ai`)** — Menjawab sapaan, FAQ operasional, dan penolakan topik di luar GeoSirkul secara instan (`0 token`), lalu mengeskalasi pertanyaan analitis/multi-topik ke Cloud LLM (`qwen3.8-27b` via FreeLLMAPI/provider prioritas) dengan batas hemat **10 pesan AI/IP/menit**.
2. **Vision AI Deteksi Sampah (`/api/ai-detect-image`)** — Mengklasifikasi foto unggahan warga ke 8 kategori resmi (`Organik`, `Botol PET`, `Kresek LDPE`, `Kertas`, `Kardus`, `Logam`, `Kaca`, `Residu`) dengan cadangan pencocokan pola visual lokal bila kuota Vision sedang penuh.
3. **Mesin Rekomendasi Ekonomi Sirkular (`/api/ai-recommend`)** — Perhitungan lokal *Cosine + Jaccard Similarity* terhadap basis aturan `RecyclingRule` untuk menentukan produk olahan dan estimasi nilai ekonomi per kilogram.

---

## Matriks Peran & Hak Akses (RBAC Server-Side)

Seluruh pembatasan peran divalidasi langsung di server melalui NextAuth v5 & guard API:

| Peran | Cakupan Data Realtime | Wewenang Utama |
| :--- | :--- | :--- |
| **Publik (Tamu)** | Peta umum Bandung Raya & FAQ | Menjelajahi 157 TPS, poligon 431 kelurahan, halaman kredibilitas data, & Asisten GeoSirkul |
| **Warga** | **TPS/TPA terdekat `≤ 8 km`** (urut paling dekat) & laporan miliknya | Kirim laporan sampah liar berfoto (`5x/hari`), lihat pop-up foto bukti tindak lanjut petugas, AI Daur Ulang (*unlimited*) |
| **Admin TPS** | **Terkunci pada 1 TPS miliknya** (`assignedTpsId`) | Catat setoran harian via foto berstempel GPS+jam (tanpa CSV), proses laporan terdekat dengan **foto bukti wajib**, pesan slot truk 30 menit & cetak QR lokasi |
| **Pemantau (DLH/KLHK)** | Seluruh 157 TPS, TPA, & 431 kelurahan | Audit kepatuhan SLA `2×24 jam`, pantau seluruh titik `/cctv`, analisis rute armada, & unduh laporan resmi **PDF** |
| **Super Admin** | Seluruh ekosistem GeoSirkul | Manajemen penuh lintas TPS, metrik model AI daur ulang, simulasi pengujian kapasitas, & moderasi laporan |
| **Sopir Armada** | Tanpa akun login (berbasis lokasi fisik) | Pindai QR statis `/lacak-truk/[token]` dengan validasi GPS wajib berada dalam radius **`≤ 500 meter`** dari titik TPS/TPA |

---

## Transparansi & Kejujuran Data

> [!IMPORTANT]
> GeoSirkul memisahkan secara tegas antara **data riil resmi** dan **komponen simulasi visual** agar dapat diaudit secara akademik maupun operasional.

| Komponen / Menu | Status Data | Keterangan Verifikasi |
| :--- | :---: | :--- |
| **157 Titik TPS & Koordinat** | **DATA RIIL** | Koordinat dan nama TPS Kota & Kabupaten Bandung dari DLH & `envbandung` |
| **431 Poligon Kelurahan/Desa** | **DATA RIIL** | GeoJSON batas administratif resmi sesuai Kepmendagri 2025 & BIG |
| **Relasi Kelurahan → TPS (`/peta`)** | **RIIL + RUMUS SPASIAL** | **124 kelurahan** Kota Bandung memakai daftar resmi `sumberSampah` DLH; **307 wilayah lain** dihitung dengan rumus jarak Haversine & sisa kapasitas |
| **Proyeksi Penuh 30 Hari** | **TERKALIBRASI DATA RIIL** | Rumus laju harian dikalibrasi dengan ritase & tonase aktual TPA Sarimukti (Galura Jabar 2023–2025) |
| **Rute Armada & Kemiringan Lereng** | **DATA RIIL** | Jaringan jalan Project OSRM dipadukan dengan elevasi kontur AWS Terrarium DEM |
| **Monitor Visual Bak (`/cctv`)** | **SIMULASI VISUAL** | Menampilkan ilustrasi 3 level bak (aman/waspada/kritis) yang mengikuti % kapasitas DB secara *real-time* (bukan *stream* RTSP kamera fisik) |
| **Nomor Kontak WA di Panel Publik** | **PLACEHOLDER DEMO** | Ditampilkan sebagai `08xx-xxxx-xxxx` demi menjaga privasi kontak personal selama publikasi |

---

## Peta Route & Endpoint API

<details>
<summary><strong>Lihat Daftar Lengkap Halaman Web (18 Route)</strong></summary>

<br />

| Route | Akses | Fungsi Halaman |
| :--- | :--- | :--- |
| `/` | Publik | Beranda interaktif, 4 KPI resmi DLH, akar masalah Bandung Raya, 4 pilar operasional responsif, & FAQ halus |
| `/peta` | Publik / Login | Peta MapLibre GL JS (filter otomatis sesuai role: Warga `≤ 8 km`, Admin TPS khusus TPS-nya, DLH seluruh Bandung Raya) |
| `/dashboard` | Login (Semua Role) | Ringkasan metrik *real-time* sesuai role, daftar TPS terdekat/kelolaan, & status laporan |
| `/lapor-sampah` | Warga / Super Admin | Formulir laporan sampah liar berfoto + kunci GPS + *auto-routing* TPS terdekat |
| `/rekomendasi-ai` | Warga / Super Admin | Deteksi foto sampah (Vision AI + fallback lokal) & kalkulator ekonomi daur ulang |
| `/input-data` | Admin TPS / Super Admin | Pencatatan setoran sampah harian dengan stempel koordinat GPS & waktu pada foto (`<canvas>`) |
| `/laporan` | Admin TPS / Pemantau / Super Admin | Tindak lanjut laporan warga dengan unggah bukti foto (`Diproses` & `Selesai`), lightbox bukti, peringkat TPS, & **Ekspor PDF** |
| `/cctv` | Admin TPS / Pemantau / Super Admin | Visualisasi level bak TPS mengikuti persentase kapasitas database |
| `/histori-truk` | Admin TPS / Pemantau / Super Admin | Generator QR statis TPS/TPA, pemesanan slot 30 menit Sarimukti, & log kedatangan armada |
| `/lacak-truk/[token]` | Sopir Truk (Tanpa Login) | Halaman absensi cepat sopir dengan kunci radius GPS `≤ 500 m` |
| `/akun` | Login | Pengelolaan profil pengguna |
| `/faq` & `/kredibilitas-data` | Publik | Pusat tanya-jawab sinkron DB & halaman keterbukaan sumber data resmi |
| `/privacy` & `/terms` | Publik | Kebijakan privasi dan ketentuan penggunaan layanan |

</details>

<details>
<summary><strong>Lihat Daftar Endpoint API Backend (Route Handlers)</strong></summary>

<br />

| Endpoint | Metode | Fungsi Utama |
| :--- | :---: | :--- |
| `/api/tps` & `/api/tpa-status` | `GET` | Data kapasitas 157 TPS, proyeksi 30 hari, cakupan kelurahan, & status slot TPA Sarimukti |
| `/api/kelurahan` & `/api/official-stats` | `GET` | GeoJSON 431 kelurahan/desa & statistik resmi Open Data DLH / Galura Jabar |
| `/api/routing` | `GET` | Perhitungan rute jalan OSRM & profil tanjakan/kemiringan lereng DEM |
| `/api/illegal-dumps` | `GET` `POST` `PATCH` `DELETE` | CRUD laporan sampah liar, *auto-route* TPS `5/10/20 km`, & lampiran foto bukti penyelesaian |
| `/api/deposits` | `GET` `POST` | Pencatatan setoran sampah harian berfoto GPS & pembaruan volume TPS |
| `/api/truck-tickets` & `/api/truck-scans` | `GET` `POST` | Pemesanan slot bongkar 30 menit, generator QR (`/qr`), & validasi scan sopir `500 m` |
| `/api/bantuan-ai` & `/api/faq` | `GET` `POST` | Router asisten hibrida (`< 2 detik` SLA, Graphify lokal + Cloud LLM `10 req/IP/menit`) |
| `/api/ai-detect-image` & `/api/ai-recommend` | `GET` `POST` | Klasifikasi foto sampah Vision AI 8 kategori & inferensi nilai ekonomi daur ulang |
| `/api/auth/*` & `/api/account` | `POST` `PATCH` | Autentikasi NextAuth v5, reCAPTCHA v2, registrasi, & pemulihan sandi via OTP email 6 digit |

</details>

---

## Lapisan Keamanan & Teknologi

| Lapisan | Implementasi di GeoSirkul |
| :--- | :--- |
| **Frontend & Animasi** | Next.js 15.5 (App Router), React 19, Tailwind CSS v4, Framer Motion, Lucide Icons, Host Grotesk & IBM Plex Mono |
| **Geospasial & Routing** | MapLibre GL JS, MapLibre Contour, AWS Terrarium Elevation Tiles, Project OSRM |
| **Database & Cloud Storage** | PostgreSQL (Supabase Pooler), Prisma ORM, Supabase Storage (bukti foto laporan & tindak lanjut) |
| **Perlindungan Akun & Sesi** | Google reCAPTCHA v2 Puzzle, hash `bcryptjs`, pembekuan bertahap saat 5x salah sandi (`5, 10, 15 menit`), OTP email 6 digit, & *auto-logout* pasif 5 menit |
| **Keamanan AI & Input** | Filter *prompt-injection* berlapis, isolasi tag `<pesan_user>`, guard kebocoran *system prompt*, sanitasi XSS, & *sliding-window rate limiter* per IP/akun |
| **Dokumen Resmi** | Seluruh ekspor laporan kinerja dikunci ke format **PDF resmi** (`jspdf` + `jspdf-autotable`), tanpa impor/ekspor CSV mentah |

---

## Menjalankan di Lokal

```bash
# 1. Pasang dependensi
npm install

# 2. Salin contoh variabel lingkungan lalu lengkapi kredensial lokal Anda
cp .env.example .env

# 3. Sinkronisasi skema Prisma & isi data awal Bandung Raya
npx prisma generate
npx prisma db push
npm run db:seed

# 4. Jalankan server pengembangan
npm run dev
```

Buka `http://localhost:3000` di peramban.

> [!NOTE]
> Jangan pernah menyimpan atau melakukan *commit* file `.env`, kunci API, maupun daftar kredensial akun ke repositori publik. Gunakan `.env.example` sebagai acuan variabel yang dibutuhkan.
