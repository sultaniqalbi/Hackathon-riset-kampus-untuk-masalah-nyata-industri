# Proposal Inovasi — Sustainable Industry Hack 2026

> **Status Dokumen**: Draf kerja kolaboratif (mengikuti struktur [Template_Proposal_Sustainable_Industry_Hack_2026.pdf](./hackathon_upnvjt/berkas/Template_Proposal_Sustainable_Industry_Hack_2026.pdf)). Saat ini **Bab I (Latar Belakang, Rumusan Masalah, & Problem Statement Canvas)** serta **Daftar Pustaka** telah disusun penuh berdasarkan data resmi dan hasil wawancara lapangan; bagian bertanda `[TODO]` disiapkan untuk dilengkapi oleh tim pengembang dan tim bisnis.

---

## Informasi Pendaftaran

| Informasi Pendaftaran | Keterangan Tim |
| :--- | :--- |
| **Judul Inovasi / Solusi** | `[TODO: Tulis nama produk & fungsi utama secara ringkas — mis. SIRKULMAP / BANDUNG WASTE RADAR: PLATFORM GEOSPASIAL KETERTELUSURAN DATA, PREDIKSI KAPASITAS TPS, DAN PENJADWALAN PENGANGKUTAN SAMPAH TERPADU]` |
| **Sub-Fokus Tema** | **Track 3 — Digital Circular Economy** |
| **Mitra Industri / Problem Owner Sasaran** | **BeData Technology Indonesia** *(Mentor Digitalisasi, Data, & Ketertelusuran)* dan **Unit Pengelola Sampah / Dinas Lingkungan Hidup (DLH) Daerah** *(Calon Pengguna Utama Track 3)* |
| **Status Tingkat Kesiapan Teknologi (TKT)** | **TKT 3–4** — *Proof of Concept* & validasi sistem perangkat lunak, algoritma prediksi/rekomendasi, serta alur pelaporan di lingkungan uji terkendali *(disertai data wawancara lapangan)* |
| **Nama Tim** | `[TODO: Nama Tim]` |
| **Ketua Tim** | `[TODO: Nama — NIM — Prodi — Universitas]` |
| **Anggota 1** | `[TODO: Nama — NIM — Prodi — Universitas]` |
| **Anggota 2** | `[TODO: Nama — NIM — Prodi — Universitas]` |
| **Anggota 3 *(opsional)*** | `[TODO: Nama — NIM — Prodi — Universitas]` |
| **Dosen Pendamping *(opsional)*** | `[TODO: Nama — NIDN — Prodi — Universitas]` |

---

## RINGKASAN EKSEKUTIF

`[TODO — Maksimal 250 kata dalam 3 paragraf singkat setelah Bab II–IV selesai: (1) masalah nyata operasional & data TPS–TPA, (2) solusi digital terpadu (input + data trust/audit log, peta geospasial, forecast kapasitas, rekomendasi TPS baru/kelurahan, time-slot booking TPA, laporan warga, dan AI rekomendasi daur ulang), serta (3) kesiapan TKT 3–4, proyeksi efisiensi biaya (CBA avoided cost) untuk Pemda/DLH, dan model bisnis B2G SaaS.]`

*Kata kunci:* `[TODO: maksimal 5, urut abjad, huruf miring]`

---

## BAB I. PENDAHULUAN

### 1.1 Latar Belakang

Sektor industri pengolahan merupakan kontributor terbesar terhadap Produk Domestik Bruto (PDB) nasional dengan porsi sekitar 19,07%, namun masih dihadapkan pada persoalan serius pengelolaan limbah dan efisiensi sumber daya menuju target *Net Zero Emission* (NZE) tahun 2060. Berdasarkan data Sistem Informasi Pengelolaan Sampah Nasional (SIPSN) Kementerian Lingkungan Hidup dan Kehutanan (KLHK) tahun 2024 dari pelaporan 313–338 kabupaten/kota, total timbulan sampah Indonesia mencapai 33,8 hingga 36,9 juta ton per tahun, dengan sekitar 40,2% (13,5–13,6 juta ton) belum terkelola secara optimal (KLHK, 2024). Kondisi pelaporan yang belum mencakup seluruh 514 kabupaten/kota tersebut juga mencerminkan persoalan mendasar pada aspek integrasi dan keterlacakan data persampahan daerah. Padahal, kajian Kementerian PPN/Bappenas bersama UNDP menunjukkan bahwa penerapan ekonomi sirkular pada sektor prioritas di Indonesia berpotensi menambah PDB nasional sebesar Rp593–638 triliun, menciptakan 4,4 juta lapangan kerja hijau, menekan timbulan limbah hingga 18–52%, serta menurunkan emisi gas rumah kaca sebesar 126 juta ton $\text{CO}_2$ pada tahun 2030 (Bappenas & UNDP, 2021).

