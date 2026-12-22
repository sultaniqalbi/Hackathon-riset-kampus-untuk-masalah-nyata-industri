# Brief Proyek untuk Penyusunan Latar Belakang Proposal (Berbasis Data)

Gunakan dokumen ini sebagai konteks lengkap untuk menyusun **Bab 1.1 (Latar Belakang)** proposal kompetisi kami agar ringkas, tajam, dan ketat berbasis data/referensi nyata.

---

## 1. Konteks Lomba
- **Nama Kompetisi**: *Sustainable Industry Hack 2026* (diselenggarakan oleh Science and Technology Park [STP] & LPPM UPN "Veteran" Jawa Timur, didukung Kemendiktisaintek RI & LPDP; situs resmi `https://hackathonupnvjt.id`).
- **Tema Besar**: *"Sinergi Deeptech untuk Mendorong Hilirisasi Inovasi Waste to Value"*.
- **Track yang Dipilih — Track 3: *Digital Circular Economy***:
  - **Pertanyaan Tantangan**: *"Bagaimana sistem data dapat melacak material, menghubungkan pemasok dan pembeli, serta menghasilkan bukti yang andal bagi pengguna dan regulator?"*
  - **Ruang Lingkup**: Ketertelusuran, integrasi data, pencocokan pemasok dan pembeli, serta *dashboard* rantai pasok hijau.
  - **Luaran yang Diharapkan**: *Dashboard*, *Dataset*, Sistem pengujian, Rencana integrasi.
  - **Calon Pengguna**: Pemerintah daerah (DLH/KLHK) dan unit pengelola sampah.
- **Mitra Industri Terkait di Lomba**: *BeData Technology Indonesia* (mentor digitalisasi, data, dan ketertelusuran), *PT Citra Melati Alam Prima* (validasi teknologi/regulasi lingkungan), *PT Landas Pacu Inovasi Indonesia* (mentor kelayakan bisnis & hilirisasi).
- **Bobot Penilaian Seleksi Proposal**: Urgensi & Relevansi Masalah (20%), Kebaruan & Kedalaman Teknologi (20%), Potensi Adopsi & Komersialisasi (20%), Kelayakan & Kompetensi Tim (15%), Dampak Lingkungan & Ekonomi (15%), Kualitas Proposal & Rencana Kerja (10%).
- **Syarat Kematangan & Aturan Template**: Minimal TKT 3–4 (*proof of concept* diuji di lingkungan terbatas/lab); total isi proposal maks. 10–15 halaman; sitasi **APA edisi 7**. Panduan resmi Bab 1.1 meminta menghubungkan konteks makro nasional (kontribusi PDB industri pengolahan ~19,07%, timbulan limbah, ekonomi sirkular, dan target *Net Zero Emission* 2060) dengan masalah operasional spesifik di lapangan beserta data resmi dan tahunnya.

---

## 2. Profil Proyek Kami (Dashboard Geospasial Pengelolaan Sampah)
- **Konsep Inti**: Aplikasi web geospasial terpadu (*satu fitur = satu tampilan*) untuk membantu DLH/Pemda dan pengelola TPS/TPS 3R memantau kapasitas, menjaga keabsahan data harian, mengoptimalkan alur pengangkutan TPS–TPA, menangani laporan sampah liar, dan merekomendasikan olahan daur ulang.
- **Role Pengguna**: `Super Admin`, `Admin TPS`, `Pemantau (KLHK/DLH)`, dan `Warga`.
- **8 Fitur Inti** *(tanpa marketplace)*:
  1. **Landing Page & Login**: Penjelasan sistem, login per role, FAQ, chatbot bantuan.
  2. **Dashboard**: Daftar TPS (nama, alamat, volume terkini, status kapasitas otomatis dari *Object Detection* CCTV TPS, **skor kepercayaan data** untuk Admin TPS & Pemantau) + navigasi fitur.
  3. **Input Data (`Admin TPS`)**: Form setoran harian (tanggal, volume, jenis sampah) & *upload* CSV massal.
  4. **Peta Geospasial (5 Modul)**:
     - *Tab TPS*: status warna kapasitas (**Hijau/Kuning/Merah** otomatis dari **Object Detection CCTV TPS**, bukan input manual warga), detail kapasitas/olahan, *forecast* volume 1 bulan & tanggal penuh, saran pengalihan jika diprediksi penuh.
     - *Tab Kelurahan/Desa*: sebaran volume per kelurahan & rekomendasi kirim ke TPS terdekat (jarak + sisa kapasitas).
     - *Tab Titik Sampah Liar / Sungai*: pemetaan titik rawan sampah liar dari laporan warga.
     - *Tracking Truk TPS–TPA (Sistem Ticketing)*: pelacakan truk, **Digital Time-Slot Booking** (kuota bongkar per 30 menit agar truk tidak menumpuk di TPA), dan **Tombol Status Kendala TPA** (`Normal`, `Jalur Becek/Hujan`, `Alat Berat Terbatas`).
     - *Rekomendasi Titik Lokasi TPS Baru*: analisis area timbulan tinggi yang jauh dari TPS / sering penuh.
  5. **Laporan & Tindak Lanjut (`Pemantau` & `Admin TPS`)**: Ringkasan & peringkat TPS, ekspor PDF/CSV, kelola laporan masuk.
  6. **Upload Laporan Sampah (`Warga`)**: Lapor titik sampah liar/sungai + bukti foto.
  7. **Riwayat Perubahan Data (*Audit Log*)**: Pencatatan riwayat input/edit/hapus setoran, status kendala TPA, dan tindak lanjut laporan demi menjaga *skor kepercayaan data*.
  8. **AI Rekomendasi Daur Ulang (Teks & *Object Detection* Foto)**: Input jenis sampah lewat tulisan atau **foto (*Object Detection* otomatis mengenali jenis sampah bagi warga yang tidak tahu)** → prediksi ML produk daur ulang yang cocok (`Super Admin` melihat metadata seperti *confidence score*; role lain melihat hasil *inference*).
