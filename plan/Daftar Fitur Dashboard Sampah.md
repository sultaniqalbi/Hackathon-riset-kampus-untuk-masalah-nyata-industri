# Daftar Fitur: Dashboard Geospasial Pengelolaan Sampah (Bandung)

**Prinsip tampilan:** Satu fitur = satu tampilan.

## Role Pengguna
- **Super Admin**: Akses penuh ke seluruh fitur dan metadata sistem.
- **Admin TPS**: Input data setoran TPS miliknya, kelola laporan masuk, lihat riwayat perubahan data, serta *booking* pengangkutan truk ke TPA.
- **Pemantau (KLHK/DLH)**: Melihat seluruh data TPS, peta, laporan/peringkat, terima laporan, serta riwayat perubahan data.
- **Warga**: Melihat status TPS & peta, serta mengirim laporan titik sampah.

---

## 1. Landing Page & Login
- Penjelasan singkat sistem dan profil tim
- Login sesuai role pengguna
- Halaman FAQ
- Chatbot bantuan interaktif (gaya asisten belanja seperti Shopee)

## 2. Dashboard
Seluruh role menampilkan daftar semua TPS di Bandung (dengan **status kapasitas** diperbarui otomatis melalui *Object Detection* CCTV TPS) beserta akses tombol navigasi sesuai hak akses masing-masing:

| Role | Kolom Tabel TPS yang Ditampilkan | Tombol Navigasi / Aksi |
| :--- | :--- | :--- |
| **Admin TPS** | Nama, alamat, volume terkini, status kapasitas, skor kepercayaan data | Peta, Input Data, Terima Laporan, Riwayat Perubahan Data |
| **Pemantau (KLHK/DLH)** | Nama, alamat, volume terkini, status kapasitas, skor kepercayaan data | Peta, Terima Laporan, Riwayat Perubahan Data |
| **Warga** | Nama, alamat, volume terkini, status kapasitas | Peta, Kirim Laporan |
| **Super Admin** | Seluruh kolom & data sistem | Akses semua fitur |

## 3. Input Data (`Admin TPS`)
- Form setoran harian: tanggal, volume, dan jenis sampah
- Upload file CSV untuk input data banyak sekaligus (*bulk import*)

## 4. Peta Geospasial

### 4.1 Tab TPS
- Titik seluruh TPS dengan warna penanda status kapasitas (**Hijau** = Normal/Aman, **Kuning** = Hampir Penuh, **Merah** = Penuh) yang dideteksi secara **otomatis melalui *Object Detection* pada CCTV TPS** (tidak bergantung pada input manual warga/petugas, sekaligus menjadi pembanding *skor kepercayaan data*)
- Detail saat diklik: alamat, volume terkini, kapasitas maksimum, status deteksi CCTV TPS, jenis sampah yang bisa diolah, dan total sampah terdaur ulang
- *Forecast* volume 1 bulan ke depan beserta perkiraan tanggal penuh
- Saran pengalihan ke TPS lain jika diprediksi akan penuh

### 4.2 Tab Kelurahan/Desa
- Volume sampah dan persebarannya per kelurahan/desa
- Rekomendasi pengiriman sampah ke TPS terdekat beserta jarak dan sisa kapasitas
  - *Contoh:* `"Kelurahan A 5.000 kg, kirim ke TPS 1 (3 km)"`

### 4.3 Tab Titik Sampah Liar / Sungai
- Pemetaan lokasi sungai atau titik yang sering mengalami penumpukan sampah liar berdasarkan agregasi laporan warga

### 4.4 Tracking Truk TPS–TPA (Sistem Ticketing)
Dirancang untuk mengatasi kemacetan dan penumpukan antrean truk pengangkut menuju TPA (terutama saat musim hujan):
- **Pelacakan Pengangkutan**: Pantau status pergerakan truk dari TPS ke TPA
- **Digital Time-Slot Booking**: Kapasitas bongkar TPA dibagi ke dalam slot waktu terjadwal (misalnya kuota 4 truk per 30 menit); petugas TPS memilih slot sebelum berangkat
- **Tombol Status Kendala TPA**: Admin TPA memperbarui kondisi operasional lapangan secara *real-time* (`Normal`, `Jalur Becek/Hujan`, `Alat Berat Terbatas`)

