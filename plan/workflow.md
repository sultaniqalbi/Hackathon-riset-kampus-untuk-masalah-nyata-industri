# Alur Sistem, Workflow, Flowchart, & Kebutuhan Teknis — Dashboard Geospasial Pengelolaan Sampah Bandung

> **Tujuan Dokumen**: Panduan terpadu alur sistem dan *workflow* bagi **Tim Pengembang**, **Tim Bisnis**, dan bahan langsung **Bab II (2.1–2.2)**, **Bab IV (4.1–4.2)**, serta **Lampiran 1** Proposal *Sustainable Industry Hack 2026*.  
> **Dokumen Acuan**: [Daftar Fitur Dashboard Sampah.md](./Daftar%20Fitur%20Dashboard%20Sampah.md), [proposal.md](./proposal.md), [catatan_bisnis_proposal.md](./catatan_bisnis_proposal.md), dan [rules.jpg](./flowchart_rulesAndExample/rules.jpg).  
> **Link Repo Prototype Berjalan (PoC)**: https://github.com/sultaniqalbi/Hackathon-riset-kampus-untuk-masalah-nyata-industri (*BandungBersih GIS* — Next.js 15, React 19, Prisma, NextAuth v5, MapLibre GL JS + kontur DEM + OSRM, jsPDF).

---

## 1. Ringkasan Sistem & Matriks Status Implementasi (Repo Dev vs Rencana Terbaru)

Aplikasi ini memetakan pengelolaan sampah **Kota Bandung (`32.73`)** dan **Kabupaten Bandung (`32.04`)** dengan prinsip **satu fitur = satu tampilan**, melayani **4 peran pengguna** (`Warga`, `Admin TPS`, `Pemantau KLHK/DLH`, `Super Admin`) dan mengintegrasikan *Computer Vision* (CCTV & Foto), analitik geospasial, serta tata kelola data transparan.

| No | Modul / Fitur | Route / API di Repo | Status Repo Saat Ini | Penyelarasan ke Target Terbaru |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Landing Page, Login, FAQ & Chatbot** | `/`, `/login`, `/faq` (`NextAuth v5`, reCAPTCHA v2) | **Implemented** | Email+Password, Google OAuth, anti-bot reCAPTCHA, dan Chatbot bantuan gaya asisten interaktif. |
| 2 | **Dashboard 4 Role** | `/dashboard` | **Partial** | Menampilkan daftar semua TPS (filter Kota/Kab. Bandung, kolom dinamis; `trustScore` disembunyikan dari `Warga`). **Catatan Dev**: hapus tombol pintas `Marketplace` & buka pintas `AI Daur Ulang` untuk semua role. |
| 3 | **Input Data Setoran Harian & Bulk CSV** | `/input-data`, `POST /api/deposits` | **Implemented** | Form setoran harian & impor CSV (validasi kode TPS, tanggal, volume > 0, jenis sampah); otomatis menambah volume & estimasi daur ulang (45% recyclable). |
| 4.1 | **Peta — Tab TPS** | `/peta`, `GET /api/tps`, `GET /api/routing` | **Partial** | Warna status (`<70%` Aman, `70–89%` Waspada, `>=90%` Kritis), forecast 30 hari, saran pengalihan (`>=75%` / potensi penuh 30 hari), rute OSRM + estimasi kemiringan lereng. **Target `[Planned]`**: status warna otomatis dari ***Object Detection* CCTV TPS** sekaligus pembanding *Skor Kepercayaan Data*. |
| 4.2 | **Peta — Tab Kelurahan/Desa** | `/peta`, `GET /api/kelurahan` | **Implemented** | 431 batas kelurahan/desa asli BIG/Kemendagri 2025, status 3 warna (`<2t` Hijau, `2–4,9t` Kuning, `>=5t` Merah), & rekomendasi TPS terdekat yang masih muat. |
| 4.3 | **Peta — Tab Titik Sampah Liar / Sungai** | `/peta`, `GET /api/illegal-dumps` | **Implemented** | Pemetaan agregasi laporan foto & GPS warga di area rawan penumpukan/sungai. |
| 4.4 | **Peta — Tracking Truk TPS–TPA & Time-Slot Booking** | `/peta`, `/api/truck-tickets`, `/api/tpa-status` | **Partial** | Slot waktu 30 menit dengan kuota dinamis sesuai kondisi TPA Sarimukti (`NORMAL` = 4, `JALUR_BECEK_HUJAN` = 2, `ALAT_BERAT_TERBATAS` = 1 truk/slot). **Catatan RBAC Dev**: batasi `PATCH /api/tpa-status` hanya untuk `PEMANTAU` (DLH/Admin TPA) & `SUPER_ADMIN` (saat ini di repo `ADMIN_TPS` masih ikut diizinkan). |
| 4.5 | **Peta — Rekomendasi Titik Lokasi TPS Baru** | Tab ke-5 `/peta` | **Planned** | Analisis geospasial kelurahan/RW berbeban tinggi, jarak TPS jauh, atau TPS sekitar sering penuh untuk merekomendasikan titik TPS baru. |
| 5 | **Laporan & Tindak Lanjut** | `/laporan`, `PATCH /api/illegal-dumps` | **Implemented** | Ringkasan peringkat kinerja TPS, ekspor **PDF (`jsPDF`)** & **CSV**, serta tab `Terima Laporan Masuk`. |
| 6 | **Upload Laporan Sampah Liar** | `/lapor-sampah`, `POST /api/illegal-dumps` | **Implemented** | Form + GPS browser + preset sungai + unggah foto maks. 5 MB (`JPG/PNG/WebP`). |
| 7 | **Riwayat Perubahan Data (*Audit Log*)** | `/audit-log` *(target)* | **Planned** | Belum ada model `AuditLog` di `prisma/schema.prisma`. Mencatat aktor, waktu, dan perubahan pada setoran TPS, status TPA, & tindak lanjut laporan. |
| 8 | **AI Rekomendasi Daur Ulang** | `/rekomendasi-ai`, `POST /api/ai-recommend` | **Partial** | Saat ini input checkbox/teks lokal (`Cosine + Jaccard` berbasis literatur KLHK/DLH; metadata lengkap khusus `Super Admin`). **Target `[Planned]`**: tambah jalur **unggah foto (*Object Detection*)** agar warga yang tidak tahu jenis sampahnya tetap bisa memakai fitur ini. |
| — | **Simulasi Pengalihan Beban** | *(Opsional)* | **Opsional** | Tandai satu TPS penuh untuk menyimulasikan distribusi pengalihan beban ke TPS sekitar (jika sempat). |
| — | **Marketplace** *(Dihapus)* | `/marketplace`, `/api/marketplace` | **Deprecated** | **DIHAPUS dari alur & proposal** agar platform tetap fokus pada operasional persampahan. *Daftar cleanup dev*: hapus route `/marketplace`, API `/api/marketplace`, model `MarketplaceProduct`/`MarketplaceOrder`, & tombolnya di `Navbar.tsx` dan `DashboardClient.tsx`. |