Tekanan antara pertumbuhan timbulan sampah dan keterbatasan infrastruktur pengelolaan tampak nyata pada studi kasus kawasan perkotaan padat seperti Kota Bandung dan wilayah Bandung Raya. Total timbulan sampah Kota Bandung mencapai 1.400 hingga 1.600 ton per hari, sementara kuota pembuangan menuju Tempat Pemrosesan Akhir (TPA) Regional Sarimukti dibatasi sekitar 970–983 ton per hari atau maksimal sekitar 170 rit pengangkutan per hari akibat kondisi TPA yang telah mengalami kelebihan kapasitas (*overload*) saat melayani lima wilayah administratif menjelang rencana transisi ke TPPAS Legok Nangka pada 2030 (Pemerintah Kota Bandung, 2024). Di sisi lain, Pemerintah Kota Bandung melalui Dinas Lingkungan Hidup (DLH) mengalokasikan anggaran pengelolaan sampah sekitar Rp348 miliar per tahun—dengan biaya pengolahan/pengalihan darurat mencapai kisaran Rp385.000 per ton (Pemerintah Provinsi Jawa Barat, 2024; Detikcom, 2024)—sehingga setiap ketidakefisienan logistik, salah arah distribusi sampah, maupun keterlambatan penarikan berimplikasi langsung pada pembengkakan biaya operasional daerah.

Observasi dan wawancara langsung yang tim lakukan terhadap pengelola salah satu Tempat Penampungan Sementara (TPS) 3R yang melayani dua kecamatan (Rancasari dan Buahbatu, hampir 100 RW) di Bandung mengungkap empat masalah operasional dan tata kelola data yang saling berkaitan. Pertama, **keterlambatan pengangkutan dari TPS ke TPA Sarimukti**: antrean truk di TPA dapat mencapai 2–5 km hingga sopir harus menginap, diperparah kondisi jalan curam dan licin saat musim hujan yang membuat penarikan tertunda 2–3 hari bahkan pernah terhenti 1–2 bulan akibat keterbatasan armada. Kedua, **ketimpangan kapasitas olah TPS terhadap beban wilayah**: sebelum penertiban dan pengalihan sebagian RW ke skema "jemput bola" langsung ke TPA, volume sampah masuk mencapai 60–70 ton per hari (3 tronton/hari), jauh melampaui kapasitas mesin pemilah *gibrik* sebesar 5 ton per hari (yang sejatinya mampu memangkas residu ke TPA menjadi hanya 1–2 ton per hari), sehingga potensi material daur ulang ikut terbuang mentah ke TPA. Ketiga, **rendahnya akurasi pencatatan data harian**: meskipun TPS telah melapor secara daring melalui *spreadsheet* beserta dokumentasi foto dan pemakaian BBM, fasilitas TPS tidak memiliki alat timbangan sehingga seluruh angka tonase harian hanya bersifat perkiraan (*dikira-kira*). Keempat, **masih adanya penumpukan sampah liar** di tepi sungai dan jembatan pada kawasan rawan banjir tanpa sistem pelaporan warga yang terhubung secara geospasial ke unit penanganan berwenang.

Berangkat dari temuan empiris tersebut, solusi digital pada ranah *Digital Circular Economy* tidak dapat hanya berupa papan informasi statis atau aplikasi jual-beli terpisah, melainkan harus berfokus pada **efisiensi operasional pengangkutan, akurasi serta transparansi data persampahan, dan optimalisasi aliran material daur ulang** yang sekaligus menekan pemborosan biaya publik (*avoided cost*). Sistem pemantauan geospasial terpadu yang menggabungkan pelaporan terstruktur dengan *skor kepercayaan data* dan *riwayat perubahan data (audit log)*, peramalan kapasitas TPS serta rekomendasi titik TPS baru dan pemetaan kelurahan, penjadwalan slot waktu truk (*digital time-slot booking*) serta status kendala TPA, pelaporan titik sampah liar berbasis foto warga, hingga rekomendasi produk daur ulang berbasis *machine learning* berpotensi memangkas waktu tunggu armada, memperpanjang usia pakai TPA, dan mendorong material bernilai masuk ke fasilitas pengolahan TPS 3R. Secara tidak langsung, penataan aliran sampah dan penanganan cepat titik sampah liar di sekitar aliran sungai juga memberikan dampak turunan (*downstream impact*) bagi mitigasi banjir lokal, penurunan beban pencemaran lindi dan emisi, serta peningkatan kualitas kesehatan lingkungan masyarakat, dengan arsitektur data yang selaras dengan standar SIPSN sehingga dapat direplikasi pada kawasan industri dan perkotaan lain termasuk Surabaya, Sidoarjo, dan Gresik di Jawa Timur.

