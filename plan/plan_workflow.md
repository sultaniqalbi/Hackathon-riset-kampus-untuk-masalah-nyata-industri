# Rencana Implementasi: `workflow.md`, Gambar Flowchart (Berwarna & Hitam-Putih), & Estimasi Biaya Teknis (IDR)

> **Status**: Dokumen rencana final untuk ditinjau sebelum pembuatan `workflow.md` dan render file gambar flowchart.  
> **Acuan**:
> - [Daftar Fitur Dashboard Sampah.md](./Daftar%20Fitur%20Dashboard%20Sampah.md)
> - [proposal.md](./proposal.md) & [template_proposal.md](./template_proposal.md)
> - [catatan_bisnis_proposal.md](./catatan_bisnis_proposal.md)
> - Aturan & contoh flowchart di folder `flowchart_rulesAndExample/`: [rules.jpg](./flowchart_rulesAndExample/rules.jpg), [example_1.webp](./flowchart_rulesAndExample/example_1.webp), [example2.png](./flowchart_rulesAndExample/example2.png), [example3.png](./flowchart_rulesAndExample/example3.png)
> - Repo prototype dev: `https://github.com/sultaniqalbi/Hackathon-riset-kampus-untuk-masalah-nyata-industri`

---

## 1. Tujuan & Output yang Akan Dihasilkan

Implementasi ini dirancang untuk menjawab sekaligus tiga kebutuhan tim menjelang tenggat proposal (**25 Desember 2026**):
1. **Alur sistem & workflow lengkap** di file **`workflow.md`** (sinkron antara rencana terbaru dan kondisi nyata repo prototype dev).
2. **File gambar flowchart siap tempel dalam 2 versi** (**Berwarna** dan **Tidak Berwarna / Hitam-Putih**), masing-masing dalam format **`.svg`** dan **`.png` resolusi tinggi (300 DPI)**, patuh penuh pada standar simbol [rules.jpg](./flowchart_rulesAndExample/rules.jpg) serta lengkap dengan peta letaknya di Proposal Word/PDF.
3. **Daftar kebutuhan teknis & estimasi harga dalam IDR** (Fase PoC, CAPEX Pilot 1 Kota, dan OPEX Bulanan/Tahunan) agar tim bisnis bisa langsung mengisi *Cost Structure* BMC dan proyeksi keuangan (Lembar B: Proyeksi Kas B2G SaaS).

---

## 2. Audit Singkat: Repo Prototype Dev vs Rencana Terbaru

Dari pembacaan kode repo prototype (`BandungBersih GIS` — Next.js 15, React 19, Prisma SQLite, NextAuth v5 + Google OAuth + reCAPTCHA v2, MapLibre GL JS + `maplibre-contour` + OSRM, `jsPDF`), berikut pemetaan status yang akan dicantumkan secara transparan di `workflow.md`:

