# Riset Ide Inovasi untuk Kelima Track — Sustainable Industry Hack 2026

Dokumen ini disusun khusus untuk membantu tim melakukan seleksi ide lintas **seluruh 5 track** tanpa bias ke satu track saja, dengan mempertimbangkan profil tim, target kematangan teknologi saat pendaftaran (**TKT 3–4 / *proof of concept***), dan batasan waktu **2 minggu tanpa laboratorium maupun fabrikasi mesin**.

---

## Profil Tim & Strategi Eksekusi 2 Minggu (TKT 3–4)

- **Komposisi Tim**: Disebutkan `3 orang (1 Frontend, 1 Backend & Data/ML, 1 Bisnis, 1 Mahasiswa Tekpang)`.
  - *Catatan komposisi*: Jika berjumlah 3 orang, peran **Bisnis + Mahasiswa Teknologi Pangan (Tekpang)** (atau Bisnis + salah satu peran teknis) dapat dirangkap sesuai ketentuan Buku Panduan Bab 3.3 (tiga kompetensi wajib boleh dirangkap dalam tim minimal 3 orang). Jika menjadi 4 orang (FE, BE/ML, Bisnis, Tekpang), seluruhnya tetap memenuhi syarat tim **3–6 orang**.
- **Keunggulan Gabungan Tim**:
  - **Full-Stack & Data/ML** (FE + BE/ML): Mampu membangun aplikasi web interaktif, API, *dashboard* analitik, *computer vision*, pemodelan prediktif/regresi, simulasi neraca massa, dan *digital twin*.
  - **Mahasiswa Tekpang (*Domain Expert*)**: Menguasai karakteristik limbah organik/agroindustri/pangan, komposisi proksimat (kadar air, abu, serat, protein, karbohidrat, lemak), biokonversi/fermentasi, stabilitas & umur simpan (*shelf-life*), keamanan pangan/pakan, sanitasi/K3, serta proses termal/pengeringan.
  - **Bisnis**: Menguasai *Business Model Canvas*, studi kelayakan finansial (BEP, unit ekonomi, margin), pemetaan regulasi, dan validasi ke *problem owner* / UMKM / industri.
- **Bagaimana Mencapai TKT 3–4 Tanpa Lab/Fabrikasi dalam 2 Minggu?**:
  - Pada track berbasis perangkat lunak/data (**Track 3 & Track 5**), TKT 3–4 dibuktikan langsung dengan **aplikasi/algoritma/kalkulator model bisnis yang berjalan diuji dengan data riil/publik + wawancara validasi 3–5 pengguna/mitra**.
  - Pada track yang biasanya identik dengan material/mesin/sensor (**Track 1, Track 2, & Track 4**), **track tersebut TIDAK dibuang**, melainkan dieksekusi dengan pendekatan ***Software + AI/ML + Physics/Mass-Balance Simulation / Digital Twin*** untuk membuktikan konsep dan akurasi model di atas dataset empiris terpublikasi (TKT 3–4), sebelum nantinya masuk tahap fabrikasi/uji lapangan bersama mentor teknis (**CV REAM**) dan fasilitas **STP/Griya Pangan/Teaching Industry UPNVJT** di Bulan 3–4 (jika lolos 10 tim).

---

## Track 1: Waste to Material & Energy

> **Fokus**: Konversi sampah plastik, biomassa, dan limbah industri menjadi material alternatif atau energi yang memenuhi parameter mutu, berdampak lingkungan terukur, dan layak secara ekonomi.

### 1. Penilaian Kelayakan untuk Tim (2 Minggu, Tanpa Lab/Mesin)
- **Kelayakan Eksekusi 2 Minggu**: **Sedang (dengan Strategi Pemodelan Data, Simulasi Formulasi, & *Computer Vision*)** — *Rendah jika memaksa uji bakar bom kalorimeter atau pembuatan briket fisik terstandar SNI di lab tanpa akses lab*.
- **Strategi Tim**: Memanfaatkan **keahlian Tekpang** (neraca massa, komposisi kimia/proksimat limbah agroindustri & pangan, rasio C/N, kadar air, nilai kalor teoritis) + **Data/ML** (prediksi nilai kalor/HHV, *yield* pirolisis/biokonversi, atau klasifikasi bahan baku lewat foto) + **Frontend** (simulator formulasi interaktif bagi TPS3R/UMKM/industri) + **Bisnis** (kalkulator HPP per kg produk vs harga jual batubara/pupuk/pakan).
- **Mitra Paling Relevan**: **PT Siklus Karya Global (Robries)**, **PT Citra Melati Alam Prima**, **PT Konsulta Semen Gresik** (pemanfaatan RDF/bio-briket).

### 2. Kandidat Ide Realistis (4 Kandidat)

1. **BioFormulate AI: Simulator Formulasi Campuran Bio-Briket / RDF Berbasis Limbah Agroindustri & Plastik *Low-Value***
   - **Konsep**: Aplikasi web berbasis ML yang merekomendasikan rasio campuran bahan baku lokal (mis. ampas tebu, sekam padi, tempurung kelapa, daun sapuan jalan, + plastik *low-value*) untuk memprediksi nilai kalor (HHV), kadar abu, kadar air, kepatuhan SNI briket/spesifikasi RDF industri semen, serta HPP produksi per ton.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model regresi/XGBoost terlatih pada dataset proksimat/ultimat biomassa terbuka (Mendeley) dengan metrik R²/MAE terdokumentasi + antarmuka web simulator formulasi & kalkulator margin ekonomi untuk TPS3R/UMKM.
   - **Peran Tim**: Tekpang (kurasi parameter proksimat, kadar air, batasan SNI & keamanan pembakaran) | BE/ML (latih model prediksi HHV & optimasi rasio linear/ML) | FE (web simulator & visualisasi grafik perbandingan) | Bisnis (analisis unit ekonomi vs batubara & validasi wawancara TPS3R/pabrik).
   - **Kelayakan Tanpa Lab**: **Sedang–Tinggi** (validasi awal berbasis data literatur & uji *cross-validation*; uji bakar fisik dapat dijadwalkan di Bulan 3–4 di Lab/STP UPNVJT).

2. **NutriWaste Optimizer: Sistem Prediksi & Optimasi Biokonversi Limbah Industri Pangan menjadi Pakan *Maggot* BSF / Pupuk Organik**
   - **Konsep**: Platform pendukung keputusan bagi unit TPS3R, peternak *maggot* BSF, dan UMKM pangan untuk menghitung rasio formulasi substrat limbah pangan (ampas tahu, sisa buah/sayur, limbah restoran/pasar) guna menjaga rasio C/N, kadar air ideal (60–70%), estimasi *yield* larva/kasgot, serta standar keamanan kontaminan.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Kalkulator neraca massa & model prediktif berbasis literatur Tekpang/agroteknologi + aplikasi pencatatan *batch* produksi & proyeksi pendapatan kasgot/maggot yang divalidasi lewat wawancara 3–5 pengelola TPS3R/budidaya BSF.
   - **Peran Tim**: Tekpang (formulasi nutrisi substrat, rasio C/N, kelembapan, risiko kontaminasi/mikotoksin) | BE/ML (mesin optimasi campuran & pencatatan *batch*) | FE (dashboard formulasi & jadwal panen) | Bisnis (skema *offtake* pakan ikan/unggas & pupuk ke petani/UMKM).
   - **Kelayakan Tanpa Lab**: **Tinggi** untuk PoC perangkat lunak & formulasi matematis (belum menyertakan uji proksimat larva fisik).

