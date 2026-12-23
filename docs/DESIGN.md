# DESIGN.md — GeoSirkul (Sistem Geospasial Pengelolaan Sampah Bandung Raya)

## 1. Prinsip Desain Utama
- **Satu Fitur = Satu Tampilan**: Setiap fitur utama memiliki halaman khusus (`/`, `/dashboard`, `/peta`, `/input-data`, `/laporan`, `/histori-truk`, `/lapor-sampah`, `/rekomendasi-ai`, `/faq`, `/login`, serta `/lacak-truk/[token]` khusus sopir truk tanpa akun). Modul `/marketplace` tidak digunakan.
- **Tanpa Dark Mode / Tanpa Glassmorphism**: Hanya satu tema terang berkontras tinggi (`color-scheme: light`) menggunakan permukaan solid (`#FFFFFF` / `#F9FBF9`), garis grid/hairline `#D1DDD9`, dan tekstur kartografis halus tanpa efek blur/glassmorphism.
- **Transparansi Sumber Data 100% Real**: Halaman publik hanya menampilkan `REAL_OPEN_DATA`. Setiap foto, tabel, angka, dan grafik menyertakan keterangan sumber, tanggal, dan jenis data. Data kosong ditulis `"Data belum tersedia"`.
- **Akses Input & Keamanan**: Seluruh input pengguna (`/lapor-sampah`, `/rekomendasi-ai`, `/input-data`, `/laporan`) wajib login. Kuota pelaporan warga dibatasi maks 5x/hari per akun (`user.id`, reset harian UTC server), sedangkan AI Daur Ulang bersifat unlimited bagi pengguna yang sudah masuk. Nomor pengguna disimpan sebagai integer (`userNumber`) di database dan diformat `"GS-0001"` hanya pada tampilan frontend.

---

## 2. Sistem Warna (Aturan 60-30-10)

| Porsi & Peran | Nama Warna | Hex | Penerapan UI |
| :--- | :--- | :--- | :--- |
| **60% Netral** | Clean Off-White | `#F9FBF9` | Background utama seluruh halaman |
| | Navbar Neutral | `#F8F9FA` | Latar Navbar sticky (`68px`) dengan border bawah `1px solid #D1DDD9` |
| | Pure White | `#FFFFFF` | Latar panel, tabel, modal `<dialog>`, kolom input |
| | Charcoal Green | `#1B2A28` | Teks judul (`H1`–`H3`), paragraf utama, dan **teks pada tombol `#D97706`** (kontras > 6:1, WCAG AA/AAA) |
| | Muted Slate | `#4B5E5B` | Subjudul kecil, placeholder, tanggal, keterangan sumber |
| | Soft Mist | `#D1DDD9` | Border tipis `1px` pada panel, input, dan garis pemisah tabel/pilar |
| **30% Brand** | Deep Pine Green | `#1D5C53` | Footer penuh, menu/tab aktif, ikon utama, fokus keyboard, tautan sekunder |
| | Deep Pine Hover | `#15453E` | Hover tombol brand & navigasi gelap |
| | Deep Pine Header | `#0E2B26` | Header gelap opsional untuk panel operasional armada admin |
| | Soft Sage Tint | `#E6F2EF` | Latar ikon, label Data Resmi, header tabel, kotak info |
| **10% Aksen** | Warm Amber | `#D97706` | Tombol aksi utama (CTA) **wajib dengan teks `#1B2A28`** |
| | Deep Amber | `#B45309` | Hover tombol CTA utama, aksi oranye minimalis, & teks kecil berwarna amber |
| | Ochre Line | `#EA580C` | Garis bawah & ikon aksi oranye minimalis Empat Pilar |

### Warna Semantik Status & Peta (Selalu Disertai Teks atau Ikon, Radius Persegi `6px`)
- **Status Kapasitas TPS**:
  - Aman (`< 70%`): teks `#1D5C53`, latar `#E6F2EF`
  - Waspada (`70%–89%`): teks `#B45309`, latar `#FEF3C7`
  - Kritis / Penuh (`>= 90%`): teks `#B91C1C`, latar `#FEE2E2`
- **Highlight Makro Peta (MapLibre GL JS)**:
  - Kota Bandung (`32.73`): `#1D5C53`
  - Kabupaten Bandung (`32.04`): `#2E6F8E`
- **Garis Kontur DEM & Rute Jalan**:
  - Kontur Elevasi (AWS Terrarium DEM): `#1D5C53` (`opacity 0.28`)
  - Rute Aktif (OSRM + Estimasi Lereng): `#D97706` (`width 5px`)