---

### 1.2 Rumusan Masalah

Berdasarkan analisis kebutuhan lapangan dan pemangku kepentingan pengelolaan sampah perkotaan, rumusan masalah utama tim disusun mengikuti kerangka standar program (*Siapa – Masalah – Dampak – Alasan*) sebagai berikut:

> **"Dinas Lingkungan Hidup (DLH) dan pengelola TPS/TPS 3R perkotaan menghadapi keterputusan data operasional yang belum akurat (estimasi tanpa timbangan), ketidakseimbangan beban kapasitas TPS terhadap sebaran timbulan kelurahan, kemacetan antrean truk menuju TPA (hingga 2–5 km saat musim hujan), serta lambatnya deteksi titik sampah liar, yang berdampak pada penumpukan sampah di TPS, terbuangnya material potensial daur ulang langsung ke TPA *overload*, dan pembengkakan biaya operasional pengangkutan serta penanganan darurat, sehingga penting diselesaikan sekarang karena keterbatasan daya tampung TPA regional menuntut tata kelola data yang terverifikasi, efisien secara biaya, dan mampu mempercepat transisi ekonomi sirkular daerah."**

| Komponen Problem Statement Canvas | Uraian Hasil Identifikasi Tim |
| :--- | :--- |
| **Siapa yang mengalami masalah ini?** | Dinas Lingkungan Hidup (DLH) / Pemda sebagai regulator dan pengelola anggaran, pengelola/admin TPS dan TPS 3R di lapangan, serta masyarakat terdampak penumpukan dan titik sampah liar. |
| **Apa masalah spesifiknya?** | (1) Pencatatan tonase harian TPS masih *dikira-kira* di *spreadsheet* tanpa jejak audit atau indikator kepercayaan data; (2) Tidak ada peramalan kepenuhan TPS maupun rekomendasi rute kelurahan ke TPS3R berkapasitas sisa; (3) Antrean bongkar truk TPS–TPA tidak terjadwal sehingga menumpuk 2–5 km saat jalur licin/hujan; (4) Laporan titik sampah liar di sungai/jembatan belum terintegrasi secara geospasial. |
| **Apa dampak masalah ini bila dibiarkan?** | Sampah menumpuk di TPS hingga berminggu-minggu (terpaksa dibakar darurat), material plastik/organik yang seharusnya bisa diolah di TPS 3R terbuang langsung ke TPA Sarimukti yang sudah *overload*, biaya BBM/lembur truk dan penanganan darurat meningkat, risiko sumbatan sungai/banjir meningkat, dan pengambilan kebijakan daerah bertumpu pada data yang tidak presisi. |
| **Mengapa penting diselesaikan sekarang?** | Kuota pembuangan ke TPA regional sudah sangat ketat menjelang target relokasi 2030, anggaran operasional persampahan daerah sangat besar (±Rp348 miliar/tahun di Bandung), dan tuntutan keterbukaan serta validitas data SIPSN KLHK maupun pelaporan ESG semakin mendesak. |
| **Bukti/data pendukung yang dimiliki tim** | Wawancara langsung berdurasi 20 menit 48 detik dengan pengelola TPS 3R wilayah Rancasari–Buahbatu (mengungkap ketiadaan timbangan, antrean TPA 2–5 km, beban 60–70 ton/hari vs mesin 5 ton/hari, dan titik sampah liar sungai) serta data pendukung SIPSN KLHK 2024, kajian Bappenas–UNDP, dan data operasional DLH Kota Bandung. |

---