- **Arah Model Bisnis (untuk konteks Bab I & IV)**:
  - **Gratis** untuk warga dan petugas TPS; pelanggan pembayar adalah **Pemda/DLH/BUMD** (model **B2G SaaS / lisensi tahunan**, atau CSR/ESG).
  - *Value proposition* memakai **Cost-Benefit Analysis (CBA) berbasis *avoided cost*** (biaya BBM/lembur antrean truk, biaya *cleanup* darurat, dan beban TPA yang berhasil dihemat jauh lebih besar dari biaya langganan) + **SROI** sebagai dampak turunan (mitigasi banjir lokal, pengurangan polusi/emisi, dan kesehatan lingkungan).
  - Studi kasus validasi lapangan awal berada di **Bandung**, namun arsitektur data disiapkan kompatibel dengan **SIPSN KLHK** untuk replikasi ke kota/kabupaten lain (termasuk Surabaya/Sidoarjo/Gresik di Jawa Timur).

---

## 3. Fakta Primer Hasil Wawancara Lapangan (TPS 3R Rancasari–Buahbatu, Bandung)
1. **Tidak ada alat timbangan di TPS**: Pelaporan ke DLH sudah daring pakai *spreadsheet* + foto + BBM, tetapi seluruh angka tonase/kilogram hanya *dikira-kira*.
2. **Kemacetan & keterlambatan pengangkutan TPS–TPA Sarimukti**: Antrean truk mencapai **2–5 km** (mobil sampai menginap), makin parah saat musim hujan karena jalan TPA curam/licin (ada truk terguling), membuat penarikan tertunda 2–3 hari hingga pernah 1–2 bulan saat armada terbatas.
3. **Ketimpangan kapasitas TPS**: Beban 2 kecamatan (~100 RW) sempat mencapai **60–70 ton/hari** (3 tronton/hari), sementara kapasitas mesin pemilah *gibrik* hanya **5 ton/hari** (padahal bila diolah, residu ke TPA turun menjadi hanya 1–2 ton/hari). Sebagian RW dialihkan ke skema "jemput bola" langsung ke TPA sehingga sampah berpotensi daur ulang terbuang tanpa diolah.
4. **Titik sampah liar di area rawan banjir**: Masih ada tumpukan sampah liar di tepi sungai/jembatan (mis. sekitar kawasan Telkom) yang belum terlaporkan secara cepat dan terpadu ke Satuan Wilayah Kerja (SWK) DLH.

---

## 4. Instruksi Tugas untuk Claude

Tolong susun **Bab 1.1 Latar Belakang** untuk proposal di atas dengan ketentuan ketat berikut:
1. **Ringkas, padat, dan langsung ke inti** (3–4 paragraf saja, tidak bertele-tele, panjang sekitar 350–500 kata).
2. **Ketat berbasis data & sumber tepercaya**:
   - Gunakan dan verifikasi data kuantitatif terbaru dari sumber resmi (seperti **SIPSN KLHK**, **BPS / SLHI**, **Bappenas–UNDP**, **DLH/Pemkot Bandung** tentang timbulan, kuota/ritasi TPA Sarimukti, anggaran/biaya angkut, dan kajian jurnal relevan terkait *digital waste management* / akurasi data TPS / dampak sampah sungai).
   - **Jangan mengarang angka atau sitasi**. Cantumkan sumber lengkap format **APA edisi 7** di bagian Daftar Pustaka di bawahnya, dan tandai jika ada data yang perlu saya verifikasi manual.
3. **Alur logis piramida terbalik**:
   - Paragraf 1: Konteks makro nasional (PDB industri pengolahan 19,07%, data timbulan & gap pelaporan/pengelolaan SIPSN, potensi ekonomi sirkular & NZE 2060).
   - Paragraf 2: Konteks data & anggaran regional (tekanan kapasitas TPA regional Bandung & biaya pengelolaan/angkut sampah).
   - Paragraf 3: Masalah spesifik di lapangan (4 temuan wawancara TPS 3R di atas — fokus pada ketiadaan timbangan/akurasi data, antrean truk 2–5 km, ketimpangan kapasitas olah TPS, dan sampah liar sungai).
   - Paragraf 4: Urgensi solusi digital *Circular Economy* berbasis efisiensi operasional, ketertelusuran/kepercayaan data (*avoided cost* untuk Pemda), dan dampak turunan lingkungan/mitigasi banjir/kesehatan.
