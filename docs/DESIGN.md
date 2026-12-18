# DESIGN.md — BandungBersih GIS (Dashboard Geospasial Pengelolaan Sampah Bandung)

## 1. Prinsip Desain Utama
- **Satu Fitur = Satu Tampilan**: Setiap fitur utama memiliki halaman khusus (`/`, `/dashboard`, `/peta`, `/input-data`, `/laporan`, `/lapor-sampah`, `/marketplace`, `/rekomendasi-ai`, `/faq`, `/login`) agar lega dan mudah dipahami lintas audiens (warga awam/lansia, petugas TPS/TPA, hingga pemantau KLHK/DLH).
- **Tanpa Dark Mode / Tanpa Toggle Tema**: Hanya satu tema terang bersih berkontras tinggi (`color-scheme: light`) supaya nyaman dibaca di dalam ruangan maupun di luar ruangan oleh petugas lapangan dan lansia.
- **Transparansi Sumber Data**: Data resmi (`REAL_OPEN_DATA`) dan data simulasi (`SIMULATED_DUMMY`) selalu dipisahkan dan diberi badge visual yang jelas.

---

## 2. Sistem Warna (Aturan 60-30-10)

| Porsi & Peran | Nama Warna | Hex | Penerapan UI |
| :--- | :--- | :--- | :--- |
| **60% Netral** | Clean Off-White | `#F9FBF9` | Background utama seluruh halaman (lebih lembut dari putih murni, tidak menyilaukan) |
| | Pure White | `#FFFFFF` | Latar kartu, tabel, modal `<dialog>`, kolom input |
| | Charcoal Green | `#1B2A28` | Teks judul (`H1`–`H3`) dan paragraf utama (kontras > 14:1, WCAG AAA) |
| | Muted Slate | `#4B5E5B` | Subjudul kecil, placeholder, tanggal, keterangan tambahan |
| | Soft Mist | `#D1DDD9` | Border tipis `1px` pada kartu, input, dan garis pemisah tabel |
| **30% Brand** | Deep Pine Green | `#1D5C53` | Navbar penuh (teks `#FFFFFF`), menu aktif, tab aktif, ikon utama, footer, focus border |
| | Deep Pine Hover | `#15453E` | Hover tombol brand & drawer mobile navbar |
| | Soft Sage Tint | `#E6F2EF` | Latar lingkaran ikon, badge info, badge Data Resmi, header tabel, kotak edukasi |
| **10% Aksen** | Warm Amber | `#D97706` | Tombol aksi utama (CTA: *Masuk / Setor Sekarang*, *Simpan*, *Pesan Slot*), toggle ON, checkbox terpilih |
| | Deep Amber | `#B45309` | Hover state tombol CTA utama & teks badge Data Simulasi |
| | Toggle Off | `#CBD5E1` | Sakelar (toggle) saat nonaktif |

### Warna Semantik Status & Peta (Selalu Disertai Label Teks/Ikon)
- **Status Kapasitas TPS**:
  - Aman (`< 70%`): `#1D5C53` (latar `#E6F2EF`)
  - Waspada (`70%–89%`): `#D97706` / `#B45309` (latar `#FEF3C7`)
  - Kritis / Penuh (`>= 90%`): `#B91C1C` (latar `#FEE2E2`)
- **Highlight Makro Peta Indonesia (MapLibre GL JS)**:
  - Kota Bandung (`32.73`): `#1D5C53` (fill opacity `0.22`, garis tegas `2.5px`)
  - Kabupaten Bandung (`32.04`): `#2E6F8E` (fill opacity `0.16`, garis putus-putus `2px`)
- **Choropleth 3 Warna Kelurahan/Desa (431 Batas Asli BIG/Kemendagri)**:
  - Hijau (`< 2 ton/hari`): `#16A34A`
  - Kuning (`2–4,9 ton/hari`): `#EAB308`
  - Merah (`>= 5 ton/hari`): `#DC2626`
- **Garis Kontur DEM & Rute Jalan Landai**:
  - Kontur Elevasi (AWS Terrarium DEM): `#1D5C53` (`opacity 0.28`)
  - Garis Rute Aktif (OSRM): `#D97706` (`width 5px`)
  - Kategori Kemiringan Lereng: Landai (`< 8%`, `#1D5C53`), Sedang (`8–15%`, `#D97706`), Curam (`> 15%`, `#B91C1C`)

---

## 3. Tipografi
- **Font Utama**: **Host Grotesk** (`next/font/google`, lisensi SIL OFL 1.1, *uniwidth variable font* — tebal-tipis tidak menggeser lebar teks).
- **Skala Ketebalan**:
  - `800 ExtraBold`: Hero headline (`H1`), angka KPI besar (`tabular-nums`)
  - `700 Bold`: Judul halaman, tombol CTA utama, nama TPS pada tabel
  - `600 SemiBold`: Subjudul section (`H2`–`H3`), judul kartu, header tabel, badge status
  - `500 Medium`: Label form, item navigasi
  - `400 Regular`: Paragraf isi, alamat, catatan operasional (`min 14px–16px`)

---

## 4. Tata Letak Atas ke Bawah (Wireframe)
1. **Navbar / App Bar (`68px`, sticky)**: Latar penuh `#1D5C53`, logo & navigasi `#FFFFFF`, tombol CTA `#D97706` di pojok kanan, menu menyesuaikan role aktif.
2. **Hero Section**: Latar `#F9FBF9`, judul `#1B2A28` dengan kata sorotan `#1D5C53`, tombol utama `#D97706` dan tombol sekunder transparan berbingkai `#1D5C53`.
3. **Kartu Informasi & KPI**: Latar `#FFFFFF`, border `1px solid #D1DDD9`, `rounded-xl`, ikon dalam lingkaran `#E6F2EF` dengan warna ikon `#1D5C53`.
4. **Tabel Responsif**: Sticky `thead` berlatar `#E6F2EF`, pada lebar `< 680px` (`@container`) otomatis berubah menjadi kartu bertumpuk agar terbaca di layar HP.
5. **Formulir & Kontrol**: Input berlatar `#FFFFFF`, border `#D1DDD9`, tinggi sentuh minimal `48px`, border fokus `#1D5C53`, validasi `:user-invalid` (`#B91C1C` setelah interaksi), modal memakai elemen native `<dialog>`.
6. **Footer & Chatbot Mengambang**: Footer penuh `#1D5C53` dengan transparansi sumber data; tombol **Bantuan** (`#D97706`) di pojok kanan bawah membuka asisten FAQ interaktif gaya Shopee.

---

## 5. Matriks Tampilan Dashboard per Role

| Role | Kolom Tabel TPS | Tombol Aksi Utama |
| :--- | :--- | :--- |
| **Warga** | Nama TPS, Alamat, Volume Terkini, Status Kapasitas | Peta, Kirim Laporan, Marketplace |
| **Admin TPS** | Nama TPS, Alamat, Volume Terkini, Status Kapasitas, Skor Kepercayaan | Peta, Input Data, Marketplace, Terima Laporan |
| **Pemantau (KLHK/DLH)** | Nama TPS, Alamat, Volume Terkini, Status Kapasitas, Skor Kepercayaan | Peta, Marketplace, Terima Laporan |
| **Super Admin** | Seluruh kolom + Kode Wilayah (`32.73`/`32.04`) + Badge & Filter Sumber Data | Akses seluruh fitur + Metadata Model AI |
