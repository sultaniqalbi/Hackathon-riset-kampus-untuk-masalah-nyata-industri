# BandungBersih GIS — Dashboard Geospasial Pengelolaan Sampah Bandung

Platform web geospasial pengelolaan sampah **Kota Bandung (`32.73`)** dan **Kabupaten Bandung (`32.04`)** untuk masyarakat, pengelola TPS/TPA, pemantau KLHK/DLH, dan super admin.

## Fitur Utama
1. **Landing Page, FAQ & Chatbot Bantuan** (`/`, `/faq`, `/login`) — Autentikasi Email+Password, Login Google OAuth, dan Google reCAPTCHA v2.
2. **Dashboard 4 Role** (`/dashboard`, khusus user login) — Daftar TPS Bandung dengan kolom & tombol aksi dinamis per role.
3. **Input Data** (`/input-data`) — Form setoran harian & bulk import CSV untuk Admin TPS / Super Admin.
4. **Peta Geospasial 4 Tab** (`/peta`) — MapLibre GL JS (highlight Kota & Kab. Bandung, 431 batas kelurahan/desa asli BIG/Kemendagri 2025 dengan 3 warna status, kontur DEM + rute jalan landai OSRM + Google Maps, titik sampah liar, serta tracking truk & digital time-slot booking TPA Sarimukti).
5. **Laporan & Tindak Lanjut** (`/laporan`) — Peringkat kinerja TPS, ekspor PDF & CSV, serta pengelolaan laporan masuk.
6. **Upload Laporan Warga** (`/lapor-sampah`) — Pelaporan titik sampah liar/sungai disertai unggah foto bukti.
7. **Marketplace Ekonomi Sirkular** (`/marketplace`) — Jual-beli material & produk olahan TPS.
8. **AI Rekomendasi Daur Ulang** (`/rekomendasi-ai`) — Engine ML lokal berbasis literatur KLHK/DLH (metadata model lengkap untuk Super Admin).

## Dokumentasi
- Design System: [`docs/DESIGN.md`](docs/DESIGN.md)
- Daftar Pustaka & Audit Lisensi: [`docs/DAFTAR_PUSTAKA.md`](docs/DAFTAR_PUSTAKA.md)

## Setup Lokal
```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npm run db:seed
npm run dev
```

Buka `http://localhost:3000`. Akun demo 4 role (password: `Password123!`):
- `superadmin@bandungbersih.id`
- `admintps@bandungbersih.id`
- `pemantau@dlh.bandung.go.id`
- `warga@bandungbersih.id`
