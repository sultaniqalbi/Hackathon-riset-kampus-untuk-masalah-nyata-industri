# Ringkasan Riset Ide 5 Track — Sustainable Industry Hack 2026

> Versi ringkas dari [03_riset_ide_5_track.md](./hackathon_upnvjt/03_riset_ide_5_track.md) untuk tim (Frontend, Backend/Data/ML, Bisnis, Mahasiswa Tekpang) dengan target **TKT 3–4 dalam 2 minggu tanpa laboratorium/fabrikasi mesin**.

---

## Track 1: Waste to Material & Energy
- **Kelayakan 2 Minggu**: **Sedang** (via ML/simulasi formulasi & *computer vision*; uji fisik di lab STP pada Bulan 3–4) | **Mitra Relevan**: PT Siklus Karya Global (Robries), PT Citra Melati Alam Prima, PT Konsulta Semen Gresik.
- **Kandidat Ide**:
  1. **BioFormulate AI** — Simulator web & model ML rasio campuran biomassa + plastik LV untuk memprediksi nilai kalor (HHV), kadar abu/air, kepatuhan SNI/RDF, dan HPP produksi.
  2. **NutriWaste Optimizer** — Kalkulator neraca massa & manajemen *batch* substrat limbah pangan untuk budidaya *maggot* BSF/kompos (menjaga rasio C/N, kadar air, dan keamanan pakan).
  3. **PolymerMix Advisor** — *Computer vision* berbasis web untuk menilai kemurnian cacahan/tutup botol plastik (HDPE/PP/PET/multilayer) dan menekan rasio *reject* sebelum peleburan.
  4. **AgroChar Match** — Web GIS & kalkulator tekno-ekonomi pemetaan surplus limbah pertanian Jatim, *yield* pirolisis *biochar*, serta potensi *carbon credit*.
- **Solusi Eksisting & Celah**: BRIN, TPST RDF (Cilacap/Bantargebang/Bandung), Robries, dan riset kampus sudah ada, tetapi belum ada alat bantu digital non-lab bagi TPS3R/UMKM untuk menstandarkan campuran bahan baku harian dan kontrol mutu cepat.
- **Dataset Terbuka**: Mendeley Biomass HHV (315 sampel), Mendeley Biomass Raw Materials & Pyrolysis, FAO FLW Database (`fao.org`), Kaggle Garbage Classification/TrashNet.

---

## Track 2: Smart Waste Factory
- **Kelayakan 2 Minggu**: **Sedang–Rendah** jika mesin fisik, **Sedang–Tinggi** jika dieksekusi sebagai *AI Vision Core + HMI/Audit Log + Digital Twin + SOP* (fabrikasi di Bulan 3–4 bersama CV REAM) | **Mitra Relevan**: PT Siklus Karya Global, CV REAM, PT Konsulta Semen Gresik, BeData Technology Indonesia.
- **Kandidat Ide**:
  1. **SortiVision Web & Edge-Sim** — Deteksi video konveyor *real-time* (YOLOv8/MobileNet via webcam), sinyal kendali simulasi, HMI operator, *audit log* per *shift*, serta SOP K3.
  2. **SafeSort HMI & SOP Guard** — *Digital twin* monitoring mesin pencacah/gibrik TPS3R (simulasi suhu/getaran/arus + deteksi anomali kerusakan & benda keras/B3) beserta SOP digital.
  3. **SmartCompost Twin** — Sistem kendali virtual & simulasi proses *in-vessel composter* (suhu termofilik, kelembapan, aerasi, sanitasi patogen) berbasis parameter Tekpang.
  4. **BaleAudit AI** — Aplikasi kamera + ML di gerbang penerimaan pabrik daur ulang untuk mengestimasi tonase/komposisi kontaminan pada *bale* tanpa timbangan otomatis.
- **Solusi Eksisting & Celah**: Prototipe kampus (*smart bin* ESP32), mesin TPS3R konvensional, serta TPST Ciro Waste/Rekosistem sudah ada, namun prototipe kampus tidak skalabel untuk lini pabrik dan mesin TPS3R lapangan masih "buta data" tanpa SOP teraudit.
- **Dataset Terbuka**: TACO (`tacodataset.org`/Kaggle), Kaggle Garbage Classification (12 classes/TrashNet), Household Trash Recycling (YOLO), UCI AI4I 2020 Predictive Maintenance.

