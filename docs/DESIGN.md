# DESIGN.md — GeoSirkul (Sistem Geospasial Pengelolaan Sampah Bandung Raya)

## 1. Prinsip Desain Utama
- **Satu Fitur = Satu Tampilan**: Setiap fitur utama memiliki halaman khusus (`/`, `/dashboard`, `/peta`, `/input-data`, `/cctv`, `/laporan`, `/histori-truk`, `/lapor-sampah`, `/rekomendasi-ai`, `/faq`, `/login`, serta `/lacak-truk/[token]` khusus sopir truk tanpa akun). Modul `/marketplace` tidak digunakan.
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
- **Hierarki Lengkungan & Anti-Pattern (Wajib — Tanpa Pill Badge)**:
  - Panel / media / modal `<dialog>`: `rounded-xl` (`12px`)
  - Tombol / input / select: `rounded-lg` (`8px`)
  - Label status & sumber data: `rounded-md` (`6px`)
  - **DILARANG (Banned)**: `rounded-full` untuk status badge, label eyebrow section, atau tombol CTA; dilarang badge gelap bertitik warna + teks `ALL-CAPS` di atas heading (pola AI slop). Gunakan teks eyebrow polos (`text-xs font-semibold text-[#1D5C53]`, sentence case).
  - *Pengecualian tunggal*: wadah lingkaran logo instansi pemerintah resmi di Footer (`rounded-full bg-white`).

---

## 4. Tata Letak, Aksesibilitas & Animasi
1. **Navbar (`68px`, sticky)**: Latar solid `#F8F9FA` (tidak transparan), border bawah `#D1DDD9`, logo GeoSirkul (`geosirkul-logo.jpg`), navigasi `Peta`, `Tentang Kami`, `Panduan`, `FAQ`, tombol CTA `Masuk` (`#D97706` teks `#1B2A28`).
2. **Hero Halaman 1 (Hybrid Gedung Sate)**: Latar ilustrasi Gedung Sate (`hero-gedung-sate.jpg`) di kanan dengan gradasi mulus ke `#F9FBF9` di kiri, CTA `Buka Peta →` & `Berikan Laporan` (membuka pop-up Login jika tamu), serta kartu 4 KPI bawah (`157` Total TPS, `431` Kel/Desa, `1.507,9 t/hr` Timbulan Sampah, `87,1%` Terkelola) yang tiap angkanya dilengkapi tautan sumber resmi berikon `↗`.
3. **Section 2 — Akar Masalah & Solusi**: Eyebrow teks polos, timeline horizontal 4 tahap masalah (`68%`, `±Rp77 Jt/Hari`, `5 vs 70 Ton`, `Telat Lapor`), pemisah `rounded-lg`, dan kartu showcase hijau gelap `#1D5C53` berisi pratinjau peta + 4 fitur inti.
4. **Empat Pilar Operasional (`/`)**: Disusun sebagai 4 baris horizontal terbuka dalam `<ol>` dipisah garis `#D1DDD9`, grid 12 kolom (`2 + 5 + 5`), menumpuk vertikal di `< 1024px`.
5. **Shell Persisten & Pagination**: `PersistentPortalFrame` menjaga sidebar & top bar `DashboardShell` tetap terpasang saat berpindah menu (`SharedPill` `layoutId` 60fps tanpa kedip). Seluruh tabel/daftar panjang memakai `PaginationBar` **10 data per halaman**.
6. **Ekspor & Setoran**: Seluruh akun hanya mendukung **Ekspor PDF** (`jspdf` + `jspdf-autotable`), tanpa ekspor/impor CSV. `/input-data` wajib foto bukti kamera/galeri dengan stempel datasheet otomatis pada gambar (`<canvas>`).
7. **Formulir, Akses & Target Sentuh**: Input minimal `48px`, tombol/tautan interaktif minimal `44px`, validasi `:user-invalid` (`#B91C1C`), fokus keyboard `:focus-visible` (`2px solid #1D5C53`), modal `<dialog>`. Klik menu wajib login oleh tamu langsung membuka pop-up Login.
8. **Footer & Bantuan**: Footer `#1D5C53` bertekstur grid tipis, berisi logo GeoSirkul, deskripsi misi, **4 lambang instansi resmi dalam lingkaran putih** (Pemkab Bandung, Pemkot Bandung, Pemprov Jabar, Kementerian LH) menuju portal resminya, watermark besar `GEOSIRKUL` gradasi pudar vertikal, baris copyright kiri–kanan, serta tombol **Bantuan** mengambang (`#D97706` teks `#1B2A28`).

