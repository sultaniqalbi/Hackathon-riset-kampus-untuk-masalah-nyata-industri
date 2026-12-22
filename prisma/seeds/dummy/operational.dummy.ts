import { DataSource, ReportStatus, Role, TicketStatus } from "@prisma/client";

/**
 * DATA SIMULASI (SIMULATED_DUMMY) — Dipisah ketat dari data resmi.
 * Semua data operasional demo, akun uji coba, laporan warga, tiket truk,
 * dan produk marketplace berasal dari file ini.
 */
const SEED_PW = process.env.SEED_DEMO_PASSWORD || "GeoSirkul#2026!Bd9";

export const DEMO_USERS = [
  {
    email: "ops.ctrl-741@geosirkul.web.id",
    name: "Raka Pratama (Super Admin)",
    password: SEED_PW,
    role: Role.SUPER_ADMIN,
    tpsCode: null,
  },
  {
    email: "tps.orari-309@geosirkul.web.id",
    name: "Dedi Kurniawan (Admin TPS ORARI)",
    password: SEED_PW,
    role: Role.ADMIN_TPS,
    tpsCode: "TU001",
  },
  {
    email: "dlh.mon-582@geosirkul.web.id",
    name: "Siti Rahmawati (Pemantau DLH/KLHK)",
    password: SEED_PW,
    role: Role.PEMANTAU,
    tpsCode: null,
  },
  {
    email: "warga@bandungbersih.id",
    name: "Budi Santoso (Warga Sukasari)",
    password: SEED_PW,
    role: Role.WARGA,
    tpsCode: null,
  },
];

export const DUMMY_ILLEGAL_DUMPS = [
  {
    title: "Tumpukan Plastik di Bantaran Sungai Cikapundung",
    description: "Sampah rumah tangga dan styrofoam menyangkut di pinggiran jembatan setelah hujan deras.",
    locationName: "Jl. Siliwangi dekat Babakan Siliwangi",
    riverOrArea: "Sungai Cikapundung",
    lat: -6.8858,
    lng: 107.6085,
    status: ReportStatus.BARU,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    title: "Pembuangan Liar Lahan Kosong Citepus",
    description: "Karung sisa bangunan dan sampah pasar menumpuk di sisi saluran air Citepus.",
    locationName: "Dekat Jl. Pagarsih Barat, Cicendo",
    riverOrArea: "Sungai Citepus",
    lat: -6.9224,
    lng: 107.5892,
    status: ReportStatus.DIPROSES,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    title: "Tumpukan Sampah Liar Dekat Jembatan Dayeuhkolot",
    description: "Sampah kiriman mengendap di bantaran Citarum sektor Dayeuhkolot.",
    locationName: "Jl. Raya Dayeuhkolot, Kab. Bandung",
    riverOrArea: "Sungai Citarum (Dayeuhkolot)",
    lat: -6.9882,
    lng: 107.6264,
    status: ReportStatus.BARU,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    title: "Penumpukan Pinggir Jalan Soekarno-Hatta Timur",
    description: "Tumpukan kardus dan plastik pasar malam belum terangkut sejak pagi.",
    locationName: "Jl. Soekarno-Hatta KM 12, Gedebage",
    riverOrArea: "Koridor Soekarno-Hatta",
    lat: -6.9425,
    lng: 107.6789,
    status: ReportStatus.SELESAI,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
];

export const DUMMY_TRUCK_TICKETS = [
  {
    ticketCode: "TKT-BDG-001",
    tpsCode: "TU001",
    plateNumber: "D 8412 AB",
    driverName: "Asep Sunandar",
    slotWindow: "08:00-08:30",
    status: TicketStatus.ON_THE_WAY,
    estimatedKg: 4200,
    currentLat: -6.8542,
    currentLng: 107.4981,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    ticketCode: "TKT-BDG-002",
    tpsCode: "TU015",
    plateNumber: "D 8921 CD",
    driverName: "Ujang Mulyana",
    slotWindow: "08:00-08:30",
    status: TicketStatus.AT_TPA,
    estimatedKg: 5100,
    currentLat: -6.8035,
    currentLng: 107.3548,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    ticketCode: "TKT-BDG-003",
    tpsCode: "TT021",
    plateNumber: "D 8104 EF",
    driverName: "Yayat Hidayat",
    slotWindow: "08:30-09:00",
    status: TicketStatus.BOOKED,
    estimatedKg: 4800,
    currentLat: -6.9512,
    currentLng: 107.6948,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    ticketCode: "TKT-BDG-004",
    tpsCode: "KB002",
    plateNumber: "D 8733 GH",
    driverName: "Encep Rohman",
    slotWindow: "09:00-09:30",
    status: TicketStatus.BOOKED,
    estimatedKg: 4600,
    currentLat: -6.9384,
    currentLng: 107.7521,
    dataSource: DataSource.SIMULATED_DUMMY,
  },
];

export const DUMMY_MARKETPLACE_PRODUCTS = [
  {
    slug: "kompos-granul-tps-orari-25kg",
    tpsCode: "TU001",
    title: "Kompos Organik Granul Matang (25 kg)",
    category: "Kompos",
    priceIdr: 45000,
    stock: 64,
    unit: "karung",
    description: "Kompos hasil fermentasi sampah organik terpilah TPS ORARI Sukasari, siap pakai untuk pertanian kota dan taman.",
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    slug: "cacahan-flakes-pet-bening-gedebage",
    tpsCode: "TT021",
    title: "Cacahan Flakes PET Bening Bersih",
    category: "Plastik Cacah",
    priceIdr: 8500,
    stock: 420,
    unit: "kg",
    description: "Flakes PET bening tanpa label dan tutup hasil pencucian TPS3R Gedebage, cocok untuk industri tekstil & bijih plastik.",
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    slug: "paving-block-plastik-daur-ulang-soreang",
    tpsCode: "KB003",
    title: "Paving Block Komposit Plastik (Kuat Tekan Tinggi)",
    category: "Paving Blok",
    priceIdr: 4200,
    stock: 850,
    unit: "buah",
    description: "Paving block ramah lingkungan berbahan plastik LDPE/PP daur ulang dan pasir, tahan retak untuk area parkir & trotoar.",
    dataSource: DataSource.SIMULATED_DUMMY,
  },
  {
    slug: "maggot-bsf-kering-pakan-ikan-baleendah",
    tpsCode: "KB001",
    title: "Maggot BSF Kering Pakan Ikan & Unggas",
    category: "Maggot BSF",
    priceIdr: 38000,
    stock: 95,
    unit: "kg",
    description: "Protein tinggi (>40%) hasil biokonversi sampah organik pasar di TPS3R Baleendah.",
    dataSource: DataSource.SIMULATED_DUMMY,
  },
];

/**
 * Generator deterministik volume harian simulasi kelurahan (kg/hari)
 * sehingga sebaran 3 warna (Hijau <2t, Kuning 2-4.9t, Merah >=5t) realistis dan konsisten.
 */
export function simulatedKelurahanVolumeKg(kode: string): number {
  let hash = 0;
  for (let i = 0; i < kode.length; i++) {
    hash = (hash * 31 + kode.charCodeAt(i)) % 10000;
  }
  const bucket = hash % 10;
  if (bucket < 5) return 700 + (hash % 1200);       // Hijau: 700 - 1.899 kg (< 2 ton)
  if (bucket < 8) return 2100 + (hash % 2700);      // Kuning: 2.100 - 4.799 kg (2 - 4,9 ton)
  return 5100 + (hash % 2800);                      // Merah: 5.100 - 7.899 kg (>= 5 ton)
}