---

## 2. Matriks Hak Akses (RBAC) & Siklus Status Entitas

### A. Matriks Hak Akses 4 Peran

| Fitur / Aksi | Warga (`R1`) | Admin TPS (`R2`) | Pemantau DLH (`R3`) | Super Admin (`R4`) |
| :--- | :---: | :---: | :---: | :---: |
| Landing Page, FAQ, & Chatbot | Publik | Ya | Ya | Ya |
| Dashboard Tabel TPS | Ya *(tanpa Trust Score)* | Ya *(+ Trust Score)* | Ya *(+ Trust Score)* | Ya *(+ Filter Sumber Data)* |
| Input Data Harian & Bulk CSV | — | **Ya** | — | **Ya** |
| Peta Tab 1–4 (TPS, Kel., Liar, Truk) | Lihat | Lihat & Booking | Lihat & Pantau | Penuh |
| Peta Tab 5: Rekomendasi TPS Baru `[Planned]` | Lihat | Lihat | **Ya (Analisis)** | **Ya** |
| Digital Time-Slot Booking Truk TPA | — | **Ya** | Pantau | **Ya** |
| Update Status Kendala TPA Sarimukti | — | Baca saja | **Ya** | **Ya** |
| Upload Laporan Sampah Liar + Foto | **Ya** | — | — | **Ya** |
| Terima & Tindak Lanjut Laporan Masuk | — | **Ya** | **Ya** | **Ya** |
| Peringkat Kinerja & Ekspor PDF / CSV | — | Lihat | **Ya (Ekspor)** | **Ya (Ekspor)** |
| Riwayat Perubahan Data (*Audit Log*) `[Planned]` | — | **Ya (TPS-nya)** | **Ya (Wilayah)** | **Ya (Global)** |
| AI Rekomendasi Daur Ulang (Teks & Foto `[Planned]`) | Hasil Produk | Hasil Produk | Hasil Produk | **Hasil + Metadata Model** |

### B. Siklus Status Operasional (Sesuai Kode & Database)

- **Status Kepenuhan TPS** *(target otomatis dari Object Detection CCTV)*: `AMAN / Hijau (<70%)` → `WASPADA / Kuning (70–89%)` → `KRITIS / Merah (>=90%)`.
- **Status Timbulan Kelurahan**: `HIJAU (<2 ton/hari)` → `KUNING (2–4,9 ton/hari)` → `MERAH (>=5 ton/hari)`.
- **Status Kondisi Operasional TPA Sarimukti**: `NORMAL (4 truk/slot 30 mnt)` | `JALUR_BECEK_HUJAN (2 truk/slot)` | `ALAT_BERAT_TERBATAS (1 truk/slot)`.
- **Siklus Tiket Truk (`TruckTicket`)**: `BOOKED` → `ON_THE_WAY` → `AT_TPA` → `COMPLETED` *(atau `CANCELLED`)*.
- **Siklus Laporan Sampah Liar (`IllegalDumpReport`)**: `BARU` → `DIPROSES` → `SELESAI`.

---

## 3. Standar Simbol Flowchart & Akses File Gambar (`.svg` & `.png`)

Seluruh 7 diagram disusun dengan **struktur Hybrid 3 Lapis** dan mematuhi standar **12 simbol ISO/ANSI** pada [rules.jpg](./flowchart_rulesAndExample/rules.jpg) (termasuk **Decision wajib biner `Ya`/`Tidak`**, **Off-Page Reference** penghubung antar-diagram, **On-Page Reference** penyambung 2 kolom, **Document** bergelombang, **Manual Operation**, **Predefined Process**, **Display**, **Preparation**, serta garis panah **siku-siku 90°**).