| No | Fitur / Modul | Status di Repo Dev | Catatan Sinkronisasi ke `workflow.md` |
| :-: | :--- | :--- | :--- |
| 1 | Landing Page, Login (Email/Google + reCAPTCHA), FAQ, Chatbot | **Sudah Ada (`Implemented`)** | Masuk alur utama. |
| 2 | Dashboard 4 Role (KPI, filter Kota/Kab. Bandung, tabel TPS) | **Sudah Ada (`Partial`)** | Di repo tombol pintas `AI Daur Ulang` hanya tampil ke `Super Admin` & masih ada tombol `Marketplace`. Di `workflow.md` diselaraskan ke 4 role tanpa `Marketplace`. |
| 3 | Input Data Setoran Harian & Bulk Import CSV (`Admin TPS`) | **Sudah Ada (`Implemented`)** | Otomatis menambah volume & estimasi daur ulang (45% recyclable). |
| 4.1 | Peta — Tab TPS (warna status, forecast 30 hari, saran pengalihan, rute OSRM + kontur lereng) | **Sudah Ada (`Partial`)** | Warna status di repo saat ini masih dihitung dari rasio volume manual (`<70%` Aman, `70–89%` Waspada, `>=90%` Kritis). Di `workflow.md` dipadukan dengan target ***Object Detection* CCTV TPS** (`[Planned]`). |
| 4.2 | Peta — Tab Kelurahan/Desa (431 batas BIG/Kemendagri 2025 + rekomendasi TPS terdekat) | **Sudah Ada (`Implemented`)** | Ambang warna: `<2t` Hijau, `2–4,9t` Kuning, `>=5t` Merah. |
| 4.3 | Peta — Tab Titik Sampah Liar / Sungai | **Sudah Ada (`Implemented`)** | Terhubung langsung ke laporan warga. |
| 4.4 | Peta — Tracking Truk TPS–TPA, Digital Time-Slot Booking, & Status Kendala TPA | **Sudah Ada (`Partial`)** | Kuota dinamis: `NORMAL` (4 truk/slot), `JALUR_BECEK_HUJAN` (2 truk/slot), `ALAT_BERAT_TERBATAS` (1 truk/slot); status tiket `BOOKED -> ON_THE_WAY -> AT_TPA -> COMPLETED/CANCELLED`. **Penyesuaian RBAC**: di repo `Admin TPS` bisa ubah status TPA; di `workflow.md` dibatasi ke `Pemantau (DLH)/Admin TPA` & `Super Admin`. |
| 4.5 | Peta — Rekomendasi Titik Lokasi TPS Baru | **Belum Ada (`Planned`)** | Masuk alur target `Tab 5 Peta` dengan label `[Planned]`. |
| 5 | Laporan & Tindak Lanjut (Peringkat TPS, Ekspor PDF/CSV, Terima Laporan) | **Sudah Ada (`Implemented`)** | Status laporan: `BARU -> DIPROSES -> SELESAI`. |
| 6 | Upload Laporan Sampah Liar (`Warga` + GPS + foto maks. 5 MB) | **Sudah Ada (`Implemented`)** | Terhubung ke Tab Sampah Liar & halaman Terima Laporan. |
| 7 | Riwayat Perubahan Data (*Audit Log*) | **Belum Ada (`Planned`)** | Belum ada tabel `AuditLog` di `schema.prisma`; masuk alur target `[Planned]` untuk mencatat setiap perubahan setoran, status TPA, & tindak lanjut laporan. |
| 8 | AI Rekomendasi Daur Ulang | **Sudah Ada (`Partial`)** | Di repo baru input teks/checkbox (engine Cosine + Jaccard lokal; metadata lengkap khusus `Super Admin`). Jalur input ***Object Detection* Foto** ditambahkan sebagai `[Planned]`. |
| — | Simulasi Pengalihan Beban TPS Penuh | **Belum Ada (`Opsional`)** | Dicatat terpisah sebagai fitur tambahan (jika sempat). |
| — | **Marketplace** (`/marketplace`, `/api/marketplace`) | **Masih Ada di Repo (`Deprecated`)** | **DIHAPUS dari `workflow.md` dan seluruh flowchart** sesuai keputusan fokus produk. Dicatat sebagai daftar *cleanup* untuk dev. |

---

## 3. Aturan Wajib Flowchart (Berdasarkan Folder `flowchart_rulesAndExample/`)

Seluruh flowchart yang dibuat **wajib mematuhi standar simbol dan tata letak** dari 4 file referensi di `flowchart_rulesAndExample/`:

### A. Standar 12 Simbol ISO/ANSI ([rules.jpg](./flowchart_rulesAndExample/rules.jpg))

