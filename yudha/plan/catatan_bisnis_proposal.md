# Catatan Strategi Bisnis, BMC, & Proyeksi Finansial (Untuk Tim Bisnis)

Dokumen ini menjadi pegangan bagi tim bisnis dalam menyusun **Bab IV (Studi Kelayakan, BMC, & Strategi Hilirisasi)** serta materi *Financial Modeling* dan *One-Page Investment Profile* di **Sustainable Industry Hack 2026** tanpa mengorbankan sifat non-profit/gratis bagi pengguna akhir (warga dan petugas TPS).

---

## 1. Prinsip Utama Model Bisnis: B2G SaaS + CBA (*Avoided Cost*) + SROI

Di ajang **Sustainable Industry Hack 2026**, terdapat sesi *Financial Modeling*, *One-Page Investment Profile*, dan *Investor Meet-Up*. Karena itu, **jangan pernah menulis di BMC bahwa aplikasi tidak memiliki *Revenue Stream***.

Gunakan pendekatan **dua lapisan** agar logis secara bisnis sekaligus sesuai realitas layanan publik:

1. **Sisi Pengguna Akhir & Pembayar (*Two-Tier GovTech / B2G*)**
   - **Pengguna Akhir (*End-User*) — GRATIS**: Warga pelapor dan operator/admin TPS memakai sistem secara gratis agar tidak ada hambatan adopsi di lapangan.
   - **Pelanggan Pembayar (*Paying Customer* / *Early Adopter*) — B2G & CSR**: Pemerintah Daerah / Dinas Lingkungan Hidup (DLH) atau BUMD pengelola persampahan membayar **biaya implementasi (*setup*) + lisensi/langganan tahunan B2G** (dari pos anggaran operasional/digitalisasi persampahan), atau didukung skema **CSR/ESG korporasi** yang membutuhkan data ketertelusuran pengelolaan sampah.
   - *Aturan emas harga*: Biaya langganan B2G yang ditawarkan **harus jauh lebih kecil** daripada total biaya yang berhasil dihemat oleh Pemda/DLH (*avoided cost*).

2. **Dua Lembar Proyeksi Finansial (Wajib Dipisah!)**
   - **Lembar A — Proyeksi Ekonomi Pemda/DLH (Cost-Benefit Analysis / *Avoided Cost* & SROI)**:
     Menunjukkan seberapa besar anggaran daerah yang berhasil dihemat (*avoided cost*) dan nilai manfaat sosial-lingkungan (SROI) saat memakai sistem ini. Ini menjadi senjata utama *Value Proposition* di Demo Day dan argumen ke DLH.
   - **Lembar B — Proyeksi Kas & BEP Tim Pengembang (B2G SaaS)**:
     Menghitung arus kas nyata tim: `(Pendapatan Lisensi/Implementasi B2G + Kontrak Pilot) − (Biaya Pengembangan + Cloud/Server + Pemeliharaan + Dukungan Operasional)`, lengkap dengan **BEP** dan **ROI** usaha tim.
   - *Catatan Penting*: **Jangan menyebut *avoided cost* sebagai *revenue* kas tim**, karena penghematan tersebut dinikmati oleh anggaran Pemda/DLH, bukan masuk ke rekening tim.

---

## 2. Data Acuan Riil DLH Kota Bandung & Temuan Lapangan

Gunakan angka-angka terverifikasi berikut sebagai dasar asumsi proyeksi finansial (jangan memakai angka tebakan polos):

| Parameter Operasional | Angka Acuan Terverifikasi | Sumber |
| :--- | :--- | :--- |
| **Total timbulan sampah Kota Bandung** | **1.400 – 1.600 ton/hari** | Pemkot Bandung / Media & Wawancara TPS 3R (`[07:38]`) |
| **Kuota kirim ke TPA Sarimukti** | **~970 – 983 ton/hari** (**~170 rit/hari**) | Kebijakan operasional Bandung Raya / Pemkot Bandung |
| **Sisa beban yang harus tertangani di hulu/TPS3R** | **~400 – 600+ ton/hari** | Selisih timbulan vs kuota TPA Sarimukti |
| **Anggaran pengelolaan sampah DLH Kota Bandung** | **±Rp348 miliar** (mencakup honor petugas/Gaslah, BBM, pengangkutan, operasional TPS3R/TPST, *tipping fee*) | Pemprov Jabar / Pemkot Bandung |
| **Referensi biaya pengolahan / *tipping fee* pengalihan darurat** | **±Rp385.000/ton** | Berita resmi pengalihan sampah darurat Pemkot Bandung |
| **Rasio reduksi di TPS 3R (hasil wawancara)** | **5 ton masuk → 1–2 ton residu** ke TPA (pengurangan **60%–80%** muatan kirim ke TPA) | [transkrip_wawancara_tps.md](./transkrip_wawancara_tps.md) (`[00:44]`–`[01:44]`) |
| **Beban TPS 2 kecamatan sebelum penertiban** | **60–70 ton/hari** (~100 RW, setara 3 tronton/hari) vs kapasitas mesin olah **5 ton/hari** | [transkrip_wawancara_tps.md](./transkrip_wawancara_tps.md) (`[03:59]`–`[04:20]`, `[17:52]`) |
| **Hambatan antrean TPA Sarimukti** | Antrean truk **2–5 km** (mobil menginap saat hujan/licin); penarikan ke TPS pernah tertunda **2–3 hari** hingga **1–2 bulan** | [transkrip_wawancara_tps.md](./transkrip_wawancara_tps.md) (`[01:57]`–`[02:24]`, `[05:11]`, `[17:41]`) |
| **Kelemahan pencatatan saat ini** | Laporan sudah pakai *spreadsheet* online + foto + BBM, tetapi **tidak ada timbangan** sehingga tonase **dikira-kira** | [transkrip_wawancara_tps.md](./transkrip_wawancara_tps.md) (`[18:43]`–`[20:03]`) |