Setiap diagram telah diekspor dalam **2 versi gaya visual** (masing-masing berformat **`.svg` vektor** dan **`.png` resolusi tinggi 300 DPI**):
- **Versi Berwarna (`diagrams/color/`)**: pastel terstandar per tipe simbol + tepi hitam tegas (mengacu [example_1.webp](./flowchart_rulesAndExample/example_1.webp)).
- **Versi Hitam-Putih (`diagrams/bw/`)**: monokrom putih-hitam akademis (mengacu [example2.png](./flowchart_rulesAndExample/example2.png)).
- **Penanda `[Planned]`**: kotak bergaris putus-putus (*dashed border*) menandai fitur tahap pengembangan lanjutan yang belum ada di commit awal repo dev.

---

## 4. Lapis 1 — Arsitektur End-to-End & Flowchart Utama Role

### Diagram 01: Arsitektur Sistem & Alur Data End-to-End
- **Berwarna**: [01_arsitektur_sistem_end_to_end.svg](./diagrams/color/01_arsitektur_sistem_end_to_end.svg) | [01_arsitektur_sistem_end_to_end.png](./diagrams/color/01_arsitektur_sistem_end_to_end.png)
- **Hitam-Putih**: [01_arsitektur_sistem_end_to_end.svg](./diagrams/bw/01_arsitektur_sistem_end_to_end.svg) | [01_arsitektur_sistem_end_to_end.png](./diagrams/bw/01_arsitektur_sistem_end_to_end.png)

```mermaid
flowchart LR
  subgraph S1["1. Input Aktor dan Sensor Lapangan"]
    W["Warga: Foto GPS, Peta, AI"]
    AT["Admin TPS: Setoran CSV, Booking"]
    PM["Pemantau DLH: Kendala TPA, Ekspor"]
    SA["Super Admin: Filter Data, Meta AI"]
    CCTV["Kamera CCTV TPS: Snapshot 15-30 mnt Planned"]
  end

  subgraph S2["2. Web App dan API Next.js 15"]
    AUTH["Gerbang Autentikasi dan RBAC 4 Role"]
    OPS["API Operasional dan GIS MapLibre OSRM"]
    TKT["Ticketing dan Status TPA 4-2-1 Slot"]
    AUD["Manajemen Laporan dan Audit Log Planned"]
  end

  subgraph S3["3. Engine AI, CV dan Geospasial"]
    CVC["CV CCTV Kepenuhan TPS dan Trust Score Planned"]
    GEO["Forecast 30 Hari, Pengalihan, Titik TPS Baru"]
    AIR["AI Rekomendasi Daur Ulang Teks dan Foto Planned"]
  end

  subgraph S4["4. Penyimpanan dan Luaran"]
    DB[("Database PostgreSQL PostGIS dan 431 GeoJSON")]
    OUT1["Dashboard dan Peta 5 Tab Real-Time"]
    OUT2["Tiket Slot TPA dan Rekomendasi Produk"]
    OUT3["Dokumen Laporan Kinerja PDF dan CSV"]
  end

  W --> AUTH
  AT --> OPS
  PM --> TKT
  SA --> AUD
  CCTV -.-> CVC
  AUTH --> OPS --> TKT --> AUD
  OPS --> GEO
  OPS --> AIR
  AUD -.-> CVC
  CVC --> DB
  GEO --> OUT1
  AIR --> OUT2
  DB --> OUT1 --> OUT2 --> OUT3
```

---

### Diagram 02: Flowchart Utama — Navigasi Sistem & Pembagian 4 Role
- **Berwarna**: [02_flowchart_utama_role.svg](./diagrams/color/02_flowchart_utama_role.svg) | [02_flowchart_utama_role.png](./diagrams/color/02_flowchart_utama_role.png)
- **Hitam-Putih**: [02_flowchart_utama_role.svg](./diagrams/bw/02_flowchart_utama_role.svg) | [02_flowchart_utama_role.png](./diagrams/bw/02_flowchart_utama_role.png)

```mermaid
flowchart TD
  S(["Mulai"]) --> L["Tampilkan Landing Page, FAQ dan Chatbot"]
  L --> D1{"Pengguna Ingin Login?"}
  D1 -- "Tidak" --> PUB["Akses Publik: Peta dan AI Daur Ulang"] --> E1(["Selesai"])
  D1 -- "Ya" --> INL[/"Input Email Password atau Google OAuth + reCAPTCHA v2"/]
  INL --> VAL["Validasi Kredensial dan Token Captcha"]
  VAL --> D2{"Login dan Captcha Valid?"}
  D2 -- "Tidak" --> ERR["Tampilkan Pesan Gagal dan Reset reCAPTCHA"] --> INL
  D2 -- "Ya" --> PREP{{"Inisialisasi Sesi NextAuth dan Muat Role"}}

  PREP --> R1D{"Role = Warga?"}
  R1D -- "Ya" --> M1[["Modul Warga: Dashboard Publik, Peta, Lapor, AI"]] --> O1["Off-Page R1: Warga"]
  R1D -- "Tidak" --> R2D{"Role = Admin TPS?"}
  R2D -- "Ya" --> M2[["Modul Admin TPS: Input CSV, Peta, Booking, Audit, AI"]] --> O2["Off-Page R2: Admin TPS"]
  R2D -- "Tidak" --> R3D{"Role = Pemantau DLH?"}
  R3D -- "Ya" --> M3[["Modul Pemantau: Peta 5 Tab, Status TPA, Ekspor, Audit"]] --> O3["Off-Page R3: Pemantau"]
  R3D -- "Tidak" --> M4[["Modul Super Admin: Akses Penuh, Filter Data, Meta AI"]] --> O4["Off-Page R4: Super Admin"]
```

