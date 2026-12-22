/**
 * Data resmi persampahan Bandung Raya (100% bersumber dari instansi resmi).
 * Sumber utama:
 * - DLH Kota Bandung (Open Data Kota Bandung, Kode BPS 32.73)
 * - DLH Kab. Bandung (Satu Data Kab. Bandung, Kode BPS 32.04)
 * - Pemprov Jawa Barat (Galura Data Jabar — Ritasi TPA Sarimukti)
 * - KLH RI (SIPSN Kementerian Lingkungan Hidup)
 */

export interface OfficialSourceLink {
  id: string;
  agency: string;
  scope: string;
  url: string;
}

export interface RegionalTpaSpec {
  id: "SARIMUKTI" | "LEGOK_NANGKA";
  name: string;
  role: "EKSISTING" | "PENGGANTI";
  location: string;
  serviceAreas: string[];
  areaHa: string;
  capacityTonPerDay: string;
  technology: string;
  status: string;
  lat: number;
  lng: number;
}

export interface KabBandungYearlyStat {
  year: number;
  potentialTonPerYear: number;
  managedTonPerYear: number | null;
  managedPercent: number | null;
  note?: string;
}

export interface WasteCompositionItem {
  category: string;
  sample2018TonPerDay: number;
  sample2019TonPerDay: number | null;
  proportionPct: number;
}

export const OFFICIAL_SOURCES: OfficialSourceLink[] = [
  {
    id: "opendata-kota-bandung-jenis",
    agency: "DLH Kota Bandung (Open Data)",
    scope: "Produksi sampah menurut jenisnya (2018–2025)",
    url: "https://opendata.bandung.go.id/dataset/jumlah-produksi-sampah-menurut-jenisnya-di-kota-bandung",
  },
  {
    id: "opendata-kota-bandung-capaian",
    agency: "DLH Kota Bandung (Open Data)",
    scope: "Capaian penanganan sampah bulanan (2017–2025)",
    url: "https://opendata.bandung.go.id/dataset/jumlah-capaian-penanganan-sampah-di-kota-bandung",
  },
  {
    id: "opendata-kota-bandung-dlh",
    agency: "DLH Kota Bandung (Open Data)",
    scope: "Seluruh dataset Dinas Lingkungan Hidup Kota Bandung",
    url: "https://opendata.bandung.go.id/pencarian?organization=dinas_lingkungan_hidup",
  },
  {
    id: "satudata-kab-bandung-timbulan",
    agency: "DLH Kab. Bandung (Satu Data)",
    scope: "Potensi timbulan sampah (2021–2025)",
    url: "https://satudata.bandungkab.go.id/dataset/DLH/potensi-timbulan-sampah",
  },
  {
    id: "satudata-kab-bandung-dikelola",
    agency: "DLH Kab. Bandung (Satu Data)",
    scope: "Volume sampah yang dikelola (2021–2024)",
    url: "https://satudata.bandungkab.go.id/dataset/DLH/sampah-yang-dikelola",
  },
  {
    id: "sipsn-klh",
    agency: "SIPSN KLH RI",
    scope: "Rekapitulasi nasional timbulan, komposisi, dan TPA/TPST aktif",
    url: "https://sampahnasional.kemenlh.go.id/",
  },
  {
    id: "github-envbandung",
    agency: "mohrosidi/envbandung (GitHub)",
    scope: "Kumpulan dataset armada, kapasitas bak sampah, dan bank sampah Bandung",
    url: "https://github.com/mohrosidi/envbandung",
  },
];