---

## 3. Komponen Perhitungan Manfaat (*Avoided Cost* & SROI)

### A. Penghematan Langsung (Direct *Avoided Cost* untuk Lembar A)

| Kategori Manfaat | Mekanisme Fitur di Web | Cara Menghitung (Harus Logis & Terikat Fakta Lapangan) |
| :--- | :--- | :--- |
| **1. Efisiensi bahan bakar *idle* & jam tunggu truk** | *Digital Time-Slot Booking* & *Status Kendala TPA* (`4.4`) | Jumlah truk terdampak antrean/hari × jam tunggu yang terpangkas × (konsumsi solar *idle*/jam + biaya lembur sopir/kernet). |
| **2. Pengurangan tonase/ritasi kirim ke TPA melalui pengalihan ke TPS3R** | *Tab Kelurahan/Desa* (`4.2`), *Forecast Kapasitas* (`4.1`), & *AI Rekomendasi Daur Ulang* (`8`) | Tonase sampah terpilah yang berhasil diarahkan ke TPS3R (bukan langsung dibuang mentah ke TPA; pengurangan residu 60–80%) × (*tipping fee* per ton + biaya angkut per rit yang dihemat). |
| **3. Penurunan biaya *cleanup* darurat akibat TPS *overload* & sampah liar** | *Forecast Tanggal Penuh* (`4.1`), *Rekomendasi Titik TPS Baru* (`4.5`), & *Upload Laporan Warga* (`6`) | Kejadian penumpukan parah/titik sampah liar sungai yang dicegah per tahun × biaya mobilisasi alat berat/truk darurat per kejadian. |
| **4. Penghematan waktu rekap administrasi & audit data** | *Input Data/CSV* (`3`), *Skor Kepercayaan Data*, *Audit Log* (`7`), & *Ekspor PDF/CSV* (`5`) | Jam kerja admin TPS & staf DLH yang dihemat saat rekap bulanan × upah standar per jam. |

### B. Dampak Tidak Langsung (Untuk Bagian **SROI**)
Hanya dihitung secara konservatif sebagai pelengkap (dipisah dari penghematan langsung APBD):
- **Mitigasi risiko banjir lokal**: Berkurangnya penyumbatan aliran sungai/jembatan oleh sampah liar akibat pelaporan geospasial warga lebih cepat ditindaklanjuti DLH/SWK.
- **Perpanjangan umur TPA & reduksi emisi metana/GRK**: Setiap ton sampah organik/plastik yang berhasil dialihkan ke TPS3R menunda biaya penutupan/relokasi TPA dan menekan emisi CO₂e.
- **Dampak kesehatan lingkungan**: Penurunan paparan lindi, bau, dan vektor penyakit di sekitar TPS yang mengalami penumpukan berkepanjangan.

### C. Format Proyeksi 3 Tahun & 3 Skenario
Susun proyeksi CBA Pemda **dan** Proyeksi Kas Tim dalam **3 skenario wajib**:
1. **Pesimis**: Adopsi lambat (mis. tahun 1 hanya 25–30% manfaat tercapai, hanya 1 pemda/unit *pilot*).
2. **Moderat (Base Case)**: Adopsi bertahap (tahun 1 efektivitas 50%, tahun 2–3 penuh di 1–2 kota/kabupaten).
3. **Optimis**: Adopsi cepat + ekspansi multi-kota (Bandung + koridor Jawa Timur seperti Surabaya/Sidoarjo/Gresik).

Contoh struktur perhitungan ringkas per lembar:
- **Rumus ROI**:
  $$\text{ROI} = \frac{\text{Total Manfaat (atau Pendapatan)} - \text{Total Biaya}}{\text{Total Biaya}} \times 100\%$$
- **BEP (Bulan)**: Bulan ketika **Nilai Kumulatif Bersih (Manfaat/Pendapatan − Biaya)** mulai bernilai positif ($\ge 0$).

---

## 4. Checklist Anti-Dibantai Juri & Penyelarasan ke Jawa Timur

- [ ] **Jangan klaim "menghilangkan ritasi truk tanpa kejelasan ke mana sampahnya pergi"**: Jelaskan bahwa pengurangan ritasi TPA terjadi karena **sampah diarahkan ke TPS3R yang masih punya kapasitas olah** (mengubah 5 ton masuk → 1–2 ton residu) dan **pengaturan jadwal *time-slot*** memangkas truk menginap/solar *idle*.
- [ ] **Jangan klaim seluruh banjir atau polusi kota selesai oleh satu dashboard**: Pakai persentase kontribusi konservatif (mis. 5–15% pengurangan titik sampah liar di sungai yang cepat tertangani).
- [ ] **Pisahkan angka penghematan Pemda vs arus kas startup tim**: Pastikan tim bisnis menyiapkan dua tabel terpisah di *pitch deck* & proposal.
- [ ] **Cantumkan *Skor Kepercayaan Data* & *Audit Log* sebagai pembeda utama**: Karena wawancara membuktikan TPS belum punya timbangan, fitur ini menjaga integritas data agar proyeksi bisnis dan CBA tetap jujur saat di-audit.
- [ ] **Siapkan skenario replikasi Jawa Timur**: Gunakan Bandung sebagai **studi kasus validasi lapangan awal (TKT 3–4)**, lalu tunjukkan di Bab IV bahwa arsitektur data sistem kompatibel dengan format **SIPSN KLHK** sehingga dapat langsung di-pilot-kan di **DLH Surabaya / Sidoarjo / Gresik** bersama mentor digitalisasi **BeData Technology Indonesia**.