---

## 5. Lapis 2 — Flowchart Detail per Role (`R1–R4`)

### Diagram 03: Workflow Detail Role — Warga (`R1`)
- **Berwarna**: [03_workflow_warga.svg](./diagrams/color/03_workflow_warga.svg) | [03_workflow_warga.png](./diagrams/color/03_workflow_warga.png)
- **Hitam-Putih**: [03_workflow_warga.svg](./diagrams/bw/03_workflow_warga.svg) | [03_workflow_warga.png](./diagrams/bw/03_workflow_warga.png)

Alur inti: Warga melihat Dashboard TPS *(tanpa kolom Skor Kepercayaan Data)* dan Peta Geospasial, dapat mengirim laporan titik sampah liar disertai koordinat GPS & foto maks. 5 MB (`Status: BARU`), serta menggunakan **AI Rekomendasi Daur Ulang** melalui input teks maupun unggah foto (*Object Detection* `[Planned]`).

```mermaid
flowchart TD
  R1["Off-Page R1: Warga"] --> D["Tampilkan Dashboard TPS Tanpa Trust Score"]
  D --> DM{"Buka Peta Geospasial?"}
  DM -- "Ya" --> MV["Tampilkan Peta 5 Tab"] --> DR
  DM -- "Tidak" --> DR{"Kirim Laporan Sampah Liar?"}
  DR -- "Ya" --> IR[/"Input Judul, Area Sungai, GPS dan Foto maks 5MB"/]
  IR --> VR["Validasi Koordinat Bandung dan Format Foto"]
  VR --> DV{"Data Laporan Valid?"}
  DV -- "Tidak" --> IR
  DV -- "Ya" --> SR["Simpan Laporan Status BARU dan Tampilkan di Peta"] --> A(("A"))
  DR -- "Tidak" --> A

  A --> DAI{"Gunakan AI Rekomendasi Daur Ulang?"}
  DAI -- "Tidak" --> END(["Selesai"])
  DAI -- "Ya" --> DP{"Input Menggunakan Foto Sampah?"}
  DP -- "Ya" --> IP[/"Unggah Foto Sampah Planned"/] --> CVP[["Object Detection Foto Kenali Jenis Planned"]] --> ML
  DP -- "Tidak" --> IT[/"Pilih atau Ketik Jenis Sampah dan Berat kg"/] --> ML
  ML[["Jalankan Engine Rekomendasi Cosine + Jaccard"]] --> OUT["Tampilkan Produk Daur Ulang dan Nilai Ekonomi"] --> END
```

---

### Diagram 04: Workflow Detail Role — Admin TPS (`R2`)
- **Berwarna**: [04_workflow_admin_tps.svg](./diagrams/color/04_workflow_admin_tps.svg) | [04_workflow_admin_tps.png](./diagrams/color/04_workflow_admin_tps.png)
- **Hitam-Putih**: [04_workflow_admin_tps.svg](./diagrams/bw/04_workflow_admin_tps.svg) | [04_workflow_admin_tps.png](./diagrams/bw/04_workflow_admin_tps.png)

Alur inti: Admin TPS memantau Dashboard (+ *Trust Score*), menginput setoran harian lewat form atau *bulk* CSV (tercatat ke *Audit Log* `[Planned]`), mengecek *forecast* 30 hari & saran pengalihan rute OSRM, lalu melakukan **Digital Time-Slot Booking** ke TPA Sarimukti yang otomatis memvalidasi kuota aktif (`4 / 2 / 1` truk/slot) hingga tiket selesai (`COMPLETED`), serta menindaklanjuti laporan masuk & AI Daur Ulang.

```mermaid
flowchart TD
  R2["Off-Page R2: Admin TPS"] --> D["Tampilkan Dashboard TPS + Status CCTV dan Trust Score"]
  D --> DI{"Input Data Setoran Sampah?"}
  DI -- "Tidak" --> A(("A"))
  DI -- "Ya" --> DC{"Input Lewat Bulk File CSV?"}
  DC -- "Ya" --> CSV["Unggah Dokumen CSV Setoran"] --> VD
  DC -- "Tidak" --> FRM[/"Input Form Harian: Tanggal, Volume, Jenis"/] --> VD
  VD["Validasi Kode TPS, Tanggal, Volume dan Jenis"] --> DOK{"Semua Baris Valid?"}
  DOK -- "Tidak" --> ED["Tampilkan Error Baris Tidak Valid"] --> DC
  DOK -- "Ya" --> SD[["Simpan Setoran, Update Volume dan Audit Log Planned"]] --> A

  A --> MF[["Peta: Cek Forecast 30 Hari, Pengalihan dan Rute OSRM"]] --> DB{"Booking Slot Truk ke TPA Sarimukti?"}
  DB -- "Tidak" --> UPD
  DB -- "Ya" --> PT{{"Muat Status Kendala TPA dan Kuota Slot 4-2-1"}}
  PT --> IB[/"Input Plat, Sopir, Berat dan Pilih Slot 30 Menit"/]
  IB --> DS{"Kuota Slot Tersedia?"}
  DS -- "Tidak" --> ES["Tampilkan Peringatan Slot Penuh HTTP 409"] --> IB
  DS -- "Ya" --> MT["Terbitkan Tiket BOOKED, Tracking dan Audit Log"]
  MT --> MAN["Manual: Sopir Mengemudi dan Bongkar di TPA"]
  MAN --> UPD["Update Tiket COMPLETED / Kelola Laporan dan AI"] --> END(["Selesai"])
```