---

## 5. Matriks Tampilan Dashboard & Akses per Role (Diverifikasi di Server)

| Role | Kolom Tabel TPS (10/halaman) | Modul &amp; Menu Sidebar |
| :--- | :--- | :--- |
| **Warga** | Nama TPS, Alamat, Volume Terkini, Status Kapasitas | Dashboard, Peta (tanpa tab Truk), Lapor Sampah (`/lapor-sampah`, maks 5x/hari UTC), AI Daur Ulang (unlimited), Akun Saya |
| **Admin TPS** | TPS miliknya (`assignedTpsId`) + Skor Kepercayaan | Dashboard, Peta (+ tab Truk), Input Setoran (1 TPS + foto stempel datasheet + riwayat & Ekspor PDF), Histori &amp; QR Truk (1 TPS + Ekspor PDF), Terima Laporan Masuk, Akun Saya |
| **Pemantau (KLHK/DLH)** | Seluruh 157 TPS + Skor Kepercayaan | Dashboard, Peta (+ tab Truk &amp; atur slot TPA), CCTV AI 24 Jam (`/cctv`), Histori &amp; QR Truk (semua TPS &amp; TPA + Ekspor PDF), Laporan &amp; Peringkat (Ekspor PDF + terima laporan warga), Akun Saya |
| **Super Admin** | Seluruh kolom + Kode Wilayah + Sumber Data + Statistik Resmi | Seluruh menu + CCTV AI 24 Jam (`/cctv`) + Metadata Model AI + Hapus Semua Laporan + Ekspor PDF |
| **Sopir Truk (Tanpa Akun)** | Tidak masuk dashboard | Scan QR statis permanen TPS/TPA (`/lacak-truk/[token]`) → validasi GPS radius `<= 500m` → pop-up Nama Sopir + Plat → `"Absensi tercatat"`. Status otomatis `"Sedang Perjalanan"` di dashboard setelah 30 menit sejak scan terakhir. |

---

## 6. Sistem Animasi & Kontrak Motion (60fps, Tanpa `transition: all`)

Seluruh animasi wajib berfungsi nyata (terhubung ke state interaksi/navigasi/data), berjalan di GPU (`transform`, `opacity`, `scaleX`), **dilarang memakai `transition: all`**, dan wajib menghormati `prefers-reduced-motion: reduce`.

### A. Kurva, Durasi & Utilitas Dasar
- **Kurva Standar (`EASE_STANDARD`)**: `cubic-bezier(0.22, 1, 0.36, 1)` (`[0.22, 1, 0.36, 1]` di `src/components/motion/Primitives.tsx`).
- **Spring Navigasi (`SharedPill`)**: `type: "spring", stiffness: 420, damping: 34` (diperpendek ke `duration: 0.08` saat `useReducedMotion()` aktif).
- **Tombol Taktil (`.btn-tactile` di `globals.css`)**: transisi eksplisit `transform 160ms` (`hover: -1px`, `active: scale(0.98)`) + `background-color / border-color / color 150ms`.

### B. Primitif Framer Motion (`src/components/motion/Primitives.tsx`)
| Primitif | Trigger & Perilaku | Durasi & Properti | Lokasi Pemakaian |
| :--- | :--- | :--- | :--- |
| **`ScrollReveal`** | `whileInView` (`once: true, amount: 0.1`) | `440ms`, `opacity 0→1`, `y 20→0`, `scale 0.985→1` | Heading & blok utama Landing Page |
| **`ImageReveal`** | `whileInView` (`once: true, amount: 0.1`) | `500ms easeOut`, `scale 1.05→1`, `opacity 0.88→1` | Foto editorial |
| **`StaggerGroup` + `StaggerItem`** | `whileInView` (`staggerChildren: 0.08`) | `420ms` per item (`y 18→0`, `scale 0.98→1`) | Kartu KPI & ringkasan Dashboard |
| **`RollingNumber`** | `useInView` + `requestAnimationFrame` | `560ms` cubic-out dari `0.55×` nilai ke nilai akhir (`tabular-nums`) | 4 KPI Hero & angka metrik Dashboard |
| **`SharedPill`** | `layoutId` Framer Motion | Spring `420/34` untuk sorotan menu aktif tanpa kedip | Sidebar `DashboardShell`, Navbar publik (`public-nav-pill`), tab Peta/Dashboard |
| **Transisi Halaman Publik** | Perubahan `pathname` pada `PersistentPortalFrame` | `280ms`, `opacity 0→1`, `y 10→0` (`EASE_STANDARD`, GPU-only) | Seluruh halaman publik (`/`, `/peta`, `/faq`, dll.) |
| **`AnimatedBar`** | `whileInView` (`transformOrigin: left`) | `450ms`, `scaleX 0→ratio` | Progress kapasitas TPS di tabel |
| **`MorphButton`** | `layout` + `AnimatePresence mode="wait"` | `140–160ms` transisi `idle → loading → success` | Tombol kirim form utama |