| Simbol | Bentuk Geometris | Penggunaan Wajib di Flowchart Proyek Ini |
| :--- | :--- | :--- |
| **Terminator** | Kapsul / Oval | Hanya untuk `Mulai` dan `Selesai`. |
| **Process** | Persegi panjang | Proses komputasi sistem (validasi data, hitung forecast, simpan ke DB, catat *Audit Log*, inferensi AI). |
| **Decision** | Belah ketupat (*Diamond*) | **WAJIB biner (2 cabang: `Ya` dan `Tidak`)** seperti pada [example_1.webp](./flowchart_rulesAndExample/example_1.webp) dan [example3.png](./flowchart_rulesAndExample/example3.png). Pemilihan 4 role dipecah menjadi rantai *decision* biner (`Role Warga?` -> Ya/Tidak -> `Role Admin TPS?` -> Ya/Tidak -> `Role Pemantau?` -> Ya/Tidak -> `Super Admin`). |
| **Input / Output** | Jajar genjang (*Parallelogram*) | Input form/CSV/foto/login/koordinat GPS dan output data non-cetak (hasil rekomendasi AI, tiket booking, status). |
| **Manual Operation** | Trapesium terbalik | Aktivitas non-komputer di lapangan (sopir mengemudi ke TPA, petugas lapangan membersihkan sampah liar, verifikasi visual lapangan). |
| **Document** | Persegi panjang bawah bergelombang | Dokumen fisik atau berkas keluaran cetak/unduh (**Ekspor Laporan PDF / CSV**, **File CSV Setoran**). |
| **Predefined Process** | Persegi panjang dengan 2 garis vertikal kiri-kanan | Memanggil sub-prosedur / modul tersendiri (mis. `Jalankan Object Detection CCTV`, `Hitung Forecast 30 Hari & Rute OSRM`, `Catat ke Audit Log`). |
| **Display** | Bentuk layar/peluru (*Display*) | Output tampilan layar kepada pengguna (`Tampilkan Dashboard TPS`, `Tampilkan Peta Geospasial`, `Tampilkan Peringatan Slot Penuh`). |
| **Preparation** | Heksagon | Inisialisasi sesi, konfigurasi hak akses role, dan pemuatan layer GeoJSON / status TPA awal. |
| **On-Page Reference** | Lingkaran kecil (`A`, `B`) | Penyambung alur di halaman yang sama (meniru [example2.png](./flowchart_rulesAndExample/example2.png) agar diagram panjang terbagi rapi 2 kolom di halaman A4 tanpa garis silang). |
| **Off-Page Reference** | Pentagon mengarah ke bawah | Penyambung antar-diagram/halaman berbeda — dipakai di `Diagram 02` untuk menghubungkan tiap role ke `Diagram 03` (`R1: Warga`), `Diagram 04` (`R2: Admin TPS`), `Diagram 05` (`R3: Pemantau`), dan `Diagram 06` (`R4: Super Admin`). |
| **Flow (Connecting Line)** | Panah garis lurus siku-siku 90° (*orthogonal*) | Semua garis penghubung menggunakan sudut siku-siku rapi (tanpa garis melengkung acak) dengan label `Ya` / `Tidak` yang jelas di dekat cabang *decision*. |

### B. Dua Versi Gaya Visual Output (`diagrams/color/` & `diagrams/bw/`)

1. **Versi 1 — Berwarna (`diagrams/color/`)**, mengacu pada [example_1.webp](./flowchart_rulesAndExample/example_1.webp):
   - Latar putih bersih, garis tepi hitam solid (`#111827`, tebal `1.6 px`), teks hitam tegas agar kontras maksimal:
     - **Terminator**: Pastel Merah Muda / Coral (`#FECACA`)
     - **Input / Output**: Pastel Biru Muda (`#DBEAFE`)
     - **Process**: Pastel Kuning Hangat (`#FEF08A`)
     - **Decision**: Pastel Oranye / Peach (`#FED7AA`)
     - **Document**: Biru Langit (`#93C5FD`)
     - **Predefined Process & Preparation**: Pastel Hijau Mint (`#CCFBF1`)
     - **Display**: Pastel Ungu Muda (`#E9D5FF`)
     - **Manual Operation**: Pastel Abu-Krem (`#F3F4F6`)
     - **On-Page / Off-Page Reference**: Putih/Aksen Mint (`#E6F2EF`)
   - Node fitur `[Planned]` diberi garis tepi putus-putus (*dashed*) + tag `[Planned]`.
2. **Versi 2 — Tidak Berwarna / Hitam-Putih (`diagrams/bw/`)**, mengacu pada [example2.png](./flowchart_rulesAndExample/example2.png):
   - **100% Monokrom Akademis**: seluruh isi simbol berwarna **putih solid (`#FFFFFF`)**, garis tepi **hitam pekat (`#000000`, `1.5 px`)**, panah hitam siku-siku, teks hitam bersih, dan node `[Planned]` dibedakan lewat garis tepi putus-putus (*dashed*) + tag `[Planned]`. Sangat rapi untuk proposal formal, cetak hitam-putih, dan standar laporan teknis kampus.

