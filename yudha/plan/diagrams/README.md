# Panduan Folder Flowchart & Workflow — Sustainable Industry Hack 2026

Folder ini berisi dokumen alur sistem (`workflow.md`) dan 7 diagram flowchart standar ISO/ANSI yang sudah siap dipasang ke Proposal dan Pitch Deck.

## Perbedaan Folder `color/` dan `bw/`

- **`color/` (Versi Berwarna)**: Diagram dengan warna pastel berbeda untuk tiap jenis simbol (Terminator, Process, Decision, Input/Output, AI/Sub-proses, Display, Document) agar mudah dibaca sekilas. Paling cocok untuk **Pitch Deck**, **presentasi**, dan **Proposal PDF digital**.
- **`bw/` (Versi Hitam-Putih / Monokrom)**: Diagram putih bersih dengan garis dan teks hitam penuh bergaya laporan teknis akademis. Paling cocok untuk **Lampiran Proposal formal** atau kebutuhan **cetak hitam-putih**.
- **Format `.svg` vs `.png`**: Setiap folder menyediakan `.svg` (vektor tajam di Word 2019+/365) dan `.png` resolusi tinggi (cadangan aman bila teks `.svg` bergeser saat *Export to PDF*). Kotak **garis putus-putus** menandakan fitur `[Planned]` (tahap pengembangan lanjutan).

---

## Deskripsi Singkat Tiap Diagram & Penempatan di Proposal

1. **`01_arsitektur_sistem_end_to_end`** *(Proposal Bab 2.1 — Gambar 2.1)*  
   Menjelaskan arsitektur sistem dari hulu ke hilir yang menghubungkan 4 peran pengguna dan kamera CCTV TPS ke aplikasi web, engine AI/geospasial, hingga database dan luaran. Diagram ini menunjukkan bagaimana *Object Detection*, *forecasting* 30 hari, *time-slot booking*, dan *audit log* bekerja dalam satu ekosistem terpadu.

2. **`02_flowchart_utama_role`** *(Lampiran 1 — Gambar L1.1; opsional Bab 2.1)*  
   Menggambarkan alur masuk pengguna mulai dari Landing Page, FAQ/Chatbot, hingga autentikasi login (Email/Google OAuth + reCAPTCHA v2). Setelah login tervalidasi, sistem membagi akses ke 4 peran pengguna yang masing-masing dilanjutkan ke flowchart detail `R1–R4`.

3. **`03_workflow_warga`** *(Lampiran 1 — Gambar L1.2)*  
   Menampilkan alur pengguna Warga saat memantau status TPS (tanpa skor kepercayaan data) dan Peta Geospasial, serta mengirim laporan titik sampah liar lengkap dengan GPS dan foto. Warga juga dapat memakai AI Rekomendasi Daur Ulang lewat input teks maupun unggah foto (*Object Detection* `[Planned]`).

4. **`04_workflow_admin_tps`** *(Lampiran 1 — Gambar L1.3)*  
   Merinci operasional harian Admin TPS mulai dari input setoran (form harian atau *bulk* CSV) yang tercatat ke *Audit Log*, hingga pengecekan *forecast* kepenuhan dan rute pengalihan OSRM. Diagram ini juga mencakup alur *Digital Time-Slot Booking* truk ke TPA Sarimukti dengan validasi kuota dinamis hingga bongkar muatan selesai.

5. **`05_workflow_pemantau_dlh`** *(Lampiran 1 — Gambar L1.4)*  
   Menggambarkan alur Pemantau KLHK/DLH dalam mengawasi seluruh TPS lewat Peta 5 Tab (termasuk analisis Rekomendasi Titik TPS Baru `[Planned]`) dan memperbarui status kendala TPA Sarimukti (`Normal`/`Hujan`/`Alat Terbatas`). Pemantau juga menindaklanjuti laporan sampah liar bersama tim lapangan hingga selesai serta mengekspor peringkat kinerja TPS ke PDF/CSV.

6. **`06_workflow_super_admin`** *(Lampiran 1 — Gambar L1.5)*  
   Menjelaskan kendali penuh Super Admin lintas seluruh modul, termasuk filter sumber data resmi versus simulasi (`REAL_OPEN_DATA` / `SIMULATED_DUMMY`) dan inspeksi *Audit Log* global. Selain itu, Super Admin memiliki akses khusus untuk mengevaluasi metadata model AI/CV seperti *confidence score*, *cosine/jaccard similarity*, dan *latency*.

7. **`07_alur_lintas_role_dan_ai`** *(Proposal Bab 2.2 — Gambar 2.2)*  
   Merangkum tiga interaksi kritis lintas-peran: pipeline CCTV *Object Detection* untuk validasi *Trust Score* & *Audit Log*, sinkronisasi status kendala TPA terhadap kuota *booking* truk, serta siklus laporan sampah liar warga hingga bersih. Diagram ini memudahkan juri melihat alur *Input–Process–Output* yang langsung menjawab masalah lapangan Bandung.

---

## Dokumen Pendukung

- **`workflow.md`**: Berisi rincian lengkap alur sistem, status implementasi repo dev vs rencana terbaru, matriks hak akses (RBAC), panduan caption gambar untuk Proposal, serta **estimasi kebutuhan teknis & biaya pengembangan dalam IDR** untuk proyeksi keuangan Bab IV.