---

### Diagram 05: Workflow Detail Role — Pemantau KLHK/DLH (`R3`)
- **Berwarna**: [05_workflow_pemantau_dlh.svg](./diagrams/color/05_workflow_pemantau_dlh.svg) | [05_workflow_pemantau_dlh.png](./diagrams/color/05_workflow_pemantau_dlh.png)
- **Hitam-Putih**: [05_workflow_pemantau_dlh.svg](./diagrams/bw/05_workflow_pemantau_dlh.svg) | [05_workflow_pemantau_dlh.png](./diagrams/bw/05_workflow_pemantau_dlh.png)

Alur inti: Pemantau DLH melihat keseluruhan TPS + Peta 5 Tab (termasuk analisis Rekomendasi Titik TPS Baru `[Planned]`), memperbarui **Status Kendala TPA Sarimukti** yang otomatis memangkas kuota slot booking truk, mengoordinasikan pembersihan laporan sampah liar bersama tim lapangan (SWK) hingga `SELESAI`, mengekspor laporan peringkat kinerja **PDF/CSV**, dan memeriksa *Audit Log*.

```mermaid
flowchart TD
  R3["Off-Page R3: Pemantau DLH"] --> D["Tampilkan Dashboard Semua TPS + Trust Score"]
  D --> M5[["Peta 5 Tab incl Rekomendasi Titik TPS Baru Planned"]]
  M5 --> DT{"Perbarui Status Kendala TPA?"}
  DT -- "Tidak" --> A(("A"))
  DT -- "Ya" --> IT[/"Pilih Kondisi: Normal / Hujan / Alat Terbatas"/]
  IT --> UT["Sesuaikan Kuota Slot 4-2-1 Truk dan Audit Log"]
  UT --> BT["Broadcast Status Kendala ke Admin TPS"] --> A

  A --> DTL{"Tindak Lanjuti Laporan Sampah?"}
  DTL -- "Ya" --> RR["Tinjau Foto, Area Sungai dan Koordinat"]
  RR --> SWK["Manual: Koordinasi Tim SWK Bersihkan Lokasi"]
  SWK --> UR["Update Status DIPROSES ke SELESAI + Audit"] --> DE
  DTL -- "Tidak" --> DE{"Ekspor Laporan Peringkat TPS?"}
  DE -- "Ya" --> CR["Hitung Peringkat Kinerja dan Trust Score"] --> DOC["Unduh Dokumen Laporan PDF / CSV"] --> END(["Selesai"])
  DE -- "Tidak" --> VA["Tinjau Audit Log dan AI Planned"] --> END
```

---

### Diagram 06: Workflow Detail Role — Super Admin (`R4`)
- **Berwarna**: [06_workflow_super_admin.svg](./diagrams/color/06_workflow_super_admin.svg) | [06_workflow_super_admin.png](./diagrams/color/06_workflow_super_admin.png)
- **Hitam-Putih**: [06_workflow_super_admin.svg](./diagrams/bw/06_workflow_super_admin.svg) | [06_workflow_super_admin.png](./diagrams/bw/06_workflow_super_admin.png)

Alur inti: Super Admin memegang akses penuh lintas modul, dapat memfilter data `REAL_OPEN_DATA` vs `SIMULATED_DUMMY`, menginspeksi *Audit Log* global `[Planned]`, serta menguji model AI/CV dengan akses **metadata model lengkap** (*confidence score*, *cosine/jaccard similarity*, dan *inference latency*).

```mermaid
flowchart TD
  R4["Off-Page R4: Super Admin"] --> P{{"Inisialisasi Akses Penuh Lintas 4 Role dan Meta AI"}}
  P --> D["Tampilkan Dashboard Global + Filter Sumber Data"]
  D --> DS{"Filter Sumber Data Sistem?"}
  DS -- "Ya" --> PS["Terapkan Filter REAL_OPEN_DATA / SIMULATED"] --> DO
  DS -- "Tidak" --> DO{"Jalankan Modul Operasional Lain?"}
  DO -- "Ya" --> SO[["Akses Input CSV, Peta 5 Tab, TPA, Tiket, Laporan"]] --> A(("A"))
  DO -- "Tidak" --> A

  A --> DA{"Inspeksi Audit Log Global?"}
  DA -- "Ya" --> VAU["Tampilkan Log Perubahan Aktor, Waktu, Diff Planned"] --> DAI
  DA -- "Tidak" --> DAI{"Uji dan Evaluasi Model AI / CV?"}
  DAI -- "Tidak" --> END(["Selesai"])
  DAI -- "Ya" --> IAI[/"Input Uji Teks / Foto Sampah Planned"/]
  IAI --> RAI[["Jalankan Inferensi Model dan Hitung Metrik"]]
  RAI --> META["Tampilkan Confidence Score, Cosine/Jaccard, Latency"] --> END
```