---

## 4. Arsitektur 7 Diagram Flowchart (Hybrid 3 Lapis)

| No | Nama Diagram | Lapis | Fokus Isi |
| :-: | :--- | :--- | :--- |
| **01** | **Arsitektur Sistem & Alur Data End-to-End** | Lapis 1 (Overview) | Hubungan seluruh komponen: 4 Aktor + Kamera CCTV TPS -> Aplikasi Web/API + GIS (MapLibre/OSRM) + Modul AI/CV (*Object Detection* CCTV & Foto, Forecasting, Recommender) -> Database & Audit Log -> Output (Peta, Tiket TPA, Laporan PDF/CSV, Rekomendasi). |
| **02** | **Flowchart Utama — Navigasi & Pembagian Role** | Lapis 1 (Entry Flow) | Persis ide awal Anda: `Mulai` -> `Landing / FAQ / Chatbot` -> `Login (Email/Google + reCAPTCHA)` -> `Preparation: Inisialisasi Sesi` -> Rantai *Decision* biner 4 Role -> Ringkasan modul tiap role -> `Off-Page Reference (R1–R4)` menuju diagram detail masing-masing role. |
| **03** | **Workflow Detail Role: Warga (`R1`)** | Lapis 2 (Per Role) | Dashboard publik (tanpa *trust score*) -> Peta Geospasial -> Upload Laporan Sampah Liar (GPS + Foto) -> AI Rekomendasi Daur Ulang (Pilihan Input Teks vs Upload Foto *Object Detection*). |
| **04** | **Workflow Detail Role: Admin TPS (`R2`)** | Lapis 2 (Per Role) | Dashboard (+ *trust score*) -> Input Setoran Harian / Import Dokumen CSV -> Peta (Forecast 30 hari, Saran Pengalihan, Rute OSRM) -> Digital Time-Slot Booking Truk ke TPA (cek kuota dinamis `Penuh? Ya/Tidak`) -> Terima Laporan -> Audit Log -> AI Daur Ulang. |
| **05** | **Workflow Detail Role: Pemantau KLHK/DLH (`R3`)** | Lapis 2 (Per Role) | Dashboard (+ *trust score*) -> Peta 5 Tab (termasuk Rekomendasi Titik TPS Baru) -> Update Status Kendala TPA (`Normal`/`Hujan`/`Alat Berat Terbatas`) -> Laporan Peringkat & Ekspor Dokumen PDF/CSV -> Verifikasi Laporan Warga (`BARU -> DIPROSES -> SELESAI`) -> Audit Log. |
| **06** | **Workflow Detail Role: Super Admin (`R4`)** | Lapis 2 (Per Role) | Akses penuh lintas modul -> Filter sumber data (`REAL_OPEN_DATA` vs `SIMULATED_DUMMY`) -> Audit Log global -> Inspeksi Metadata Lengkap AI/CV (*confidence score*, *cosine/jaccard*, *latency*). |
| **07** | **Alur Kritis Lintas-Role & Pipeline AI/CCTV** | Lapis 3 (Swimlane / Proses Terpadu) | 3 interaksi paling penting untuk juri: **(A)** CCTV *Object Detection* + Input Admin TPS -> *Skor Kepercayaan Data* & *Audit Log*; **(B)** Update Status Kendala TPA -> Kuota Dinamis *Time-Slot Booking*; **(C)** Laporan Foto Warga -> Peta Sampah Liar -> Tindak Lanjut DLH/TPS. |

---

## 5. Peta Penempatan File Gambar (`.svg` / `.png`) di Proposal & Dokumen Tim

Mengacu pada [template_proposal.md](./template_proposal.md), isi utama proposal dibatasi **maksimum 10–15 halaman** (di luar Daftar Pustaka dan Lampiran). Karena itu, hanya **2 diagram paling berdampak** yang ditaruh di badan proposal (Bab II), sedangkan rincian per role ditempatkan di **Lampiran 1 (Dokumentasi Bukti Kesiapan Teknologi TKT 3–4)**.