---

## 3. Tipografi & Hierarki Radius
- **Font Utama**: **Host Grotesk** (`next/font/google`, uniwidth variable font 400–800). Angka KPI memakai bobot `800` + `tabular-nums`.
- **Font Teknis**: **IBM Plex Mono** khusus nomor urut pilar (`01`–`04`), kode TPS, nomor user (`GS-0001`), plat nomor, koordinat, dan timestamp.
- **Hierarki Lengkungan (Curved Proporsional — Tanpa Pill Badge)**:
  - Panel / media / modal `<dialog>`: `rounded-xl` (`12px`)
  - Tombol / input / select: `rounded-lg` (`8px`)
  - Label status & sumber data: `rounded-md` (`6px`) — dilarang `rounded-full` untuk status badge/tombol

---

## 4. Tata Letak, Aksesibilitas & Animasi
1. **Navbar (`68px`, sticky)**: Latar `#F8F9FA`, border bawah `#D1DDD9`, logo GeoSirkul (`geosirkul-logo.jpg`), navigasi `Peta`, `Tentang Kami`, `Panduan`, `FAQ`, tombol CTA `Masuk` (`#D97706` teks `#1B2A28`).
2. **Empat Pilar Operasional (`/`)**: Disusun sebagai 4 baris horizontal terbuka dalam `<ol>` dipisah garis `#D1DDD9`, grid 12 kolom (`2 + 5 + 5`), menumpuk vertikal di `< 1024px`. Live tracking & data sopir tidak tampil di landing page (khusus area admin/DLH).
3. **Tabel Responsif**: Sticky `thead` `#E6F2EF`; pada kontainer `< 680px` (`@container`) otomatis berubah menjadi tumpukan vertikal terbaca di mobile `320px+`.
4. **Formulir & Target Sentuh**: Input minimal `48px`, tombol/tautan interaktif minimal `44px`, validasi `:user-invalid` (`#B91C1C`), fokus keyboard `:focus-visible` (`2px solid #1D5C53`), modal memakai `<dialog>`.
5. **Animasi Fungsional**: `150–500ms`, tanpa `transition: all`, terhubung ke interaksi/data, dan menghormati `prefers-reduced-motion` (`<MotionConfig reducedMotion="user">`).
6. **Footer & Bantuan**: Footer penuh `#1D5C53` dengan transparansi sumber data dan **teks besar bold `GEOSIRKUL` berwarna putih di tengah bawah** (tanpa gambar logo), disertai tombol **Bantuan** mengambang (`#D97706` teks `#1B2A28`).

---

## 5. Matriks Tampilan Dashboard & Akses per Role (Diverifikasi di Server)

| Role | Kolom Tabel TPS | Modul &amp; Menu Sidebar (Tanpa Pusat FAQ) |
| :--- | :--- | :--- |
| **Warga** | Nama TPS, Alamat, Volume Terkini, Status Kapasitas | Dashboard, Peta (tanpa tab Truk), Lapor Sampah (`/lapor-sampah`, maks 5x/hari UTC), AI Daur Ulang (unlimited) |
| **Admin TPS** | TPS miliknya (`assignedTpsId`) + Skor Kepercayaan | Dashboard, Peta (+ tab Truk), Input Setoran (1 TPS), Histori &amp; QR Truk (1 TPS), Terima Laporan Masuk (tanpa peringkat seluruh TPS &amp; tanpa AI) |
| **Pemantau (KLHK/DLH)** | Seluruh 157 TPS + Skor Kepercayaan | Dashboard, Peta (+ tab Truk &amp; atur slot TPA), Histori &amp; QR Truk (semua TPS &amp; TPA), Laporan &amp; Peringkat (ekspor CSV/PDF + terima laporan warga, tanpa Input Setoran &amp; tanpa AI) |
| **Super Admin** | Seluruh kolom + Kode Wilayah (`32.73`/`32.04`) + Sumber Data | Seluruh 7 menu + Metadata Model AI + Hapus Semua Laporan |
| **Sopir Truk (Tanpa Akun)** | Tidak masuk dashboard | Scan QR statis permanen TPS/TPA (`/lacak-truk/[token]`) → validasi GPS radius `<= 500m` → pop-up Nama Sopir + Plat → `"Absensi tercatat"`. Status otomatis `"Sedang Perjalanan"` di dashboard setelah 30 menit sejak scan terakhir. |