---

## 6. Lapis 3 — Alur Kritis Lintas-Role & Pipeline Otomasi AI/CCTV

### Diagram 07: Tiga Siklus End-to-End Utama Sistem
- **Berwarna**: [07_alur_lintas_role_dan_ai.svg](./diagrams/color/07_alur_lintas_role_dan_ai.svg) | [07_alur_lintas_role_dan_ai.png](./diagrams/color/07_alur_lintas_role_dan_ai.png)
- **Hitam-Putih**: [07_alur_lintas_role_dan_ai.svg](./diagrams/bw/07_alur_lintas_role_dan_ai.svg) | [07_alur_lintas_role_dan_ai.png](./diagrams/bw/07_alur_lintas_role_dan_ai.png)

Diagram ini merangkum **tiga interaksi lintas-aktor** yang paling menentukan penilaian juri pada Bab 2.2:
1. **Alur A (`[Planned]` — CCTV *Object Detection* → *Trust Score* & *Audit Log*)**: Menjawab temuan wawancara bahwa TPS tidak memiliki timbangan; *snapshot* berkala CCTV (tiap 15–30 menit) mendeteksi kepenuhan `Hijau/Kuning/Merah` secara otomatis dan menjadi pembanding objektif terhadap laporan manual Admin TPS.
2. **Alur B (Status Kendala TPA ↔ *Dynamic Time-Slot Booking*)**: Menjawab antrean truk 2–5 km saat hujan di TPA Sarimukti; saat DLH mengubah status TPA menjadi `JALUR_BECEK_HUJAN` atau `ALAT_BERAT_TERBATAS`, kuota slot otomatis turun dari 4 ke 2 atau 1 truk/30 menit sehingga truk tidak menumpuk di jalan.
3. **Alur C (Laporan Sampah Liar Warga → Tindak Lanjut DLH/TPS)**: Menjawab titik sampah sungai/jembatan rawan banjir lewat pelaporan foto+GPS warga yang langsung muncul di Peta & daftar tindak lanjut hingga tuntas (`SELESAI`) dan terekspor ke laporan PDF/CSV.

```mermaid
flowchart LR
  subgraph BA["Alur A — CCTV Object Detection, Trust Score dan Audit Log Planned"]
    A1[/"Snapshot CCTV 15-30 mnt"/] --> A2[["Object Detection Hijau/Kuning/Merah"]] --> A3["Bandingkan vs Input Manual Admin TPS"] --> A4{"Selisih Signifikan?"}
    A4 -- "Ya" --> A5Y["Turunkan Trust Score dan Tandai Anomali"] --> A6["Audit Log dan Peta Real-Time"]
    A4 -- "Tidak" --> A5N["Pertahankan Trust Score Tinggi"] --> A6
  end

  subgraph BB["Alur B — Status Kendala TPA dan Dynamic Time-Slot Booking"]
    B1[/"Pemantau Ubah Kondisi TPA"/] --> B2["Update Kuota Slot 4-2-1 + Audit Log"] --> B3[/"Admin TPS Ajukan Booking Slot 30 mnt"/] --> B4{"Kuota Tersedia?"}
    B4 -- "Tidak" --> B5N["Tolak 409 dan Sarankan Slot Lain"] --> B3
    B4 -- "Ya" --> B5Y["Terbitkan Tiket BOOKED dan Rute OSRM"] --> B6["Manual: Sopir Bongkar COMPLETED"]
  end

  subgraph BC["Alur C — Laporan Sampah Liar Warga ke Tindak Lanjut DLH/TPS"]
    C1[/"Warga Kirim Foto dan GPS"/] --> C2["Validasi dan Simpan Status BARU"] --> C3["Tampil di Peta dan Terima Laporan"] --> C4["Manual: Tim SWK Bersihkan Lokasi"] --> C5{"Sudah Bersih?"}
    C5 -- "Tidak" --> C6N["Update Status DIPROSES"] --> C4
    C5 -- "Ya" --> C6Y["Status SELESAI, Audit Log dan Rekap PDF/CSV"]
  end
```

---

## 7. Peta Penempatan File Gambar (`.svg` / `.png`) di Proposal & Pitch Deck

Mengacu pada batas **maksimum 10–15 halaman** isi utama pada [template_proposal.md](./template_proposal.md), tempatkan hanya **2 diagram paling berdampak** di badan proposal (Bab II), dan taruh rincian navigasi serta 4 alur role di **Lampiran 1**.