3. **PolymerMix Advisor: Penilai Kualitas Visual & Prediktor Kelayakan Bahan Baku *Upcycling* Plastik (Studi Kasus Robries / TPS3R)**
   - **Konsep**: Aplikasi *computer vision* berbasis web/mobile yang memindai foto tumpukan cacahan/tutup botol plastik (HDPE, PP, PET, kontaminan/multilayer) untuk mengestimasi tingkat kemurnian visual, mendeteksi potensi kontaminan beda titik leleh, serta menghitung estimasi penurunan rasio *reject* sebelum proses pencacahan/peleburan (*hot press*).
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model *transfer learning* (MobileNet/YOLOv8) dilatih pada dataset sampah plastik publik + foto sampel plastik lokal, dengan laporan F1-score/akurasi dan web demo *upload*/kamera.
   - **Peran Tim**: BE/ML (pelatihan model klasifikasi/deteksi & API inferensi) | FE (antarmuka unggah/kamera & laporan kemurnian *batch*) | Tekpang (pengetahuan karakteristik kemasan pangan: PP, HDPE, PET, *multilayer* sachet, residu organik/minyak) | Bisnis (perhitungan penghematan biaya sortir ulang bagi *recycler*).
   - **Kelayakan Tanpa Lab**: **Tinggi** (murni perangkat lunak + foto kemasan plastik rumah tangga yang mudah diperoleh tanpa alat lab).

4. **AgroChar Match: Pemetaan Potensi & Perencana Kelayakan Tekno-Ekonomi *Biochar* dari Limbah Pertanian Jawa Timur**
   - **Konsep**: Web GIS + kalkulator tekno-ekonomi yang memetakan surplus limbah pertanian (sekam padi, bonggol jagung, sabut kelapa) per kabupaten/kota di Jawa Timur, memprediksi *yield biochar* dan potensi sekuestrasi karbon (*carbon credit*), serta merekomendasikan lokasi/skala pirolisis yang layak secara finansial.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Integrasi dataset biomassa + data produksi pertanian BPS/Jatim Open Data dalam dashboard peta interaktif + modul simulasi pirolisis (suhu vs *yield* & HHV).
   - **Peran Tim**: BE/ML (model prediksi *yield* pirolisis & olah data geospasial) | FE (peta interaktif & simulasi kelayakan) | Tekpang (karakterisasi bahan baku lignoselulosa & kadar abu) | Bisnis (studi kelayakan, *unit economics*, & potensi pasar karbon/pertanian).
   - **Kelayakan Tanpa Lab**: **Tinggi** sebagai perangkat lunak analitik & simulasi (TKT 3–4 berbasis data empiris).

### 3. Solusi yang Sudah Ada di Indonesia & Celah yang Belum Tertutup
- **Solusi Eksisting**:
  - **Riset BRIN** (Kelompok Riset Biochar & Adsorben; Pusat Riset Teknologi Konversi Energi) untuk pirolisis lignoselulosa sawit/pertanian menjadi *biochar* dan bio-briket, serta proyek **TPST RDF** pemerintah (Cilacap, Bantargebang, Babakan Siliwangi Bandung).
  - **Robries (PT Siklus Karya Global)** di Sidoarjo yang mengolah plastik pascakonsumsi (tutup botol HDPE) menjadi *polymer sheet* & furnitur.
  - **Riset Kampus Indonesia** (ITS, UGM, Unhas, UPNVJT) mengenai uji laboratorium briket biomassa dan klasifikasi citra bahan baku briket.
- **Celah yang Belum Tertutup**:
  - Mayoritas riset berhenti di skala lab (*one-off recipe*) tanpa **alat bantu digital yang menerjemahkan variasi komposisi limbah harian di TPS3R/UMKM** menjadi rasio campuran terstandar dan proyeksi ekonomi instan.
  - Pengelola TPS3R/UMKM kekurangan **standar kontrol mutu cepat (non-lab)** sebelum material dikirim ke pabrik RDF atau fasilitas *upcycling* seperti Robries.

### 4. Sumber Data Terbuka yang Bisa Dipakai

| Nama Dataset | Portal / URL Sumber | Format | Variabel Utama | Cara Pakai di PoC 2 Minggu |
| :--- | :--- | :--- | :--- | :--- |
| **Biomass Dataset for Higher Heating Value Prediction (315 Samples)** | Mendeley Data (`https://data.mendeley.com`) | XLSX / CSV | 6 kategori biomassa, *proximate analysis* (abu, *volatile matter*, *fixed carbon*), *ultimate analysis* (C, H, O, N, S), HHV | Melatih model ML prediksi nilai kalor bio-briket/RDF pada BioFormulate AI |
| **Basic Information and High Heat Value of Biomass Raw Materials** | Mendeley Data (`https://data.mendeley.com`) | XLSX / CSV | Parameter bahan baku nabati & produk pirolisis (200–800 °C), komposisi unsur, HHV *biochar* | Kurva simulasi suhu vs *yield* dan HHV pada AgroChar Match |
| **Biomass Pyrolysis Dataset (34 Lignocellulosic Biomasses)** | Mendeley Data (`https://data.mendeley.com`) | XLSX / CSV | *Yield* bio-oil/char berdasarkan jenis biomassa, suhu, laju pemanasan, ukuran partikel | Validasi model prediksi hasil pirolisis |
| **FAO Food Loss and Waste (FLW) Database** | FAO (`https://www.fao.org/platform-food-loss-waste/flw-data/en`) | CSV / Web | Persentase susut & sisa pangan per komoditas & rantai pasok (panen, proses, ritel) | Estimasi suplai bahan baku limbah pangan untuk NutriWaste Optimizer |
| **Garbage Classification / TrashNet / Recyclable Plastic Datasets** | Kaggle (`https://www.kaggle.com/datasets`) | JPG/PNG | Citra kategori plastik, kertas, kaca, logam, organik | Pelatihan model *computer vision* PolymerMix Advisor |

---

## Track 2: Smart Waste Factory

> **Fokus**: Rekayasa mesin, otomasi, sensor, AI, IoT, dan sistem kendali pengolahan limbah yang dapat didemonstrasikan, diuji berulang, aman, dan didukung data teraudit.

### 1. Penilaian Kelayakan untuk Tim (2 Minggu, Tanpa Lab/Mesin)
- **Kelayakan Eksekusi 2 Minggu**: **Sedang–Rendah jika wajib demo mesin fisik**, **Sedang–Tinggi jika dieksekusi sebagai *AI Vision Core + Edge/PLC Simulator + Digital Twin + SOP/Manual Operasi*** untuk disambungkan ke fabrikasi CV REAM di Bulan 3–4.
- **Catatan Penting**: Di situs web resmi, contoh Track 2 adalah *mesin pemilah plastik* dan luaran mencakup *prototipe, spesifikasi, SOP, manual operasi, uji efisiensi, proposal pilot*. Dalam 2 minggu tanpa bengkel mesin, tim **tidak disarankan memaksakan perakitan konveyor mekanik dari nol**, melainkan membangun **otak AI/sistem kendali + antarmuka HMI/SCADA/audit log + simulasi *stream* kamera/sensor + dokumen spesifikasi teknis & SOP K3** yang siap dipasangkan ke perangkat fisik pada fase Bulan 3–4 (pendampingan CV REAM).
- **Mitra Paling Relevan**: **PT Siklus Karya Global (Robries)**, **CV REAM**, **PT Konsulta Semen Gresik**, **BeData Technology Indonesia**.