## BAB II. SOLUSI INOVASI DEEPTECH (WASTE-TO-VALUE) `[TODO: Tim Teknis / FE & BE-ML]`
- **2.1 Konsep Solusi & Kebaruan Teknologi**: Fokus pada ***Object Detection* CCTV Pemantauan Kepenuhan TPS** (status otomatis Hijau/Kuning/Merah), **Skor Kepercayaan Data & Audit Log**, **Forecasting Kapasitas TPS & Rekomendasi Titik TPS Baru**, **Digital Time-Slot Booking & Status Kendala TPA**, **Pemetaan Geospasial Kelurahan + Laporan Sampah Liar Warga**, serta **AI Rekomendasi Produk Daur Ulang** dengan input teks maupun ***Object Detection* Foto** *(sesuai [Daftar Fitur Dashboard Sampah.md](./Daftar%20Fitur%20Dashboard%20Sampah.md))*.
- **2.2 Alur Proses Data & Transformasi Nilai (*Input – Process – Output*)**.
- **2.3 Proyeksi Dampak Ekonomi Sirkular & Lingkungan** (terkuantifikasi dari pengurangan residu ke TPA dan efisiensi logistik).

## BAB III. KESIAPAN TEKNOLOGI (TKT 3–4) & RENCANA PENGEMBANGAN (TKT 5–6) `[TODO: Tim Teknis]`
- **3.1 Bukti Kesiapan Teknologi Saat Ini (TKT 3–4)**: Tangkap layar aplikasi berjalan, hasil pengujian model *forecasting* / AI rekomendasi daur ulang / *trust score*, dan log uji coba.
- **3.2 Rencana Pengembangan Menuju TKT 5–6 (Bulan 3–4)**: Rencana uji coba *pilot* bersama mentor digitalisasi (**BeData Technology Indonesia**) dan unit pengelola sampah / DLH.
- **3.3 Protokol Keselamatan, Keamanan Data, dan K3**: Perlindungan privasi pelapor warga, integritas *audit log*, dan K3 penanganan titik sampah liar.

## BAB IV. STUDI KELAYAKAN, MODEL BISNIS & STRATEGI HILIRISASI `[TODO: Tim Bisnis]`
> *Mengacu panduan lengkap pada [catatan_bisnis_proposal.md](./catatan_bisnis_proposal.md)*:
- **4.1 Studi Kelayakan 4 Aspek** (Teknis, Pasar — Bandung & koridor Jawa Timur, Finansial — CBA *Avoided Cost* untuk DLH + Proyeksi B2G SaaS tim dalam 3 skenario, Regulasi/HKI).
- **4.2 Business Model Canvas (BMC v1)** (Warga/TPS = *end-user* gratis; DLH/Pemda/BUMD = *paying customer* B2G / sponsor ESG).
- **4.3 Kemudahan Adopsi Lapangan & Peta Jalan Hilirisasi**.

## BAB V. PROFIL TIM & KOMITMEN PELAKSANAAN `[TODO: Ketua Tim]`
- **5.1 Komposisi Tim Lintas Kompetensi** *(Pastikan status konfirmasi ke panitia terkait syarat afiliasi UPNVJT sesuai temuan di [01_informasi_program.md](./hackathon_upnvjt/01_informasi_program.md))*.
- **5.2 Pernyataan Komitmen Program 5 Bulan**.

---

## DAFTAR PUSTAKA

*(Gaya APA edisi 7, urut abjad — lengkapi tautan URL sumber primer saat finalisasi PDF)*

Bappenas, & UNDP. (2021). *The economic, social, and environmental benefits of a circular economy in Indonesia*. Kementerian Perencanaan Pembangunan Nasional (Bappenas).

Detikcom. (2024). *Data pengalihan pengolahan sampah dan skema tipping fee Pemerintah Kota Bandung*. https://www.detik.com

Kementerian Lingkungan Hidup dan Kehutanan (KLHK). (2024). *Sistem Informasi Pengelolaan Sampah Nasional (SIPSN): Capaian kinerja pengelolaan sampah tahun 2024*. https://sampahnasional.kemenlh.go.id/

Pemerintah Kota Bandung. (2024). *Pengelolaan dan pembatasan ritasi pengangkutan sampah Kota Bandung menuju TPA Regional Sarimukti*. https://www.bandung.go.id

Pemerintah Provinsi Jawa Barat. (2024). *Alokasi anggaran dan strategi penanganan darurat sampah di Kota Bandung*. https://jabarprov.go.id

Pengelola TPS 3R Wilayah Rancasari–Buahbatu. (2026, 9 Desember). *Wawancara lapangan alur pengelolaan sampah, kendala pengangkutan TPA Sarimukti, dan pencatatan volume TPS 3R* [Transkrip wawancara primer].