### 4.5 Rekomendasi Titik Lokasi TPS Baru
- Analisis geospasial area kelurahan/RW dengan timbulan sampah tinggi, jarak ke TPS terdekat jauh, atau TPS eksisting sering penuh untuk merekomendasikan titik lokasi TPS baru

## 5. Laporan & Tindak Lanjut (`Pemantau` & `Admin TPS`)
- Ringkasan seluruh TPS beserta peringkat kinerja
- Ekspor laporan ke format PDF atau CSV
- Pengelolaan & penerimaan laporan titik sampah masuk (`Terima Laporan`)

## 6. Upload Laporan Sampah (`Warga`)
- Formulir pelaporan titik sampah liar/sungai disertai unggah bukti foto (terhubung ke Tab Titik Sampah Liar di Peta dan daftar laporan masuk)

## 7. Riwayat Perubahan Data (*Audit Log*)
- Mencatat riwayat input, edit, dan penghapusan data setoran harian TPS, pembaruan status kendala TPA, serta tindak lanjut laporan warga (lengkap dengan waktu dan pengguna yang mengubah) demi transparansi dan menjaga *skor kepercayaan data*

## 8. AI Rekomendasi Daur Ulang (*Dual Input*: Teks & *Object Detection* Foto)
Pengguna dapat menginput sampah melalui **tulisan/teks** atau **unggah foto** (sistem *Object Detection* otomatis mengenali jenis sampah apabila warga tidak mengetahui jenis sampahnya), lalu model *Machine Learning* menghasilkan rekomendasi produk olahan/daur ulang yang cocok:
- **Super Admin**: Melihat hasil prediksi lengkap beserta seluruh metadata model (*confidence score* deteksi objek & rekomendasi, parameter, dll.)
- **Role Lain**: Melihat hasil deteksi jenis sampah (*inference*) dan rekomendasi produk yang sesuai

---

## Fitur Tambahan (Jika Sempat)
- Simulasi pengalihan beban: tandai satu TPS penuh untuk melihat ke mana volumenya dialihkan

---

## Urutan Pengerjaan
1. **Tahap 1**: Fitur 3 (Input Data), lalu Fitur 2 (Dashboard)
2. **Tahap 2**: Fitur 4 Tab TPS, lalu Tab Kelurahan/Desa
3. **Tahap 3**: Fitur 1 (Landing Page & Login) dan Fitur 5 (Laporan)
4. **Tahap 4 (Pengembangan Lanjutan)**: Fitur 6 (Upload Laporan Warga), Tab Titik Sampah Liar, *Object Detection* CCTV Status Kepenuhan TPS, Tracking Truk TPS–TPA, Rekomendasi Titik TPS Baru, Fitur 7 (Riwayat Perubahan Data / *Audit Log*), serta Fitur 8 (AI Rekomendasi Daur Ulang berbasis Teks & *Object Detection* Foto)

---

## PR / Tindak Lanjut Tim
- [ ] **Riset & Validasi Data**: Cari data pendukung dari paper, literatur, dan kondisi lapangan untuk menyelaraskan dan membuktikan kebenaran inovasi
- [ ] **Tracking Pengangkutan**: Uji implementasi sistem *tracking* kegiatan pengambilan dan pengangkutan sampah
- [ ] **Wawancara Lapangan**: Lakukan wawancara dengan pengelola TPS/TPA terkait masalah riil yang harus diselesaikan
- [ ] **Alur Pengerjaan Paralel**:
  - **UX & Dev**: Sesuaikan alur pengguna (UX) dan pengembangan sistem dengan hasil wawancara serta kondisi lapangan
  - **Bisnis**: Rancang dan validasi model monetisasi/keberlanjutan finansial sistem