| File Gambar (`diagrams/color/` & `diagrams/bw/`) | Lokasi Tepat di Proposal (`proposal.md` / `.docx`) | Saran Nomor & Caption Gambar | Rekomendasi Versi |
| :--- | :--- | :--- | :--- |
| `01_arsitektur_sistem_end_to_end` | **Bab II — Sub-bab 2.1** *(Konsep Solusi & Kebaruan Teknologi)* | **Gambar 2.1** Arsitektur Sistem dan Integrasi Modul Geospasial–AI (*Computer Vision*, *Forecasting*, dan *Audit Log*) | **`color/`** untuk PDF & Pitch Deck; **`bw/`** bila proposal ingin seragam monokrom. |
| `07_alur_lintas_role_dan_ai` | **Bab II — Sub-bab 2.2** *(Alur Proses Data & Transformasi Nilai — tepat di bawah tabel Input–Process–Output)* | **Gambar 2.2** Alur Operasional Lintas-Peran (*Object Detection* CCTV, *Dynamic Time-Slot Booking* TPA, dan Tindak Lanjut Laporan Warga) | **`color/`** (paling mudah dibaca juri); **`bw/`** untuk versi cetak hitam-putih. |
| `02_flowchart_utama_role` | **Lampiran 1 — Bagian 1** *(atau boleh masuk **Bab 2.1** jika total halaman isi masih <13 halaman)* | **Gambar L1.1** Flowchart Navigasi Utama dan Pembagian Hak Akses 4 Peran Pengguna *(atau Gambar 2.2 jika di Bab II)* | **`bw/`** untuk lampiran formal; **`color/`** untuk Pitch Deck / tim bisnis. |
| `03_workflow_warga` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.2** Flowchart Alur Operasional Pengguna Peran Warga (`R1`) | **`bw/`** (formal) atau **`color/`** (digital). |
| `04_workflow_admin_tps` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.3** Flowchart Alur Operasional Pengguna Peran Admin TPS (`R2`) | **`bw/`** (formal) atau **`color/`** (digital). |
| `05_workflow_pemantau_dlh` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.4** Flowchart Alur Operasional Pengguna Peran Pemantau KLHK/DLH (`R3`) | **`bw/`** (formal) atau **`color/`** (digital). |
| `06_workflow_super_admin` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.5** Flowchart Alur Operasional Pengguna Peran Super Admin (`R4`) | **`bw/`** (formal) atau **`color/`** (digital). |

> **Tips Memasang di Microsoft Word**:
> - Gunakan **`.svg`** pada Microsoft Word 2019/2021/365 agar garis vektor tetap tajam pada ukuran berapa pun.
> - Gunakan **`.png` (resolusi 2,5x / setara 300 DPI)** bila setelah *Export to PDF* dari Word terlihat teks di dalam `.svg` sedikit bergeser. Atur lebar gambar di Word sekitar **15,5–16 cm** (pas dengan lebar konten kertas A4 margin 2,5 cm).

---

## 8. Daftar Kebutuhan Teknis & Estimasi Biaya Pengembangan dalam IDR (Handoff Tim Bisnis)

Bagian ini disiapkan langsung bagi **Tim Bisnis** untuk mengisi **Bab 4.1 (Kelayakan Finansial)**, **Bab 4.2 (*Cost Structure* BMC)**, serta **Lembar B (Proyeksi Kas B2G SaaS)** sesuai kerangka pada [catatan_bisnis_proposal.md](./catatan_bisnis_proposal.md).

> **Asumsi Dasar (2026 — Skala Startup Mahasiswa / GovTech Indonesia)**:
> Skenario **Moderat (Base Case)** dihitung untuk implementasi **Pilot & Produksi 1 Kota/Kabupaten (15–30 TPS aktif)**, disertai rentang **Hemat–Lengkap** agar mudah diturunkan ke skenario *Pesimis / Moderat / Optimis*.

### A. Fase 0 — Biaya PoC Hackathon Saat Ini (TKT 3–4, 2 Minggu)

| Item Kebutuhan PoC | Estimasi Biaya (IDR) | Keterangan |
| :--- | ---: | :--- |
| Hosting Demo & Database (*Free Tier*: Vercel / SQLite / Neon) | Rp0 | Cukup untuk demo juri & uji terbatas. |
| Komputasi Uji AI/CV (*Google Colab / GPU lokal*) | Rp0 – Rp200.000 | Opsional Colab Pro 1 bulan (~Rp165.000) bila melatih dataset foto besar. |
| Domain Demo (`.my.id` / `.id`) *(opsional)* | Rp50.000 – Rp250.000 | Agar tautan prototype rapi saat presentasi. |
| Transportasi & Dokumentasi Validasi Lapangan TPS | Rp300.000 – Rp500.000 | Kunjungan wawancara & pengambilan sampel visual TPS. |
| **Total Fase 0 (PoC Hackathon)** | **Rp350.000 – Rp950.000** | *Menunjukkan efisiensi pengembangan awal tim mahasiswa.* |

### B. Fase 1 — Biaya Pengembangan Awal & *Pilot* 1 Kota (*CAPEX — One-Time*, TKT 5–6)