### 2. Kandidat Ide Realistis (4 Kandidat)

1. **SortiVision Web & Edge-Sim: Sistem Inspeksi & Sortir Visual Konveyor Berbasis Webcam + Audit Log Terpadu**
   - **Konsep**: Perangkat lunak visi komputer *real-time* (YOLOv8/MobileNet) yang dijalankan dari kamera/webcam standar atau video simulasi sabuk konveyor untuk mendeteksi jenis plastik (PET, HDPE, PP, *multilayer*, non-plastik), menghitung laju *throughput*, mengeluarkan sinyal kendali simulasi (GPIO/MQTT *mock actuator*), dan mencatat *audit log* kinerja per *shift*.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Aplikasi deteksi video *real-time* di laptop/web (`fps`, *precision/recall*, *confusion matrix*), *dashboard* HMI operator berbahasa Indonesia, serta dokumen spesifikasi mekanik-elektrik & SOP K3 (sejalan dengan ilustrasi *SortiCycle AI* di Template Proposal).
   - **Peran Tim**: BE/ML (model deteksi objek, pelacakan multi-objek, MQTT/WebSocket log) | FE (HMI satu-layar operator pabrik + *audit dashboard*) | Tekpang (klasifikasi kontaminasi kemasan makanan/minuman & protokol sanitasi/K3) | Bisnis (hitung ROI vs sortir manual & paket *pilot* untuk mitra daur ulang).
   - **Kelayakan Tanpa Lab/Mesin**: **Sedang–Tinggi** (otak AI & HMI bisa didemokan langsung via webcam di atas meja; tinggal integrasi konveyor & katup pneumatik dengan CV REAM di Bulan 3–4).

2. **SafeSort HMI & SOP Guard: Sistem Kendali Keselamatan, Deteksi Anomali Proses, & Pemeliharaan Prediktif Mesin TPS3R**
   - **Konsep**: Sistem *monitoring* dan kendali keselamatan mesin pencacah/gibrik/pengolah sampah di TPS3R berbasis *digital twin* & simulasi sensor arus motor, suhu *bearing*, getaran, serta deteksi benda keras/B3 berbahaya sebelum masuk mesin pencacah (via kamera/input operator), lengkap dengan modul SOP digital & *maintenance log*.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Simulator aliran sensor industri + model deteksi anomali (*isolation forest*/LSTM) + *dashboard* kendali alarm/SOP/manual operasi yang dapat diaudit.
   - **Peran Tim**: BE/ML (simulator telemetri sensor & model anomali kerusakan) | FE (tampilan HMI status mesin, SOP interaktif, & riwayat perawatan) | Tekpang (analisis titik kritis bahaya biologis/kimia & sanitasi pekerja TPS) | Bisnis (pengurangan *downtime* mesin & proposal *pilot* TPS3R/BUMD).
   - **Kelayakan Tanpa Lab/Mesin**: **Sedang** (kekuatan penuh di sistem kendali & auditabilitas data, perlu menjelaskan strategi integrasi sensor fisik di Bulan 3–4).

3. **SmartCompost Twin: Sistem Kendali Otomatis & *Digital Twin* Fermentasi/Komposting Limbah Organik Industri Pangan**
   - **Konsep**: Sistem kendali proses komposting/fermentasi cepat (*in-vessel composter*) yang memodelkan hubungan suhu, kelembapan, kadar O₂, dan waktu pengadukan untuk mengoptimalkan siklus pematangan kompos tanpa bau dan menjaga keamanan patogen, lengkap dengan antarmuka kendali otomatis & *audit trail* tiap *batch*.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model dinamika suhu-kelembapan-aerasi + *dashboard* kendali virtual (simulasi pompa/blower/pengaduk otomatis berdasarkan ambang batas parameter Tekpang) + dokumen SOP & manual operasi.
   - **Peran Tim**: Tekpang (merumuskan kurva termofilik/mesofilik, standar sanitasi patogen, rasio C/N, pencegahan bau) | BE/ML (mesin simulasi proses & logika kendali PID/rule-based + log audit) | FE (*dashboard* monitoring *batch* & kendali) | Bisnis (nilai jual kompos terstandar untuk pertanian/taman kota).
   - **Kelayakan Tanpa Lab/Mesin**: **Sedang** (sangat kuat pada dominasi ilmu Tekpang + perangkat lunak kendali; butuh wadah fisik/sensor di Bulan 3–4).

4. **BaleAudit AI: Sistem Penghitung Tonase Visual, Estimasi Komposisi *Bale*, & Penilaian Mutu Lini Penerimaan Pabrik Daur Ulang**
   - **Konsep**: Menjawab masalah nyata TPS/pabrik yang belum memiliki timbangan otomatis atau kesulitan mengaudit kiriman *bale* plastik/kertas: sistem berbasis kamera & ML yang mengestimasi volume/komposisi kontaminan pada tumpukan masuk dan menghasilkan sertifikat audit mutu digital otomatis.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model segmentasi/estimasi rasio material dari citra + sistem manajemen *inbound quality audit* berbasis web + SOP penerimaan bahan baku.
   - **Peran Tim**: BE/ML (model segmentasi & estimasi komposisi) | FE (portal operator gerbang masuk & laporan audit PDF) | Tekpang (standar *grading* kontaminan organik/kelembapan pada kemasan) | Bisnis (skema *pricing* berbasis mutu antara pengepul dan pabrik).
   - **Kelayakan Tanpa Lab/Mesin**: **Tinggi** (dapat didemokan secara nyata tanpa mesin pabrik).

### 3. Solusi yang Sudah Ada di Indonesia & Celah yang Belum Tertutup
- **Solusi Eksisting**:
  - **Prototipe Smart Bin / Pemilah Sampah Kampus** (Telkom University, ITS, UWKS, dll.) memakai ESP32-CAM/Raspberry Pi, sensor ultrasonik, dan servo.
  - **Mesin Pengolahan TPS3R Konvensional** (seperti mesin gibrik mekanis dan insinerator lapangan yang masih dioperasikan manual tanpa sensor maupun pencatatan teraudit).
  - **Ciro Waste / Rekosistem** yang mulai membangun fasilitas TPST modern terkelola.
- **Celah yang Belum Tertutup**:
  - Hampir semua prototipe kampus hanya sebatas **tempat sampah pintar ukuran kecil** (*smart bin*) yang tidak cocok untuk lini pabrik/TPS3R berkapasitas ton per hari.
  - Mesin TPS3R yang ada di lapangan umumnya **"buta data"**: tidak ada pencatatan komposisi otomatis, tidak ada timbangan terintegrasi, dan tidak ada SOP digital/catatan efisiensi yang bisa diaudit untuk klien ESG maupun dinas.

