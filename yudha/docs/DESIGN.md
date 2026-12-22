# DESIGN.md — GeoSirkul (Dashboard Geospasial Pengelolaan Sampah Bandung)

## 1. Prinsip Desain Utama
- **Daftar Kerja dan Rincian (Recraft.site)**: Tata letak operasional menggunakan alur *kondisi saat ini → temukan item → periksa rincian → ambil tindakan* dengan pola *master-detail* (daftar di kiri, rincian + aksi kontekstual di kanan) dan persistensi filter pada URL.
- **Ruang Terbuka Tanpa Kartu Berulang**: Judul, indeks, FAQ, dan empat pilar operasional diletakkan di ruang terbuka dengan pemisah garis tipis (`1px solid #CBD7D3`) sehingga fokus pengguna tertuju pada data dan aksi, bukan tumpukan kotak.
- **Tema Terang Berkontras Tinggi (`color-scheme: light`)**: Dioptimalkan untuk pembacaan di dalam ruangan maupun di luar lapangan oleh warga, petugas TPS/TPA, dan pemantau DLH/KLHK.
- **Transparansi Sumber Data**: Data resmi (`REAL_OPEN_DATA`) dan data simulasi (`SIMULATED_DUMMY`) dipisahkan secara jelas pada modul operasional.

---

## 2. Sistem Warna (Opsi A — Civic Pine & Municipal Ochre)

| Porsi & Peran | Nama Warna | Hex | Penerapan & Kontras |
| :--- | :--- | :--- | :--- |
| **60% Netral** | Mineral Paper | `#F6F8F6` | Latar utama halaman |
| | Subtle Sage Surface | `#EDF2EE` | Header tabel & bilah judul antrean |
| | Pure White | `#FFFFFF` | Permukaan kerja utama, modal `<dialog>`, kolom input |
| | Ink Primary | `#142220` | Judul & teks utama (`> 15.5:1` pada `#F6F8F6`, WCAG AAA) |
| | Muted Slate | `#485B57` | Keterangan pendukung, alamat, label (`> 6.8:1`) |
| | Hairline Rule | `#CBD7D3` | Garis pemisah tipis `1px` dan border permukaan |
| **30% Brand** | Civic Pine | `#165249` | Navbar (`64px`), sidebar dashboard, tab aktif, ikon utama, footer |
| | Civic Pine Dark | `#0F3E37` | Hover tombol brand & bilah legal footer |
| | Deep Pine Scrim | `#0E2B26` | Scrim fotografi hero & latar atmosferik footer |
| | Soft Sage Tint | `#E6F1EE` | Latar baris terpilih, badge info, status aman |
| **10% Aksen** | Municipal Ochre | `#B45309` | Tombol CTA utama (teks `#FFFFFF`, **`5.02:1` WCAG 2.2 AA**) |
| | Deep Ochre | `#92400E` | Hover tombol CTA utama |

### Warna Semantik Status & Peta
- **Aman (`< 70%`)**: `#165249` (latar `#E6F1EE`)
- **Waspada (`70%–89%`)**: `#B45309` / `#92400E` (latar `#FEF3C7`)
- **Kritis (`>= 90%`)**: `#B91C1C` / `#991B1B` (latar `#FEE2E2`)
- **Batas Peta**: Kota Bandung `#165249`, Kabupaten Bandung `#1E5C7A`

---

## 3. Tipografi, Radius & Aksesibilitas
- **Font Utama**: **Host Grotesk** (`next/font/google`, *uniwidth variable font* — bobot bold tidak menggeser lebar teks).
- **Font Teknis**: **IBM Plex Mono** khusus untuk kode Kemendagri (`32.73`/`32.04`), kode TPS (`TU001`), nomor polisi truk, dan koordinat GPS/elevasi.
- **Skala**: Display `clamp(1.85rem, 3.2vw, 2.85rem)` (`line-height: 1.06`), Body `1rem` (`line-height: 1.55`, batas baca `60–64ch`), angka menggunakan `tabular-nums`.
- **Hierarki Radius**: Permukaan kerja utama **`12px` (`rounded-xl`)**; kontrol interaktif (tombol, input, tab, badge) **`6px` (`rounded-md`)**.
- **Fokus Dua Lapis & Target Sentuh**: Garis fokus `2px` dengan celah permukaan `2px`; seluruh tombol & kontrol utama memiliki tinggi sentuh minimal **`44px`–`48px`** serta aman pada lebar **`320 px`** (`minmax(0, 1fr) auto`, `min-w-0`).
- **Gerak**: Terarah (`140–180 ms`), dapat dibalik, dengan sorotan tenang pada baris yang berubah dan patuh penuh pada `prefers-reduced-motion: reduce`.