| No | Kategori Kebutuhan Teknis | Rincian Pekerjaan / Item | Estimasi Moderat (IDR) | Rentang (Hemat – Lengkap) |
| :-: | :--- | :--- | ---: | :--- |
| 1 | **Riset UX & Desain UI/UX** | *Design system*, prototipe interaktif 4 role (desktop & mobile warga), *usability testing* admin TPS & staf DLH, lisensi Figma | **Rp6.000.000** | Rp4.000.000 – Rp8.000.000 |
| 2 | **Pengembangan Web Full-Stack (FE + BE + DB)** | Penyempurnaan Next.js (hapus Marketplace, tambah Audit Log, Tab 5 Rekomendasi TPS Baru, perbaikan RBAC) + migrasi SQLite ke **PostgreSQL + PostGIS** | **Rp20.000.000** | Rp15.000.000 – Rp25.000.000 |
| 3 | **Pengembangan & Training AI / Computer Vision** | Pengumpulan/anotasi dataset & training **Object Detection CCTV Kepenuhan TPS** (`Hijau/Kuning/Merah`), **Object Detection Foto Sampah** (AI Daur Ulang), kalibrasi *forecast* 30 hari, & sewa GPU training | **Rp15.000.000** | Rp10.000.000 – Rp20.000.000 |
| 4 | **Integrasi GIS & Routing Mandiri** | Integrasi 431 batas kelurahan BIG/Kemendagri, kontur DEM, & setup *instance* OSRM *self-hosted* agar tidak bergantung server publik | **Rp5.000.000** | Rp3.000.000 – Rp7.000.000 |
| 5 | **Integrasi Perangkat CCTV Pilot (5 TPS)** | *Edge / RTSP Gateway* mini-PC untuk menghubungkan CCTV eksisting (5 unit × Rp1.500.000). *(Bila TPS belum memiliki kamera, kamera IP outdoor ~Rp1.200.000/unit masuk paket setup Pemda)* | **Rp7.500.000** | Rp0 *(RTSP cloud)* – Rp13.500.000 *(+5 kamera baru)* |
| 6 | **QA, Keamanan Data, & Pendaftaran HKI** | *Load testing*, audit privasi/keamanan foto warga, dokumentasi teknis, & pendaftaran Hak Cipta Program Komputer (DJKI / via Sentra HKI STP UPNVJT) | **Rp2.500.000** | Rp1.500.000 – Rp4.000.000 |
| 7 | **Implementasi Lapangan & Pelatihan (*Onboarding*)** | Transportasi *pilot*, panduan digital, & pelatihan langsung operator admin TPS serta staf DLH | **Rp4.000.000** | Rp2.500.000 – Rp6.000.000 |
| | **TOTAL CAPEX PENGEMBANGAN & PILOT 1 KOTA** | | **Rp60.000.000** | **Rp36.000.000 – Rp83.500.000** |

### C. Biaya Operasional Rutin Produksi 1 Kota (*OPEX — Bulanan & Tahunan*, 15–50 TPS Aktif)

| No | Kategori Operasional | Rincian Layanan | Biaya / Bulan (IDR) | Biaya / Tahun (IDR) |
| :-: | :--- | :--- | ---: | ---: |
| 1 | **Cloud App Server & Managed Database** | VPS Aplikasi (4 vCPU, 8 GB RAM) + Managed PostgreSQL/PostGIS + *daily backup* | **Rp950.000** | **Rp11.400.000** |
| 2 | **Server Inferensi AI / Computer Vision** | *Worker* inferensi terjadwal untuk **1 *snapshot* CCTV per 15–30 menit/TPS** (hemat >90% dibanding *video streaming* 24 jam) + API foto sampah warga | **Rp600.000** | **Rp7.200.000** |
| 3 | **Object Storage & CDN** | Penyimpanan foto laporan warga, foto AI, arsip *snapshot* CCTV, & ekspor PDF/CSV (~100–250 GB di S3 / Cloudflare R2) | **Rp200.000** | **Rp2.400.000** |
| 4 | **Domain, SSL, Map Tiles, Notifikasi, & Monitoring** | Domain `.id`, SSL, kuota *basemap tiles*, email/notifikasi, & *error/uptime monitoring* | **Rp250.000** | **Rp3.000.000** |
| 5 | **Pemeliharaan, *Retraining* AI, & *Helpdesk* DLH** | Perbaikan *bug*, pembaruan keamanan, *retraining* berkala model CCTV (penyesuaian cuaca/pencahayaan), & dukungan operasional admin TPS/DLH | **Rp1.500.000** | **Rp18.000.000** |
| | **TOTAL OPEX (Termasuk Maintenance Tim)** | | **Rp3.500.000 / bln** | **Rp42.000.000 / thn** |
| | *Subtotal OPEX Infrastruktur Murni (Opsi Tahun 1)* | *Item 1–4 saja (bila maintenance dikerjakan founder/tim inti)* | *Rp2.000.000 / bln* | *Rp24.000.000 / thn* |

### D. Acuan Cepat Harga Jual B2G SaaS vs *Avoided Cost* Pemda (Sanity Check untuk Juri)

- **Beban Biaya Tim (Tahun 1, 1 Kota Moderat)**: CAPEX Rp60.000.000 + OPEX Rp42.000.000 = **Rp102.000.000** *(atau Rp84.000.000 dengan OPEX infrastruktur murni)*. Tahun 2 dst. tersisa OPEX **Rp42.000.000/tahun** per kota; ekspansi ke kota ke-2 (mis. Surabaya/Sidoarjo/Gresik) tidak lagi membutuhkan CAPEX pengembangan kode dari nol.
- **Patokan Harga Paket B2G SaaS ke Pemda/DLH** *(bahan simulasi Excel tim bisnis)*:
  - **Setup & Integrasi Awal (Tahun 1)**: **Rp50.000.000** *(one-time)*
  - **Lisensi & Pemeliharaan Tahunan**: **Rp72.000.000 / tahun** *(Rp6.000.000 / bulan)*
- **Argumen Kuat ke Juri**:
  - Total belanja Pemda tahun pertama (**Rp122 juta**) hanya **0,035%** dari APBD sampah Kota Bandung (**Rp348 miliar/tahun**).
  - Dengan biaya darurat pengalihan sampah **Rp77 juta/hari** (200 ton × Rp385.000/ton), Pemda sudah menutup penuh biaya langganan **hanya dengan mencegah 2 hari penumpukan darurat dalam setahun**.
