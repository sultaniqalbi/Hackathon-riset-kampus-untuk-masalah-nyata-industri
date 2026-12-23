# GeoSirkul — Sistem Geospasial Pengelolaan Sampah Bandung Raya

Platform web geospasial pengelolaan sampah **Kota Bandung (`32.73`)** dan **Kabupaten Bandung (`32.04`)** untuk warga, pengelola TPS/TPA, pemantau KLHK/DLH, dan super admin.

## Fitur Utama
1. **Landing Page & Transparansi Data** (`/`, `/faq`, `/kredibilitas-data`, `/privacy`, `/terms`) — Hero Gedung Sate, 4 KPI bersumber resmi, 4 akar masalah interaktif (domino rail), 4 alur warga (vertical domino dengan auto-rotate 5 detik + progress bar), FAQ hover/klik, dan navigasi `SharedPill` + transisi halaman halus.
2. **Asisten Bantuan & Chatbot Cerdas** — Menu 1–7 termasuk **Menu 7 (Hubungi Bantuan)** dengan routing kata kunci otomatis (masalah sampah/perizinan ke **DLH/KLHK**, masalah akun/bug ke **Super Admin**) serta pengecekan kata kunci bahan ke tabel `RecyclingRule` database.
3. **Dashboard 4 Role & Shell Persisten** (`/dashboard`, `/akun`) — Sidebar persisten, paginasi **10 data per halaman**, serta edit akun mandiri untuk Warga dan Admin TPS/TPA.
4. **Peta Geospasial Interaktif** (`/peta`) — MapLibre GL JS (431 batas kelurahan/desa Kota & Kab. Bandung, 157 titik TPS, kontur DEM, rute jalan landai OSRM, titik sampah liar, dan tracking truk TPA Sarimukti khusus non-warga).
5. **CCTV Bak TPS Berbasis Kapasitas Real-Time** (`/cctv`, khusus non-warga) — **Admin TPS** hanya melihat 1 kamera TPS miliknya (`assignedTpsId`); **Pemantau DLH/TPA** & **Super Admin** melihat seluruh TPS. Visual 3 level (`Aman <70%`, `Waspada 70–89%`, `Kritis ≥90%`) dengan garis batas Hijau/Kuning/Merah presisi + aksi WhatsApp Supir/TPA saat kritis.
6. **Input Setoran Berstempel Foto** (`/input-data`) — Admin TPS mencatat setoran harian khusus TPS miliknya dengan bukti foto wajib berstempel koordinat & waktu otomatis (`<canvas>`) serta peringatan pengalihan TPS terdekat.
7. **Absensi QR Statis Armada** (`/histori-truk`, `/lacak-truk/[token]`) — 1 QR permanen per TPS/TPA tanpa perlu akun sopir; validasi GPS radius `<= 500m`, input nama sopir & plat tiap scan, log akumulatif per lokasi.
8. **Laporan, Peringkat TPS & Hapus 1 Laporan** (`/laporan`) — Peringkat kinerja TPS, ekspor **PDF** (`jspdf` + `jspdf-autotable`), verifikasi status laporan warga, **ikon hapus merah kanan atas + pop-up `<dialog>`** untuk menghapus 1 laporan, serta hapus massal khusus Super Admin.
9. **Pelaporan Warga & AI Daur Ulang** (`/lapor-sampah`, `/rekomendasi-ai`) — Pelaporan titik sampah liar bergeotag (kuota 5x/hari per akun UTC) dan rekomendasi nilai ekonomi daur ulang tanpa batas harian bagi pengguna login.

## Hak Akses per Role (Diverifikasi di Server)
| Role | Akses Utama |
| :--- | :--- |
| **Warga** | Dashboard, Peta (tanpa tab Truk), Lapor Sampah (5x/hari UTC), AI Daur Ulang, Akun Saya |
| **Admin TPS** | 1 TPS miliknya (`assignedTpsId`): Input Setoran + foto stempel, 1 CCTV TPS, Histori & QR Truk, Terima/Hapus Laporan Masuk, Akun Saya |
| **Pemantau (DLH/KLHK)** | Seluruh 157 TPS: Peta + tab Truk, Semua CCTV TPS, Histori & QR Truk, Laporan & Peringkat (Ekspor PDF), Terima/Hapus Laporan |
| **Super Admin** | Akses penuh seluruh menu + mode uji simulasi CCTV + Hapus Semua Laporan |
| **Sopir Truk** | Tanpa akun — scan QR statis `/lacak-truk/[token]` (GPS radius `<= 500m`) |

## Dokumentasi
- Sistem Desain & Kontrak Animasi: [`docs/DESIGN.md`](docs/DESIGN.md)
- Daftar Pustaka & Lisensi: [`docs/DAFTAR_PUSTAKA.md`](docs/DAFTAR_PUSTAKA.md)

## Setup Lokal
```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`. Jangan pernah melakukan commit file `.env`.

## Keamanan
- Password di-hash; validasi role dilakukan di sisi server (`requireApiRole` / `auth()`).
- Rate limiting & sanitasi teks aktif pada endpoint publik (`/api/faq`, pelaporan, lupa sandi).
- Tidak ada file `.env` atau secret key yang terlacak di Git.
- Marker plat nomor truk pada peta memakai `textContent` (bukan interpolasi `innerHTML`).
- Jalankan `npm audit --omit=dev` secara berkala (pembaruan mayor seperti `next@16`, `next-auth@5`, `jspdf@4`, `zod@4` memerlukan pengujian terpisah sebelum dinaikkan).