export const REGIONAL_TPA_SPECS: RegionalTpaSpec[] = [
  {
    id: "SARIMUKTI",
    name: "TPA Regional Sarimukti",
    role: "EKSISTING",
    location: "Kec. Cipatat, Kabupaten Bandung Barat",
    serviceAreas: ["Kota Bandung", "Kab. Bandung", "Kab. Bandung Barat", "Kota Cimahi"],
    areaHa: "± 25 – 43 Ha (termasuk zona perluasan)",
    capacityTonPerDay: "± 1.500 – 2.000 ton/hari (melebihi batas tampung)",
    technology: "Timbun terkendali (mulai olah sampah organik)",
    status: "Diperpanjang sampai 2027–2028",
    lat: -6.8012,
    lng: 107.3504,
  },
  {
    id: "LEGOK_NANGKA",
    name: "TPPAS Regional Legok Nangka",
    role: "PENGGANTI",
    location: "Desa Ciherang, Kec. Nagreg, Kabupaten Bandung",
    serviceAreas: [
      "Kota Bandung",
      "Kab. Bandung",
      "Kab. Bandung Barat",
      "Kota Cimahi",
      "Sumedang",
      "Garut",
    ],
    areaHa: "± 90 Ha",
    capacityTonPerDay: "1.853 – 2.131 ton/hari",
    technology: "Olah sampah jadi listrik (target 20–30 MW)",
    status: "Target mulai beroperasi penuh pada 2029",
    lat: -7.0235,
    lng: 107.8825,
  },
];

export const KAB_BANDUNG_YEARLY_STATS: KabBandungYearlyStat[] = [
  {
    year: 2021,
    potentialTonPerYear: 462939.17,
    managedTonPerYear: 288885.04,
    managedPercent: 62.4,
  },
  {
    year: 2022,
    potentialTonPerYear: 468351.94,
    managedTonPerYear: 350948.94,
    managedPercent: 74.93,
  },
  {
    year: 2023,
    potentialTonPerYear: 475058.82,
    managedTonPerYear: 385212.08,
    managedPercent: 81.09,
  },
  {
    year: 2024,
    potentialTonPerYear: 478956.72,
    managedTonPerYear: 419800.49,
    managedPercent: 87.65,
  },
  {
    year: 2025,
    potentialTonPerYear: 494940.0,
    managedTonPerYear: null,
    managedPercent: null,
    note: "Menunggu rilis tahunan volume terkelola di API Satu Data Kab. Bandung",
  },
];

export const KOTA_BANDUNG_2025_SUMMARY = {
  bpsCode: "32.73",
  year: 2025,
  totalPotentialTonPerYear: 550365.59,
  avgDailyTonPerDay: 1507.85,
  totalManagedTonPerYear: 479508.96,
  managedPercent: 87.13,
  sourceUrl: "https://opendata.bandung.go.id/dataset/jumlah-produksi-sampah-menurut-jenisnya-di-kota-bandung",
};

export const KOTA_BANDUNG_COMPOSITION: WasteCompositionItem[] = [
  { category: "Sisa Makanan", sample2018TonPerDay: 712.16, sample2019TonPerDay: 780.08, proportionPct: 44.5 },
  { category: "Plastik", sample2018TonPerDay: 298.72, sample2019TonPerDay: null, proportionPct: 16.7 },
  { category: "Kertas", sample2018TonPerDay: 209.92, sample2019TonPerDay: null, proportionPct: 13.1 },
  { category: "Limbah B3 Rumah Tangga", sample2018TonPerDay: 121.28, sample2019TonPerDay: null, proportionPct: 7.6 },
  { category: "Kain", sample2018TonPerDay: 76.0, sample2019TonPerDay: null, proportionPct: 4.8 },
  { category: "Lainnya", sample2018TonPerDay: 65.76, sample2019TonPerDay: null, proportionPct: 4.1 },
  { category: "Kayu, Ranting, Daun", sample2018TonPerDay: 63.68, sample2019TonPerDay: null, proportionPct: 4.0 },
  { category: "Karet dan Kulit", sample2018TonPerDay: 38.0, sample2019TonPerDay: null, proportionPct: 2.4 },
  { category: "Logam", sample2018TonPerDay: 14.4, sample2019TonPerDay: null, proportionPct: 0.9 },
];