### 4. Sumber Data Terbuka yang Bisa Dipakai

| Nama Dataset | Portal / URL Sumber | Format | Variabel Utama | Cara Pakai di PoC 2 Minggu |
| :--- | :--- | :--- | :--- | :--- |
| **TACO (Trash Annotations in Context)** | Kaggle / GitHub (`https://www.kaggle.com/datasets`, `http://tacodataset.org`) | JPG + JSON (COCO/YOLO) | Anotasi *bounding box* & segmentasi objek sampah di kondisi nyata (botol plastik, kemasan, kaleng, kertas, dll.) | Melatih model deteksi objek *real-time* (YOLOv8) pada SortiVision & BaleAudit AI |
| **Garbage Classification (12 Classes / TrashNet)** | Kaggle (`https://www.kaggle.com/datasets`) | JPG / PNG | Ribuan citra kategori plastik, kardus, kaca, logam, kertas, baterai, organik | *Pre-training* / *transfer learning* klasifikasi jenis material |
| **Household Trash Recycling Dataset (YOLO Format)** | Kaggle (`https://www.kaggle.com/datasets`) | JPG + TXT (YOLO) | Label objek sampah rumah tangga siap latih YOLO | Mempercepat pelatihan deteksi cepat dalam 2 minggu |
| **AI4I 2020 Predictive Maintenance Dataset** | UCI Machine Learning Repository (`https://archive.ics.uci.edu/dataset/601/ai4i+2020+predictive+maintenance+dataset`) | CSV | Suhu udara, suhu proses, kecepatan putar, torsi, keausan alat, tipe kegagalan mesin | Melatih model deteksi anomali & *predictive maintenance* pada SafeSort HMI |

---

## Track 3: Digital Circular Economy

> **Fokus**: Sistem data untuk melacak material (*traceability*), menghubungkan pemasok dan pembeli, mengintegrasikan data pengelolaan sampah daerah, serta menghasilkan bukti yang andal bagi pengguna dan regulator.

### 1. Penilaian Kelayakan untuk Tim (2 Minggu, Tanpa Lab/Mesin)
- **Kelayakan Eksekusi 2 Minggu**: **Sangat Tinggi** — 100% berbasis perangkat lunak, analitik data, dan *machine learning*, tanpa ketergantungan pada laboratorium kimia atau fabrikasi mesin fisik. Seluruh PoC TKT 3–4 (aplikasi web/API/dashboard/dataset/pengujian) dapat selesai, ter-deploy, dan diuji secara nyata dalam 2 minggu.
- **Kesesuaian dengan Aset Tim**: Sangat cocok dengan kapabilitas **Frontend + Backend/Data/ML + Bisnis**, serta diperkuat **Mahasiswa Tekpang** untuk menjamin kurasi taksonomi limbah agroindustri/pangan/kemasan (*food-grade* vs *non-food-grade*, kontaminasi organik, stabilitas umur simpan limbah basah agar tidak membusuk di rantai pasok).
- **Mitra Paling Relevan**: **BeData Technology Indonesia**, **PT Siklus Karya Global (Robries)**, **PT Citra Melati Alam Prima**.

### 2. Kandidat Ide Realistis (4 Kandidat)

1. **SirkulTrack: Platform Ketertelusuran Material Daur Ulang & Skor Kepercayaan Data TPS/Bank Sampah untuk Klaim ESG**
   - **Konsep**: Sistem *end-to-end traceability* dari sumber timbulan (rumah tangga/RW/komersial) → TPS3R/pengepul → pabrik *upcycling*/RDF. Fitur kunci: **Data Trust / Confidence Score** untuk mendeteksi anomali pencatatan manual (mis. TPS tanpa timbangan seperti temuan di lapangan), verifikasi berbasis foto/bukti serah-terima (*chain of custody* dengan QR batch), dan generasi laporan ESG/EPR otomatis.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Aplikasi web lengkap (portal admin TPS, pemantau DLH, dan pembeli B2B), algoritma *anomaly detection* / *trust scoring*, dataset contoh multi-TPS, dan skenario pengujian otomatis.
   - **Peran Tim**: FE (peta geospasial, *dashboard* pemantau, portal input TPS) | BE/ML (API *chain of custody*, QR *batch*, ML deteksi anomali tonase/prediksi kapasitas penuh) | Tekpang (klasifikasi limbah organik/kemasan pangan, aturan batas waktu angkut limbah basah) | Bisnis (desain paket SaaS/verifikasi ESG untuk brand FMCG & Robries).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

2. **ByProductLink: *B2B Circular Marketplace* & Pencocokan Cerdas Limbah Agroindustri Pangan sebagai Bahan Baku Sekunder**
   - **Konsep**: Platform *matching* otomatis antara produsen limbah pangan/agroindustri (pabrik tahu/tempe, penggilingan padi, industri minuman/kopi, pasar induk) dengan pembeli/pengolah (peternak *maggot* BSF, produsen pakan, pembuat bio-briket, pengrajin biomaterial). Dilengkapi **kalkulator kualitas & kesegaran limbah** (estimasi waktu busuk berdasarkan kadar air/suhu) agar rantai pasok tidak gagal di jalan.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Web *marketplace* + mesin rekomendasi pencocokan (berbasis jarak, komposisi, kapasitas, dan *shelf-life* limbah) + integrasi data simulasi pasokan Jatim.
   - **Peran Tim**: Tekpang (spesifikasi mutu limbah pangan: kadar air, *shelf-life*, syarat bebas kontaminan untuk pakan/biomaterial) | BE/ML (algoritma *geospatial matching* & prediksi pasokan musiman) | FE (antarmuka pemasok-pembeli & kalkulator jarak/margin) | Bisnis (model komisi transaksi/langganan & validasi 3–5 UMKM pangan di Surabaya/Sidoarjo).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

3. **JatimWaste Hub: Sistem Integrasi Data Persampahan Daerah & Rekomendasi Pengalihan Muatan TPS–TPA Terpadu**
   - **Konsep**: Mengatasi data pengelolaan sampah antar-kecamatan/kabupaten yang terfragmentasi dan penumpukan di TPS akibat antrean TPA. Sistem menyatukan pelaporan *spreadsheet* TPS ke satu format terstandar (kompatibel dengan pelaporan SIPSN KLHK), memprediksi tanggal penuh tiap TPS (*forecast*), dan merekomendasikan pengalihan aliran sampah ke TPS3R/pusat RDF terdekat yang masih punya kapasitas.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: *Dashboard* geospasial + import/parser *spreadsheet* otomatis + model *time-series forecasting* timbulan sampah + simulasi pengalihan TPS penuh.
   - **Peran Tim**: BE/ML (ETL data SIPSN/spreadsheet, *forecasting* volume, optimasi rute/jarak ke TPS) | FE (peta interaktif TPS & kelurahan, ekspor PDF/CSV) | Tekpang (pembobotan jenis limbah organik/residu/RDF di TPS) | Bisnis (validasi kebutuhan DLH/UPTD & rencana integrasi dengan sistem pemerintah).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