---

## Track 3: Digital Circular Economy
- **Kelayakan 2 Minggu**: **Sangat Tinggi** (100% *software*, analitik data, & ML; siap demo dan *deploy* penuh) | **Mitra Relevan**: BeData Technology Indonesia, PT Siklus Karya Global (Robries), PT Citra Melati Alam Prima.
- **Kandidat Ide**:
  1. **SirkulTrack** — Platform ketertelusuran *end-to-end* (QR *batch* + *chain of custody*) dilengkapi **Data Trust Score** untuk mendeteksi anomali estimasi manual TPS tanpa timbangan dan menghasilkan laporan ESG.
  2. **ByProductLink** — *Marketplace* B2B limbah sampingan agroindustri pangan ke peternak BSF/pakan/biomaterial, lengkap dengan *geospatial matching* dan kalkulator *shelf-life*/kesegaran limbah basah.
  3. **JatimWaste Hub** — Sistem integrasi pelaporan *spreadsheet* TPS ke standar SIPSN KLHK dengan prediksi tanggal TPS penuh dan simulasi pengalihan ke TPS3R/RDF terdekat.
  4. **EPR-Verify Ledger** — Portal audit digital penarikan kemasan pascakonsumsi merek FMCG via bank sampah/TPS3R (verifikasi foto kemasan + *tamper-evident log*).
- **Solusi Eksisting & Celah**: SIPSN KLHK, Satu Data, Octopus, Waste4Change, MallSampah, Rekosistem, dan SMASH sudah berjalan, namun data harian TPS masih terpisah/*spreadsheet* tanpa verifikasi, dan rantai pasok limbah organik pangan bernilai mutu (*shelf-life*) belum tergarap.
- **Dataset Terbuka**: SIPSN KLHK (`sampahnasional.kemenlh.go.id`), Satu Data KemenLH (`satudata.kemenlh.go.id`), BPS SLHI (`bps.go.id`), Satu Data Indonesia (`data.go.id`), Kaggle World Bank "What A Waste" & Singapore/India Waste.

---

## Track 4: Green Manufacturing & Environmental Technology
- **Kelayakan 2 Minggu**: **Sedang–Tinggi** sebagai *Soft-Sensor* ML, *Carbon/Energy Accounting*, & *Dashboard* Kepatuhan (integrasi sensor fisik murah di Bulan 3–4; hindari klaim sertifikasi CEMS/SPARING tanpa lab) | **Mitra Relevan**: PT Citra Melati Alam Prima, PT Konsulta Semen Gresik, BeData Technology Indonesia.
- **Kandidat Ide**:
  1. **EcoGuard UKL-UPL** — *Soft-sensor* ML pemantau kualitas IPAL UKM pangan (memprediksi potensi pelanggaran COD/BOD/TSS/pH dari parameter operasional sederhana) + generator laporan RKL-RPL/UKL-UPL & SOP.
  2. **CarbonLens SME** — Kalkulator & optimasi efisiensi energi + emisi Scope 1–2 (CO/NOx/CO₂e) untuk pabrik menengah/pangan (boiler, pengeringan, *cold storage*) termasuk simulasi transisi bio-briket/RDF.
  3. **AirWatch Calibrator** — Lapisan ML koreksi *drift* suhu/kelembapan untuk mengkalibrasi sensor gas berbiaya rendah terhadap standar referensi, dilengkapi laporan akurasi otomatis.
  4. **CIP-Smart Water** — Simulator audit & optimasi jadwal pencucian alat industri pangan (*Clean-in-Place*) untuk menekan konsumsi air bersih, deterjen kimia, dan beban IPAL tanpa melanggar HACCP.
- **Solusi Eksisting & Celah**: PROPER/SIMPEL KLHK, vendor CEMS/SPARING, *Jejak.in*/*Fairatmos*, dan riset ESP32 kampus sudah ada, namun biaya CEMS/SPARING terlalu mahal bagi UKM pangan/manufaktur daerah yang akhirnya tidak memiliki pemantauan rutin.
- **Dataset Terbuka**: UCI Water Treatment Plant (`archive.ics.uci.edu`), UCI Gas Turbine CO and NOx Emission, UCI Air Quality (5 sensor *metal-oxide* vs acuan lab), Kaggle Carbon Emissions & Energy Consumption.