> **Struktur Folder Output**:
> - Versi Berwarna: `diagrams/color/01_*.svg` & `01_*.png` s.d. `07_*.svg` & `07_*.png`
> - Versi Hitam-Putih: `diagrams/bw/01_*.svg` & `01_*.png` s.d. `07_*.svg` & `07_*.png`

| Nama File Dasar (`color/` & `bw/`) | Penempatan Tepat di Proposal (`proposal.md` / `.docx`) | Saran Nomor & Caption Gambar di Word | Rekomendasi Versi (Color vs B&W) |
| :--- | :--- | :--- | :--- |
| `01_arsitektur_sistem_end_to_end` | **Bab II — Sub-bab 2.1** *(Konsep Solusi & Kebaruan Teknologi)* | **Gambar 2.1** Arsitektur Sistem dan Integrasi Modul Geospasial–AI (*Computer Vision*, *Forecasting*, dan *Audit Log*) | **Color** untuk PDF/Pitch Deck; **B&W** bila proposal ingin seragam hitam-putih akademis. |
| `07_alur_lintas_role_dan_ai` | **Bab II — Sub-bab 2.2** *(Alur Proses Data & Transformasi Nilai — tepat di bawah tabel Input–Process–Output)* | **Gambar 2.2** Alur Operasional Lintas-Peran (*Object Detection* CCTV, *Dynamic Time-Slot Booking* TPA, dan Tindak Lanjut Laporan Warga) | **Color** (memudahkan juri membedakan aktor/AI); **B&W** untuk versi cetak formal. |
| `02_flowchart_utama_role` | **Lampiran 1 — Bagian 1** *(atau boleh ditaruh di **Bab 2.1** bila halaman masih <13 hal.)* | **Gambar L1.1** Flowchart Navigasi Utama dan Pembagian Hak Akses Berdasarkan Peran Pengguna *(atau Gambar 2.2 jika masuk Bab II)* | **B&W** untuk Lampiran teknis standar; **Color** untuk slide/handoff tim bisnis. |
| `03_workflow_warga` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.2** Flowchart Alur Operasional Pengguna Peran Warga (`R1`) | **B&W** (formal) atau **Color** (presentasi). |
| `04_workflow_admin_tps` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.3** Flowchart Alur Operasional Pengguna Peran Admin TPS (`R2`) | **B&W** (formal) atau **Color** (presentasi). |
| `05_workflow_pemantau_dlh` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.4** Flowchart Alur Operasional Pengguna Peran Pemantau KLHK/DLH (`R3`) | **B&W** (formal) atau **Color** (presentasi). |
| `06_workflow_super_admin` | **Lampiran 1 — Bagian 2** *(Spesifikasi Alur Pengguna)* | **Gambar L1.5** Flowchart Alur Operasional Pengguna Peran Super Admin (`R4`) | **B&W** (formal) atau **Color** (presentasi). |

### Catatan Praktis Memasang `.svg` vs `.png` di Microsoft Word
- **File `.svg`** sangat tajam (*vector*) saat ditempel di Word 2019/2021/365 dan Google Slides/Figma.
- **File `.png` (300 DPI, latar putih solid)** disediakan sebagai cadangan anti-bug jika saat *Export to PDF* dari Word ditemukan teks `.svg` yang bergeser.
- **Metode Rendering**: Karena Mermaid standar sering keterbatasan untuk bentuk *Off-Page Reference* pentagon ke bawah, *Document* bergelombang presisi, *Display* peluru, dan garis siku-siku 90° bebas tumpang tindih ala [example_1.webp](./flowchart_rulesAndExample/example_1.webp) & [example2.png](./flowchart_rulesAndExample/example2.png), maka:
  1. Di dalam `workflow.md`, tetap dicantumkan kode **Mermaid** agar mudah dibaca langsung di editor Markdown/GitHub.
  2. Untuk file ekspor **`diagrams/color/*.svg`** dan **`diagrams/bw/*.svg`** (plus `.png` 300 DPI), kita generate menggunakan **generator SVG geometris presisi (Python/Node)** yang menggambar ke-12 simbol [rules.jpg](./flowchart_rulesAndExample/rules.jpg) dengan garis siku-siku 90° rapi dan font konsisten (*Segoe UI / Arial*), lalu merasterkannya ke `.png` 300 DPI! Hasilnya jauh lebih bersih, proporsional untuk A4 Word, dan 100% patuh pada [rules.jpg](./flowchart_rulesAndExample/rules.jpg).