4. **EPR-Verify Ledger: Sistem Audit Digital Tanggung Jawab Produsen (*Extended Producer Responsibility*) untuk Kemasan Pasca-Konsumsi**
   - **Konsep**: Sistem pencatatan dan verifikasi digital aliran penarikan kembali kemasan merek FMCG melalui bank sampah dan TPS3R, dilengkapi pencocokan otomatis bukti foto + bobot setoran + sertifikat material terdaur ulang agar klaim *sustainability* perusahaan dapat diaudit oleh regulator dan auditor ESG.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Web portal + API verifikasi foto (CV klasifikasi jenis kemasan) + *audit trail* transaksi + rencana integrasi ke ekosistem *recycle* lokal.
   - **Peran Tim**: FE (dashboard brand & bank sampah) | BE/ML (verifikasi citra kemasan & log transaksi *tamper-evident*) | Tekpang (taksonomi kemasan pangan *single-layer* vs *multilayer*) | Bisnis (model bisnis B2B kepatuhan Permen LHK P.75/2019 tentang Peta Jalan Pengurangan Sampah oleh Produsen).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

### 3. Solusi yang Sudah Ada di Indonesia & Celah yang Belum Tertutup
- **Solusi Eksisting**:
  - **SIPSN KLHK** (`sampahnasional.kemenlh.go.id`) & **Satu Data Indonesia**: portal agregasi statistik sampah daerah secara tahunan/periodik.
  - **Octopus Indonesia** & **MallSampah**: aplikasi penjemputan/agregasi kemasan pascakonsumsi dari rumah tangga/UMKM ke pelestari/pengepul.
  - **Waste4Change** & **Rekosistem**: layanan pengelolaan sampah B2B/residensial dan pelacakan daur ulang korporat.
  - **SMASH (BankSampah.id)** & **AKSI**: sistem pembukuan digital untuk bank sampah.
- **Celah yang Belum Tertutup**:
  - **Data operasional harian TPS3R masih manual dan terpisah** (banyak yang sekadar mengisi *spreadsheet* tanpa timbangan dan tanpa verifikasi silang ke sistem daerah/SIPSN).
  - Belum ada platform khusus di level regional (seperti Jawa Timur) yang **menghubungkan limbah sampingan industri pangan/agroindustri (*organic by-product*) dengan pencocokan mutu teknis (*shelf-life*, kadar air)** — mayoritas *startup* daur ulang di Indonesia fokus pada plastik/kertas bernilai jual tinggi.
  - **Verifikasi data & skor kepercayaan (*trust score*)** untuk mencegah duplikasi atau perkiraan asal-asalan pada klaim ESG masih sangat jarang tersedia secara terbuka.

### 4. Sumber Data Terbuka yang Bisa Dipakai

| Nama Dataset | Portal / URL Sumber | Format | Variabel Utama | Cara Pakai di PoC 2 Minggu |
| :--- | :--- | :--- | :--- | :--- |
| **SIPSN KLHK (Timbulan, Komposisi, & Fasilitas Pengelolaan Sampah)** | KemenLH/KLHK (`https://sampahnasional.kemenlh.go.id/` & `https://satudata.kemenlh.go.id/`) | XLSX / Tabel Web | Timbulan sampah harian/tahunan per kab/kota (termasuk Surabaya, Sidoarjo, Gresik, Bandung), komposisi jenis & sumber sampah, daftar TPA/TPS3R/Bank Sampah/RDF | Basis data asli wilayah Indonesia untuk *dashboard*, *benchmarking*, dan simulasi integrasi |
| **Statistik Lingkungan Hidup Indonesia (SLHI) & Data Timbulan Daerah** | BPS (`https://www.bps.go.id`) & Satu Data Indonesia (`https://data.go.id/`) | PDF / CSV / XLSX | Deret waktu pengelolaan sampah nasional & data timbulan/berat jenis sampah tingkat daerah | Kalibrasi model proyeksi pertumbuhan volume sampah & komposisi |
| **What A Waste Global Database (World Bank)** | Kaggle / World Bank (`https://www.kaggle.com/datasets`) | CSV | Generasi sampah kota, komposisi material, tingkat pengumpulan, dan pengolahan lintas kota | Data pelengkap untuk melatih model regresi/perbandingan efisiensi |
| **Waste Management and Recycling in India / Singapore Waste Datasets** | Kaggle (`https://www.kaggle.com/datasets`) | CSV | Volume harian, tingkat daur ulang, tipe sampah, biaya pengolahan | Data latih tambahan untuk model *forecasting* & *anomaly detection* |

---

## Track 4: Green Manufacturing & Environmental Technology

> **Fokus**: Pengurangan dampak lingkungan, efisiensi energi, pemantauan emisi, dan kualitas air limbah melalui teknologi yang akurat, terjangkau, dan mudah dioperasikan (terutama bagi UMKM dan industri daerah).

### 1. Penilaian Kelayakan untuk Tim (2 Minggu, Tanpa Lab/Mesin)
- **Kelayakan Eksekusi 2 Minggu**: **Sedang (jika berbasis *Software* Analitik Emisi/IPAL, *Virtual Sensor*, & Simulasi Kepatuhan)** — *Rendah jika harus merakit perangkat keras sensor gas/IPAL bersertifikasi CEMS/SPARING dalam 2 minggu tanpa akses lab kalibrasi*.
- **Strategi Tim**: Di Indonesia, industri besar wajib **CEMS** (emisi) dan **SPARING** (IPAL), sementara **UKM/industri pangan lokal** tidak mampu membeli sensor industri mahal dan hanya mengandalkan uji lab berkala atau sama sekali tidak memantau. Tim dapat membangun ***Virtual Sensor* / *Soft-Sensor* + Kalkulator Jejak Karbon & Beban Pencemar IPAL + *Dashboard* Peringatan Dini & SOP Kepatuhan** menggunakan data sensor industri terbuka + parameter operasional sederhana yang mudah diinput UMKM (debit air, bahan bakar, kWh listrik, kapasitas produksi). Di Bulan 3–4, sistem ini bisa dipasangkan ke modul IoT murah bersama mentor.
- **Mitra Paling Relevan**: **PT Citra Melati Alam Prima** (validasi regulasi/AMDAL/UKL-UPL/baku mutu), **PT Konsulta Semen Gresik** (otomasi proses & efisiensi energi/emisi), **BeData Technology Indonesia**.

### 2. Kandidat Ide Realistis (4 Kandidat)