---

## Track 5: Circular Business Innovation
- **Kelayakan 2 Minggu**: **Sangat Tinggi** (fokus wawancara validasi 3–5 pengguna/*problem owner*, kuantifikasi biaya/BEP, + MVP web pendukung) | **Mitra Relevan**: PT Landas Pacu Inovasi Indonesia, PT Siklus Karya Global, BeData Technology Indonesia, serta jejaring investor/perbankan di *Business Matching*.
- **Kandidat Ide**:
  1. **Upcycle-as-a-Service (UaaS)** — Model langganan *closed-loop* B2B bagi kafe/hotel/kampus (setor kemasan/organik terpilah → kredit produk furnitur *upcycling*/laporan ESG) dengan portal kontrak & kalkulator BEP.
  2. **Franchise-in-a-Box TPS3R** — *Blueprint* bisnis *multi-revenue* + aplikasi ERP ringan & simulator arus kas agar TPS3R/bank sampah tetap profitabel tanpa bergantung hibah.
  3. **AgroCircular Studio** — *Venture-builder* & simulator *unit economics*/izin edar (BPOM/PIRT/SNI) + *pilot matching* untuk mengkomersialkan produk turunan limbah pangan UMKM/riset kampus.
  4. **CircularCredit Bridge** — Skema *offtake/invoice financing* berbasis *credit scoring* riwayat tonase digital untuk menutup *cashflow gap* pengepul/TPS3R yang menyuplai pabrik besar.
- **Solusi Eksisting & Celah**: Waste4Change, Rekosistem, Octopus, Robries, dan TPS3R pemerintah sudah beroperasi, namun TPS3R lokal kerap macet karena *cashflow gap* tempo bayar industri dan inovasi limbah pangan kampus sering gagal melewati tahap validasi kesediaan bayar (*willingness-to-pay*).
- **Dataset Terbuka**: SIPSN KLHK (`sampahnasional.kemenlh.go.id`), BPS SLHI (`bps.go.id`), Satu Data Indonesia (`data.go.id`), FAO FLW/FAOSTAT (`fao.org`), Kaggle World Bank "What A Waste".

---

## Matriks Perbandingan Cepat 5 Track

| Track | Kelayakan 2 Minggu (Tanpa Lab/Mesin) | Kekuatan Utama Tim yang Terpakai | Risiko Utama yang Perlu Dimitigasi |
| :--- | :---: | :--- | :--- |
| **1. Waste to Material & Energy** | Sedang *(ML + simulasi data lab)* | **Tekpang** + Data/ML + Bisnis | Perlu rencana uji fisik TKT 5–6 di Bulan 3–4 |
| **2. Smart Waste Factory** | Sedang *(AI Vision + HMI + Digital Twin)* | **FE + BE/ML** + Tekpang (K3/kontaminan) | Perlu rencana fabrikasi fisik bersama CV REAM di Bulan 3–4 |
| **3. Digital Circular Economy** | **Sangat Tinggi** *(100% software + data)* | **FE + BE/ML** + Bisnis + Tekpang | Kompetisi padat; harus kuat di validasi masalah & akurasi data |
| **4. Green Mfg & Env Tech** | Sedang–Tinggi *(Soft-Sensor + Kalkulator)* | **BE/ML + Tekpang (IPAL/energi)** + FE | Kejelasan kalibrasi vs standar regulasi KLHK |
| **5. Circular Business Innovation** | **Sangat Tinggi** *(validasi + MVP + finansial)* | **Bisnis** + Tekpang + FE/BE | Harus disertai bukti wawancara 3–5 pengguna & MVP nyata |