---

## 6. Rencana Struktur Isi `workflow.md`

Saat dieksekusi setelah rencana ini disetujui, `D:\ProjectWeb\webSampah\workflow.md` akan berisi 7 bagian ringkas dan siap pakai:
1. **Ringkasan Sistem, Link Prototype, & Status Implementasi** (tabel sinkronisasi Repo vs Rencana Terbaru + daftar *cleanup* Marketplace).
2. **Matriks Hak Akses (RBAC) & Siklus Status Data** (kapasitas TPS, laporan sampah liar, tiket truk, kondisi TPA).
3. **Lapis 1 — Arsitektur End-to-End & Flowchart Utama Role** (penjelasan + Mermaid `01` & `02` + link ke file `diagrams/color/` & `diagrams/bw/`).
4. **Lapis 2 — Flowchart Detail per Role (`R1–R4`)** (penjelasan + Mermaid `03`–`06` + link ke file gambar).
5. **Lapis 3 — Alur Kritis Lintas-Role & Pipeline AI/CCTV** (penjelasan + Mermaid `07` + link ke file gambar).
6. **Panduan Penempatan Gambar (`.svg`/`.png`) di Proposal** (tabel persis Bab 2.1, Bab 2.2, Lampiran 1, nomor & caption gambar).
7. **Kebutuhan Teknis & Estimasi Biaya Pengembangan dalam IDR (Handoff Tim Bisnis)** (tabel lengkap PoC, CAPEX Pilot 1 Kota, OPEX Bulanan/Tahunan, & patokan harga B2G SaaS).

---

## 7. Daftar Kebutuhan Teknis & Estimasi Biaya Pengembangan dalam IDR (Untuk Proyeksi Keuangan Tim Bisnis)

Bagian ini menjawab langsung pertanyaan teman bisnis (*"yang kalian butuhin apa aja buat proyeksi keuangan, misal pengembangan UI/UX, dll"*) untuk menyusun **Lembar B — Proyeksi Kas Tim B2G SaaS** di [catatan_bisnis_proposal.md](./catatan_bisnis_proposal.md).

> **Catatan Asumsi Harga (2026 — Skala Tim Startup/Kampus Indonesia)**:
> Angka di bawah menggunakan skenario **Moderat (Base Case)** untuk implementasi **1 Kota/Kabupaten Pilot (15–30 TPS aktif)**, lengkap dengan rentang **Pesimis–Optimis** agar tim bisnis dapat langsung menyusun 3 skenario di Excel/Sheets.

### A. Fase 0 — Biaya PoC Hackathon Saat Ini (TKT 3–4, 2 Minggu)

| Item Kebutuhan PoC | Estimasi Biaya (IDR) | Keterangan |
| :--- | ---: | :--- |
| Hosting Demo & Database (*Free Tier*: Vercel/Railway/SQLite) | Rp0 | Cukup untuk demo juri & uji terbatas. |
| Komputasi Uji AI/CV (*Google Colab / GPU lokal*) | Rp0 – Rp200.000 | Opsional Colab Pro 1 bulan (~Rp165.000) bila training dataset foto besar. |
| Domain Demo (`.my.id` / `.id`) *(opsional)* | Rp50.000 – Rp250.000 | Opsional agar link prototype terlihat profesional saat presentasi. |
| Transportasi & Dokumentasi Validasi Lapangan TPS | Rp300.000 – Rp500.000 | Kunjungan wawancara & pengambilan sampel foto/video CCTV TPS. |
| **Total Fase 0 (PoC Hackathon)** | **Rp350.000 – Rp950.000** | *Menunjukkan efisiensi pengembangan awal oleh tim mahasiswa.* |