1. **EcoGuard UKL-UPL: Asisten Pemantauan Kepatuhan Air Limbah & Emisi Berbasis *Soft-Sensor* ML untuk UKM/Industri Pangan**
   - **Konsep**: Banyak UKM pangan (tahu, tempe, kecap, pengolahan ikan/daging) kesulitan memantau COD, BOD, TSS, dan pH IPAL secara rutin karena biaya uji lab dan sensor SPARING mahal. EcoGuard menggunakan model ML (*soft-sensor*) untuk memprediksi potensi pelanggaran baku mutu dari parameter harian murah (pH meter sederhana, kekeruhan visual/TDS, suhu, debit & jam produksi), memberikan *early warning*, serta menghasilkan draf laporan pelaporan lingkungan (format RKL-RPL/UKL-UPL) dan SOP tindakan korektif.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model prediksi anomali/status IPAL terlatih pada dataset *Water Treatment Plant* UCI + *dashboard* pelaporan kepatuhan baku mutu + modul SOP K3/IPAL interaktif.
   - **Peran Tim**: Tekpang (memahami karakteristik limbah cair industri pangan: beban organik tinggi, COD/BOD, minyak & lemak, fluktuasi pH fermentasi) | BE/ML (model *soft-sensor* & deteksi gangguan IPAL) | FE (*dashboard* monitoring, grafik ambang batas, generator laporan) | Bisnis (penawaran B2B bekerja sama dengan konsultan lingkungan seperti PT Citra Melati Alam Prima).
   - **Kelayakan Tanpa Lab/Mesin**: **Tinggi untuk PoC *software*/ML** (validasi dengan data publik UCI; kalibrasi sensor lapangan di Bulan 3–4).

2. **CarbonLens SME: Kalkulator & Sistem Optimasi Efisiensi Energi serta Emisi Gas Rumah Kaca (Scope 1 & 2) bagi Manufaktur Menengah**
   - **Konsep**: Aplikasi *energy & carbon accounting* yang melampaui sekadar kalkulator statis: memproses catatan pemakaian listrik (kWh), boiler/bahan bakar (batubara, solar, gas, atau substitusi bio-briket/RDF), serta data operasi mesin untuk mengidentifikasi pemborosan energi puncak (*peak load*), memprediksi emisi CO/NOx/CO₂e, dan mensimulasikan penghematan biaya jika beralih ke energi alternatif/perawatan mesin.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Mesin analitik & model ML prediksi emisi/efisiensi energi terlatih pada dataset *Gas Turbine CO/NOx* UCI + *dashboard* rekomendasi efisiensi energi + laporan akurasi model.
   - **Peran Tim**: BE/ML (model prediksi emisi & anomali konsumsi energi) | FE (*dashboard* intensitas energi & simulator skenario transisi bahan bakar) | Tekpang (pemetaan proses konsumsi energi tinggi di industri pangan: pengeringan, pasteurisasi, *cold storage*, boiler) | Bisnis (ROI penghematan tagihan listrik/BBM & kesiapan laporan ESG/PROPER).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

3. **AirWatch Calibrator: Sistem Kalibrasi Pintar & Koreksi *Drift* untuk Sensor Kualitas Udara/Emisi Berbiaya Rendah**
   - **Konsep**: Sensor gas murah (seperti seri metal-oxide MQ/elektrokimia) sering tidak akurat karena *sensor drift* akibat suhu dan kelembapan, sehingga hasilnya ditolak untuk audit lingkungan. AirWatch adalah lapisan perangkat lunak/ML yang mengkalibrasi keluaran sensor murah terhadap standar referensi menggunakan regresi multivariat (suhu + kelembapan + lintas-sensor), lengkap dengan *laporan akurasi* dan SOP perawatan berkala.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Model kalibrasi & koreksi *drift* dilatih dan diuji secara ketat pada dataset *Air Quality* UCI (yang membandingkan 5 sensor metal-oxide dengan *reference analyzer*!), menghasilkan bukti peningkatan R²/penurunan RMSE + web *dashboard* & API kalibrasi.
   - **Peran Tim**: BE/ML (algoritma kompensasi *drift* & laporan statistik akurasi) | FE (*dashboard* kalibrasi & status kesehatan sensor) | Tekpang (pemahaman dampak gas emisi/bau seperti NH₃, H₂S, CO pada lingkungan industri agro/pangan) | Bisnis (menekan biaya pengadaan sensor pemantauan UKM hingga jauh lebih terjangkau).
   - **Kelayakan Tanpa Lab/Mesin**: **Tinggi** (uji algoritma penuh menggunakan *ground-truth* UCI dataset).

4. **CIP-Smart Water: Sistem Audit & Optimasi Penggunaan Air serta Beban Limbah Cair Proses Pembersihan Industri Pangan (*Clean-in-Place*)**
   - **Konsep**: Di industri makanan/minuman, pencucian alat (*CIP*) menyumbang konsumsi air bersih, energi pemanas, dan beban deterjen kimia (NaOH/asam) terbesar ke IPAL. Sistem ini menganalisis jadwal *batch* produksi, volume bilasan, dan konduktivitas/pH untuk mengoptimalkan siklus pembersihan, mendaur ulang air bilasan akhir (*final rinse reuse*), dan menekan beban pencemar IPAL.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Simulator neraca air-kimia-energi CIP + *dashboard* jadwal optimal & pengurangan beban COD/pH + SOP sanitasi keamanan pangan.
   - **Peran Tim**: Tekpang (merancang logika protokol sanitasi CIP agar tetap memenuhi standar *food safety*/HACCP tanpa boros air & kimia) | BE/ML (mesin simulasi & optimasi jadwal CIP) | FE (*dashboard* audit efisiensi air & energi) | Bisnis (perhitungan penghematan biaya air, bahan kimia, dan biaya olah IPAL).
   - **Kelayakan Tanpa Lab/Mesin**: **Tinggi** untuk PoC simulator berbasis parameter teknis pangan.

### 3. Solusi yang Sudah Ada di Indonesia & Celah yang Belum Tertutup
- **Solusi Eksisting**:
  - **Regulasi & Sistem Pemerintah**: **PROPER** & **SIMPEL** KLHK (pelaporan lingkungan perusahaan), **CEMS** (emisi berkelanjutan), dan **SPARING** (sensor IPAL *online* real-time untuk industri wajib).
  - **Vendor & Startup Envirotech / Climate-tech**: penyedia perangkat keras CEMS/SPARING bersertifikat KLHK untuk pabrik besar, serta platform akuntansi karbon korporasi (seperti *Jejak.in*, *Fairatmos* di ranah karbon).
  - **Riset Kampus**: sistem monitoring IPAL/udara berbasis ESP32 + Blynk/MQTT untuk skala prototipe tugas akhir.
- **Celah yang Belum Tertutup**:
  - Perangkat CEMS & SPARING resmi berharga mahal dan umumnya hanya dijangkau industri skala besar, sementara **UKM manufaktur dan industri pangan lokal tertinggal tanpa alat pemantauan yang terjangkau**.
  - Belum banyak solusi yang menjembatani **data operasional harian sederhana dengan kepatuhan pelaporan regulasi lokal (UKL-UPL / SIMPEL)** sekaligus **laporan akurasi/kalibrasi sensor murah** agar hasilnya bisa dipertanggungjawabkan.

### 4. Sumber Data Terbuka yang Bisa Dipakai