### C. Pola Interaksi Komponen Khusus
1. **Domino Vertikal & Panggung Crossfade Alur Kerja (`OperationalPillars.tsx`)**:
   - **Panel Kiri (Klik-Only Vertical Domino)**: Menggunakan tinggi desktop tetap (`lg:h-[528px]`) tanpa *auto-expand* saat hover dan tanpa scrollbar internal; saat semua tertutup, 4 baris berbagi tinggi merata (`lg:h-1/4`). Ketika 1 baris diklik, baris aktif melebar vertikal (`lg:h-[67%]`) **ke atas dan ke bawah** sementara 3 baris lain menyusut ringkas (`lg:h-[11%]`, menampilkan nomor + ikon + judul singkat satu baris) dengan `transition-[height,background-color] duration-300` (`EASE_STANDARD`).
   - **Panggung Gambar Kanan**: Seluruh 4 foto terpasang sekaligus di DOM (*preloaded*) dan berpindah dengan crossfade GPU (`opacity 0↔1`, `scale 1.025↔1`, `360ms`) tanpa `mode="wait"` agar tidak ada jeda kosong/kedip, diikuti animasi pin `layoutId="workflow-gis-pin"`.
2. **Domino Rail Masalah (`ProblemSolutionSection.tsx`)**:
   - 4 kolom horizontal responsif (`md:w-1/4` ↔ `md:w-[52%]` / `md:w-[16%]`) bertransisi `width 300ms` (`EASE_STANDARD`), sedangkan panel detail kanan masuk mulus dengan `opacity` + `x: 18→0` (`260ms`).
3. **Kartu 4 Layanan Utama (`ProcessStepsSection.tsx`)**:
   - 4 kartu bersih tanpa overlay gelap menutupi ilustrasi (`aspect-[4/3]` + judul + deskripsi selalu terbaca); *hover* mengangkat kartu halus (`-translate-y-1`, `scale 1.03`, `250–300ms`, `EASE_STANDARD`). Klik langsung membuka rute publik atau pop-up Login.
4. **Hover/Click Akordeon FAQ (`HoverFaqList.tsx`)**:
   - Hover/klik membuka rincian dengan `height: 0 → auto` + `opacity` (`220ms`, `EASE_STANDARD`) dan rotasi ikon `180°`.
5. **Native Modal `<dialog>` (`globals.css`)**:
   - Memanfaatkan `@starting-style` + `allow-discrete`: dialog masuk dengan `opacity 0→1` & `translateY(10px) scale(0.98) → 0/1` (`200ms`), dan `::backdrop` memudar ke `rgba(27, 42, 40, 0.55)`.
6. **CSS Keyframes Operasional (`globals.css` & `/cctv`)**:
   - `.live-pulse-ring` (`calmLivePulse` `2s ease-out infinite`): cincin indikator aktif terbatas pada status live (mis. indikator rekaman kamera di `/cctv` internal admin).
   - `.ai-scan-line` (`aiScanSweep` `650ms` 1x) & garis pemindai CCTV YOLOv8 di `/cctv`.

### D. Aturan `prefers-reduced-motion`
- `useReducedMotion()` wajib dipakai di komponen interaktif (`OperationalPillars`, `ProblemSolutionSection`, `SharedPill`, `HoverFaqList`, `CctvYoloMonitor`) untuk menonaktifkan pergeseran posisi (`y`, `x`, `scale`, `height` pegas) menjadi transisi opacity instan (`<= 80ms`).
- `globals.css` menonaktifkan `scroll-behavior: smooth` dan Tailwind `motion-reduce:animate-none` mematikan spinner berputar saat preferensi reduced motion aktif.