---

### B. Fase 1 — Biaya Pengembangan Awal / *Setup* Produksi 1 Kota (*CAPEX — One-Time*, TKT 5–6)

| No | Kategori Kebutuhan Teknis | Rincian Pekerjaan / Item | Estimasi Moderat (IDR) | Rentang (Hemat – Lengkap) |
| :-: | :--- | :--- | ---: | :--- |
| 1 | **Riset UX & Desain UI/UX** | *Design system*, prototipe 4 role (desktop & mobile warga), *usability testing* ke admin TPS & staf DLH, lisensi Figma | **Rp6.000.000** | Rp4.000.000 – Rp8.000.000 |
| 2 | **Pengembangan Web Full-Stack (FE + BE + DB)** | Penyempurnaan Next.js (hapus Marketplace, tambah Audit Log, Tab 5 Rekomendasi TPS Baru, perbaikan RBAC) + migrasi database SQLite ke **PostgreSQL + PostGIS** | **Rp20.000.000** | Rp15.000.000 – Rp25.000.000 |
| 3 | **Pengembangan & Training AI / Computer Vision** | Pengumpulan/anotasi dataset & training model **Object Detection CCTV Kepenuhan TPS** (`Hijau/Kuning/Merah`), model **Object Detection Foto Sampah** (AI Daur Ulang), kalibrasi *forecast* 30 hari, & sewa GPU training | **Rp15.000.000** | Rp10.000.000 – Rp20.000.000 |
| 4 | **Integrasi GIS & Routing Mandiri** | Integrasi 431 batas kelurahan BIG/Kemendagri, kontur DEM, & setup server *routing* OSRM mandiri agar tidak bergantung server publik | **Rp5.000.000** | Rp3.000.000 – Rp7.000.000 |
| 5 | **Integrasi Perangkat CCTV Pilot (5 TPS)** | *Edge / RTSP Gateway* mini-PC untuk menyambungkan CCTV eksisting (5 unit × Rp1.500.000). *(Catatan: bila TPS belum punya CCTV, tambahan kamera IP outdoor Rp1.200.000/unit dapat dimasukkan ke paket setup Pemda)* | **Rp7.500.000** | Rp0 *(RTSP langsung)* – Rp13.500.000 *(+5 kamera baru)* |
| 6 | **QA, Keamanan Data, & Pendaftaran HKI** | Uji beban (*load testing*), audit privasi/keamanan data warga, dokumentasi teknis, & pendaftaran Hak Cipta Program Komputer (DJKI / via Sentra HKI STP UPNVJT) | **Rp2.500.000** | Rp1.500.000 – Rp4.000.000 |
| 7 | **Implementasi Lapangan & Pelatihan (*Onboarding*)** | Transportasi *pilot*, buku panduan digital, & pelatihan langsung operator admin TPS serta staf DLH | **Rp4.000.000** | Rp2.500.000 – Rp6.000.000 |
| | **TOTAL CAPEX PENGEMBANGAN & PILOT 1 KOTA** | | **Rp60.000.000** | **Rp36.000.000 – Rp83.500.000** |

---

### C. Biaya Operasional Rutin Produksi 1 Kota (*OPEX — Bulanan & Tahunan*, 15–50 TPS Aktif)