| Nama Dataset | Portal / URL Sumber | Format | Variabel Utama | Cara Pakai di PoC 2 Minggu |
| :--- | :--- | :--- | :--- | :--- |
| **Water Treatment Plant Data Set** | UCI ML Repository (`https://archive.ics.uci.edu/dataset/106/water+treatment+plant`) | CSV / Data | 38 variabel pengukuran harian sensor IPAL perkotaan (debit, pH, BOD, COD, padatan tersuspensi, konduktivitas, status operasi) | Melatih & menguji model deteksi gangguan serta *soft-sensor* IPAL pada EcoGuard |
| **Gas Turbine CO and NOx Emission Data Set** | UCI ML Repository (`https://archive.ics.uci.edu/dataset/551/gas+turbine+co+and+nox+emission+data+set`) | CSV | 36.733 baris data 11 sensor turbin (suhu, tekanan, *energy yield*, emisi CO dan NOx) | Melatih model prediksi emisi & efisiensi energi industri pada CarbonLens SME |
| **Air Quality Dataset** | UCI ML Repository (`https://archive.ics.uci.edu/dataset/360/air+quality`) | CSV / XLSX | 9.358 baris pengukuran per jam dari 5 sensor *metal-oxide* beserta konsentrasi acuan lab (CO, benzena, NOx, NO₂, suhu, kelembapan) | Melatih & membuktikan akurasi algoritma kalibrasi sensor murah pada AirWatch Calibrator |
| **Water Quality Prediction Dataset / World Air & Water Pollution** | UCI ML Repository (`https://archive.ics.uci.edu`) & Kaggle (`https://www.kaggle.com/datasets`) | CSV | DO, suhu air, konduktivitas, pH, indeks polusi air & udara | Data pelengkap uji skenario pencemaran & visualisasi ambang baku mutu |
| **Carbon Emissions & Energy Consumption Dataset** | Kaggle (`https://www.kaggle.com/datasets`) | CSV | 12.000+ baris konsumsi energi, bauran energi terbarukan, efisiensi, dan jejak karbon per sektor | *Benchmark* intensitas karbon pada modul CarbonLens SME |

---

## Track 5: Circular Business Innovation

> **Fokus**: Pengembangan model bisnis *waste to value*, strategi produksi sirkular, validasi pasar (wawancara min. 3–5 calon pengguna/*problem owner*), struktur biaya terkuantifikasi, dan peta jalan komersialisasi yang dapat dipertanggungjawabkan.

### 1. Penilaian Kelayakan untuk Tim (2 Minggu, Tanpa Lab/Mesin)
- **Kelayakan Eksekusi 2 Minggu**: **Sangat Tinggi** — Tidak membutuhkan laboratorium atau fabrikasi alat fisik. Tim dapat langsung melakukan riset pasar, mewawancarai 3–5 pelaku UMKM/TPS3R/industri nyata di sekitar kampus/Surabaya/Bandung, mengkuantifikasi struktur biaya & *unit economics*, serta membangun **MVP aplikasi transaksi/validasi + kalkulator model finansial interaktif** sebagai bukti konsep TKT 3–4.
- **Kesesuaian dengan Aset Tim**: Menempatkan **peran Bisnis** di garis depan, didukung **Mahasiswa Tekpang** (validasi teknis produk turunan limbah pangan/kemasan agar model bisnisnya realistis & aman dikonsumsi/digunakan) serta **Frontend + Backend/Data** (membangun platform *landing page*, sistem pre-order/langganan B2B, dan simulator keuangan sirkular berbasis data riil).
- **Mitra Paling Relevan**: **PT Landas Pacu Inovasi Indonesia**, **PT Siklus Karya Global (Robries)**, **BeData Technology Indonesia**, serta sesi *Business Matching* dengan investor/perbankan (BRI, Komunal, Spil Venture, PT Konsulta Semen Gresik).

### 2. Kandidat Ide Realistis (4 Kandidat)

1. **Upcycle-as-a-Service (UaaS) & Kalkulator Ekonomi Sirkular untuk Klien Korporat/F&B (*Closed-Loop Packaging/Furniture*)**
   - **Konsep**: Model bisnis *B2B closed-loop* di mana kafe, hotel, atau kampus menyetorkan limbah plastik/organik terpilah dan mendapat kompensasi berupa kredit produk *upcycling* (meja/kursi/dekorasi/briket atau *ESG impact report*) dengan skema langganan/sewa-beli. Dilengkapi platform digital pengelola kontrak sirkular, kalkulator *Break-Even Point* (BEP) vs biaya angkut komersial saat ini, dan *dashboard* bukti dampak.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: MVP web portal B2B + model finansial dinamis (simulasi HPP, margin, BEP, arus kas) + bukti validasi tertulis/rekaman wawancara 3–5 pemilik kafe/kampus/pengelola limbah komersial.
   - **Peran Tim**: Bisnis (desain model langganan/UaaS, *unit economics*, wawancara validasi B2B) | Tekpang (standar pembersihan/sanitasi kemasan F&B bekas agar layak olah tanpa bau/jamur) | FE (portal klien korporat & kalkulator ROI ESG) | BE/ML (mesin simulasi proyeksi finansial & dampak karbon).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

2. **Franchise-in-a-Box TPS3R & Bank Sampah Profitabel (*Circular Micro-Hub Blueprint + Software Operasional*)**
   - **Konsep**: Banyak TPS3R atau bank sampah bergantung pada hibah dan berhenti beroperasi saat dana operasional habis karena tidak punya model pendapatan yang seimbang. Solusi ini menggabungkan model bisnis *multi-revenue* (penjualan pilahan bernilai, jasa *pre-processing* bahan baku RDF/Robries, layanan angkut komersial berbayar, dan produk olahan organik lokal) dalam satu platform *ERP ringan & simulator kelayakan finansial* untuk BUMDes/koperasi/pengelola TPS.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Aplikasi web kalkulator & manajemen kas/tonase TPS3R + templat kontrak kemitraan (*offtaker*) + hasil validasi lapangan bersama minimal 3 pengelola TPS/bank sampah nyata (termasuk temuan wawancara TPS tentang biaya BBM, pekerja, dan ketiadaan timbangan).
   - **Peran Tim**: Bisnis (struktur biaya, tarif layanan komersial, skema bagi hasil pengepul/pekerja) | Tekpang (komposisi alur organik menjadi produk bernilai: kompos/pakan BSF/eco-enzyme) | FE (dashboard keuangan & operasional TPS) | BE/ML (simulasi sensitivitas profitabilitas & prediksi arus kas).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

3. **AgroCircular Studio: Inkubator & *Venture-Builder* Digital Produk Turunan Limbah Agroindustri Pangan UMKM**
   - **Konsep**: Banyak riset Tekpang/pertanian (tepung ampas kelapa, pektin kulit buah, *bio-packaging* dari pati limbah, pakan fermentasi) tidak pernah terkomersialisasi karena peneliti bingung soal izin edar (BPOM/PIRT/SNI), biaya maklon, dan *offtaker*. Platform ini menyediakan *playbook* komersialisasi terkuantifikasi, simulator biaya produksi skala UKM, kalkulator kelayakan regulasi, serta *marketplace* proyek uji coba (*pilot*) antara peneliti/mahasiswa dan pabrik pangan.
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: Aplikasi web *commercialization readiness & unit-cost simulator* berbasis studi kasus 3 limbah pangan nyata + hasil wawancara 3–5 pelaku UMKM pangan/peternak pembeli.
   - **Peran Tim**: Tekpang (pemetaan alur proses, rendemen, kebutuhan alat maklon, serta regulasi pangan/pakan) | Bisnis (model pendapatan *licensing*/maklon/bagi hasil & validasi pasar) | FE (web interaktif *roadmap* & kalkulator biaya) | BE/ML (database rendemen limbah pangan & skoring kelayakan komersial).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

4. **CircularCredit Bridge: Skema Pembiayaan Mikro & *Offtake Financing* bagi Pengepul/Agregator Material Daur Ulang**
   - **Konsep**: Pelaku daur ulang skala kecil/TPS3R sering gagal memenuhi kontrak pasokan ke pabrik besar (seperti industri plastik/semen/RDF) karena *cashflow* terhambat (harus bayar tunai ke pemulung, sementara pabrik membayar tempo 30–60 hari). Solusi ini merancang model bisnis pembiayaan rantai pasok sirkular (*invoice/inventory financing* berbasis riwayat transaksi digital) bekerja sama dengan mitra perbankan/fintech (relevan dengan narasumber BRI & Komunal di *business matching*).
   - **Bukti Konsep 2 Minggu (TKT 3–4)**: MVP aplikasi pencatatan transaksi & *credit scoring* berbasis volume limbah terverifikasi + model risiko & bagi hasil keuangan + validasi wawancara pengepul/agregator & calon mitra pembiayaan.
   - **Peran Tim**: Bisnis (desain skema *supply-chain financing*, analisis risiko gagal bayar, *compliance*) | BE/ML (model *credit scoring* alternatif dari riwayat pengiriman material) | FE (*dashboard* transaksi pengepul & pemantau lembaga pembiayaan) | Tekpang (parameter *grading* kualitas/kadar air material sebagai penentu nilai agunan/harga beli).
   - **Kelayakan Tanpa Lab/Mesin**: **Sangat Tinggi**.

### 3. Solusi yang Sudah Ada di Indonesia & Celah yang Belum Tertutup
- **Solusi Eksisting**:
  - **Waste4Change**, **Rekosistem**, & **Octopus**: menjalankan model layanan berbayar (*responsible waste management*, EPR korporat, dan *marketplace* kemasan).
  - **Robries (PT Siklus Karya Global)**: membuktikan model bisnis B2B furnitur/material *upcycling* berorientasi ESG.
  - **Program Bank Sampah & TPS3R Pemerintah**: tersebar di banyak kota/desa, namun umumnya beroperasi dengan model hibah/sosial konvensional.
- **Celah yang Belum Tertutup**:
  - **Kesenjangan profitabilitas di tingkat pengumpul/TPS3R lokal**: banyak unit berhenti jalan karena belum punya model *unit economics* yang jelas, terjebak keterlambatan bayar (*cashflow gap*), atau hanya mengandalkan satu sumber pendapatan.
  - **Inovasi pangan/biomaterial kampus sulit melewati "lembah kematian" (*valley of death*)** dari purwarupa TKT 3–4 ke *pilot project*/lisensi karena tidak ada validasi *willingness-to-pay* dari *problem owner* industri sebelum produk dibangun.

### 4. Sumber Data Terbuka yang Bisa Dipakai

| Nama Dataset | Portal / URL Sumber | Format | Variabel Utama | Cara Pakai di PoC 2 Minggu |
| :--- | :--- | :--- | :--- | :--- |
| **SIPSN KLHK (Data Timbulan, Pengelolaan, & Fasilitas TPS3R/Bank Sampah)** | KemenLH/KLHK (`https://sampahnasional.kemenlh.go.id/`) | XLSX / Tabel Web | Jumlah fasilitas (Bank Sampah Induk/Unit, TPS3R, Komposting, RDF), capaian pengurangan & penanganan sampah per daerah | Mengukur *Total Addressable Market* (TAM/SAM) fasilitas TPS3R/bank sampah di Jawa Timur & Indonesia |
| **Statistik Lingkungan Hidup Indonesia (SLHI)** | BPS (`https://www.bps.go.id`) | PDF / XLSX | Tren timbulan sampah, rumah tangga pemilah, infrastruktur persampahan, indikator ekonomi lingkungan | Referensi kuantitatif studi kelayakan & latar belakang bisnis |
| **Satu Data Indonesia & Open Data Pemda (Jatim/Jabar/DKI)** | Portal Satu Data (`https://data.go.id/`) | CSV / XLSX | Data industri pengolahan, UMKM, dan volume sampah daerah | Penentuan target segmen B2B (*early adopter*) di koridor industri Jawa Timur |
| **FAO Food Loss and Waste & FAOSTAT** | FAO (`https://www.fao.org/platform-food-loss-waste/flw-data/en`) | CSV | Volume kehilangan & limbah pangan per komoditas | Kuantifikasi potensi bahan baku & nilai ekonomi proyek AgroCircular Studio |
| **World Bank "What A Waste" Global Database** | Kaggle / World Bank (`https://www.kaggle.com/datasets`) | CSV | Biaya pengelolaan sampah per ton, tingkat daur ulang, struktur pendapatan/pengeluaran kota | *Benchmark* struktur biaya & sensitivitas finansial model bisnis sirkular |

---

## Matriks Perbandingan Objektif Kelima Track untuk Tim

| Kriteria Pertimbangan | Track 1: Waste to Material & Energy | Track 2: Smart Waste Factory | Track 3: Digital Circular Economy | Track 4: Green Mfg & Env Tech | Track 5: Circular Business Innovation |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Kelayakan PoC 2 Minggu (Tanpa Lab/Mesin)** | Sedang *(perlu simulasi/ML data lab publik)* | Sedang *(fokus ke otak AI/HMI + Digital Twin; hardware fisik di Bulan 3–4)* | **Sangat Tinggi** *(100% software + data)* | Sedang–Tinggi *(fokus ke Soft-Sensor/Carbon Accounting + uji dataset UCI)* | **Sangat Tinggi** *(validasi pasar + MVP software + model finansial)* |
| **Kesiapan TKT 3–4 Saat Daftar** | Butuh bukti dataset empiris + model/simulasi kuat | Butuh demo visi/kendali nyata + spesifikasi teknik lengkap | Mudah dibuktikan lewat sistem berjalan & hasil uji | Mudah dibuktikan lewat metrik akurasi model pada dataset riil + web | Mudah dibuktikan lewat wawancara 3–5 pengguna + MVP/kalkulator |
| **Pemanfaatan Peran FE + BE/ML** | Tinggi | Sangat Tinggi | **Maksimal** | Tinggi | Tinggi |
| **Pemanfaatan Peran Mahasiswa Tekpang** | **Maksimal** | Sedang–Tinggi | Tinggi *(khusus rantai pasok pangan/organik)* | Tinggi *(karakterisasi limbah cair/CIP industri pangan)* | Tinggi *(validasi kelayakan produk pangan/pakan)* |
| **Pemanfaatan Peran Bisnis** | Tinggi | Tinggi | Tinggi | Tinggi | **Maksimal** |
| **Risiko Utama di Penjurian** | Dianggap masih "di atas kertas" jika tidak ada uji fisik di Bulan 3–4 | Dipertanyakan jika tidak ada rencana fabrikasi fisik bersama mitra (CV REAM) | Persaingan ide cukup padat (banyak tim IT memilih ini); harus menonjol di validasi masalah riil | Perlu kejelasan rencana kalibrasi dengan standar regulasi KLHK | Dianggap kurang "deeptech" jika hanya berupa slide bisnis tanpa MVP digital/validasi terkuantifikasi |