| No | Kategori Operasional | Rincian Layanan | Biaya / Bulan (IDR) | Biaya / Tahun (IDR) |
| :-: | :--- | :--- | ---: | ---: |
| 1 | **Cloud App Server & Managed Database** | VPS Aplikasi (4 vCPU, 8 GB RAM) + Managed PostgreSQL/PostGIS + *automated daily backup* | **Rp950.000** | **Rp11.400.000** |
| 2 | **Server Inferensi AI / Computer Vision** | *Worker* inferensi terjadwal untuk **1 *snapshot* CCTV per 15–30 menit/TPS** (hemat >90% dibanding *video streaming* 24 jam) + API deteksi foto sampah warga | **Rp600.000** | **Rp7.200.000** |
| 3 | **Object Storage & CDN** | Penyimpanan foto laporan sampah liar, foto AI, arsip *snapshot* CCTV, dan ekspor PDF/CSV (~100–250 GB di S3/Cloudflare R2) | **Rp200.000** | **Rp2.400.000** |
| 4 | **Domain, SSL, Map Tiles, Notifikasi, & Monitoring** | Domain `.id`, SSL, kuota *basemap tiles*, email/notifikasi sistem, & *uptime/error logging* | **Rp250.000** | **Rp3.000.000** |
| 5 | **Pemeliharaan, *Retraining* AI, & *Helpdesk* DLH** | Perbaikan *bug*, pembaruan keamanan, *retraining* berkala model CCTV (penyesuaian cuaca/pencahayaan), & dukungan operasional admin TPS/DLH | **Rp1.500.000** | **Rp18.000.000** |
| | **TOTAL OPEX (Dengan Alokasi Maintenance Tim)** | | **Rp3.500.000 / bln** | **Rp42.000.000 / thn** |
| | *Subtotal OPEX Infrastruktur Murni (Tanpa Retainer Tim — Opsi Tahun 1)* | *Item 1–4 saja (bila maintenance dikerjakan founder/tim inti)* | *Rp2.000.000 / bln* | *Rp24.000.000 / thn* |

---

### D. Acuan Cepat Harga B2G SaaS vs *Avoided Cost* Pemda (Untuk Tim Bisnis)

- **Biaya yang perlu ditutup tim (Tahun 1, 1 Kota Moderat)**: CAPEX Rp60.000.000 + OPEX Rp42.000.000 = **Rp102.000.000** *(atau Rp84.000.000 dengan OPEX infrastruktur murni)*. Tahun 2 dst. tinggal OPEX **Rp42.000.000/tahun** per kota (biaya marjinal tambah kota baru jauh lebih kecil karena kode & model AI sudah jadi).
- **Rekomendasi Paket Harga B2G SaaS ke Pemda/DLH** *(bahan simulasi tim bisnis)*:
  - **Biaya *Setup* & Integrasi Awal**: **Rp50.000.000** *(one-time, Tahun 1)*
  - **Lisensi & Pemeliharaan Tahunan (*SaaS*)**: **Rp72.000.000 / tahun** *(Rp6.000.000 / bulan)*
- **Uji Kewajaran (*Sanity Check*) di Depan Juri**:
  - Total belanja DLH tahun pertama (**Rp122 juta**) hanya **0,035%** dari APBD sampah Kota Bandung (**Rp348 miliar/tahun**).
  - Dengan biaya darurat pengalihan sampah **Rp77 juta/hari** (200 ton × Rp385.000/ton), Pemda sudah menutup biaya sistem **hanya dengan mencegah 2 hari penumpukan darurat dalam setahun**!

---

## 8. Rencana Verifikasi Setelah Eksekusi

Setelah Anda menyetujui rencana ini dan kami mengeksekusinya, hasil akan diverifikasi dengan 4 langkah:
1. **Audit Kelengkapan Fitur & Role**: Memastikan seluruh 8 fitur & 4 role dari [Daftar Fitur Dashboard Sampah.md](./Daftar%20Fitur%20Dashboard%20Sampah.md) terpetakan di `workflow.md` tanpa ada alur `Marketplace`.
2. **Audit Kepatuhan Simbol `rules.jpg`**: Memastikan seluruh diagram menggunakan simbol standar (Terminator, Process, Decision biner Ya/Tidak, Input/Output, Document, Predefined Process, Display, Preparation, On-Page & Off-Page Reference) dan garis siku-siku 90°.
3. **Verifikasi Output Ganda (28 File)**: Memastikan seluruh 7 diagram ter-generate lengkap di `diagrams/color/` (`.svg` + `.png`) dan `diagrams/bw/` (`.svg` + `.png`).
4. **Inspeksi Visual Gambar**: Memeriksa langsung hasil render `.png` berwarna maupun hitam-putih menggunakan `read_file` untuk memastikan teks tajam, tidak tumpang tindih, dan proporsional untuk halaman A4 Word.
