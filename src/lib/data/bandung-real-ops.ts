import envBandungReal from "@/lib/data/envbandung-real.json";
import galuraTonaseSnapshot from "@/lib/data/galura-tonase-sarimukti.json";

export interface DlhTpsOperationalRecord {
  idTps: string;
  wilayah: string;
  kecamatan: string;
  namaTps: string;
  lokasi: string | null;
  sampahMasukM3PerHari: number;
  sampahDiangkutM3PerHari: number;
  masukKgPerHari: number;
  diangkutKgPerHari: number;
  ritasi: string | null;
  peruntukkan: string | null;
  jadwalPengangkutan: string | null;
  sumberSampah: string | null;
}

// SNI 19-3964-1994 loose urban mixed waste density at TPS (~250 kg/m³)
const KG_PER_M3 = 250;

const KELURAHAN_ALIASES: Record<string, string[]> = {
  GEGERKALONG: ["gegerkalong", "geger kalong", "gerlong"],
  "NEGLASARI": ["neglasari", "negla sari"],
  "BABAKAN CIAMIS": ["babakan ciamis", "bbk ciamis", "bbk. ciamis"],
  "BABAKAN CIPARAY": ["babakan ciparay", "bbk ciparay", "bbk. ciparay"],
  "BABAKAN SURABAYA": ["babakan surabaya", "bbk surabaya", "bbk. surabaya"],
  "BABAKAN SARI": ["babakan sari", "babakansari", "bbk sari"],
  "BABAKAN TAROGONG": ["babakan tarogong", "bbk tarogong"],
  "BABAKAN PENGHULU": ["babakan penghulu", "bbk penghulu"],
  "BABAKAN ASIH": ["babakan asih", "bbk asih"],
  "CIHAURGEULIS": ["cihaurgeulis", "cihaur geulis"],
  "LEBAK SILIWANGI": ["lebak siliwangi", "lebaksiliwangi"],
  "LEBAKGEDE": ["lebakgede", "lebak gede"],
  "SADANG SERANG": ["sadang serang", "sadangserang"],
  "PASIRLAYUNG": ["pasirlayung", "pasir layung"],
  "PASIRKALIKI": ["pasirkaliki", "pasir kaliki"],
  "PASIRBIRU": ["pasirbiru", "pasir biru"],
  "KARANGPAMULANG": ["karangpamulang", "karang pamulang"],
};

const dlhByCode = new Map<string, DlhTpsOperationalRecord>();

for (const raw of envBandungReal.tps) {
  const masukM3 = Number(raw.sampahMasukM3PerHari) || 0;
  const angkutM3 = Number(raw.sampahDiangkutM3PerHari) || 0;
  dlhByCode.set(raw.idTps.toUpperCase(), {
    idTps: raw.idTps.toUpperCase(),
    wilayah: raw.wilayah,
    kecamatan: raw.kecamatan,
    namaTps: raw.namaTps,
    lokasi: raw.lokasi ?? null,
    sampahMasukM3PerHari: masukM3,
    sampahDiangkutM3PerHari: angkutM3,
    masukKgPerHari: Math.round(masukM3 * KG_PER_M3),
    diangkutKgPerHari: Math.round(angkutM3 * KG_PER_M3),
    ritasi: raw.ritasi ?? null,
    peruntukkan: raw.peruntukkan ?? null,
    jadwalPengangkutan: raw.jadwalPengangkutan ?? null,
    sumberSampah: raw.sumberSampah ?? null,
  });
}

export function getDlhTpsOps(tpsCode: string): DlhTpsOperationalRecord | null {
  return dlhByCode.get(tpsCode.toUpperCase()) ?? null;
}

function normalizeText(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

export interface OfficialKelurahanMatch {
  tpsCode: string;
  rwCount: number;
  matchedSegment: string;
  sumberSampah: string;
}

/**
 * Mencocokkan nama kelurahan Kota Bandung terhadap kolom resmi DLH `sumberSampah`
 * dari Open Data Kota Bandung (`envbandung-real.json`).
 */
export function findOfficialDlhTpsForKelurahan(kelurahanName: string): OfficialKelurahanMatch[] {
  const upper = kelurahanName.trim().toUpperCase();
  const baseNorm = normalizeText(kelurahanName);
  if (!baseNorm || baseNorm.length < 3) return [];

  const tokens = KELURAHAN_ALIASES[upper] ?? [baseNorm, baseNorm.replace(/\s+/g, "")];
  const matches: OfficialKelurahanMatch[] = [];

  for (const rec of dlhByCode.values()) {
    if (!rec.sumberSampah) continue;
    const segments = rec.sumberSampah.split(/\s*-\s*/);
    for (const seg of segments) {
      const segNorm = ` ${normalizeText(seg)} `;
      const hit = tokens.some((tok) => {
        const t = normalizeText(tok);
        return t.length >= 3 && segNorm.includes(` ${t} `);
      });
      if (hit) {
        const rwMatch = seg.match(/(\d+)\s*rw/i) || seg.match(/rw\s*(\d+)/i);
        const rwCount = rwMatch ? Number(rwMatch[1]) || 1 : 1;
        matches.push({
          tpsCode: rec.idTps,
          rwCount,
          matchedSegment: seg.trim(),
          sumberSampah: rec.sumberSampah,
        });
        break;
      }
    }
  }

  return matches.sort((a, b) => b.rwCount - a.rwCount);
}

export interface GaluraSeasonalStats {
  factorByKabKode: Record<string, number>;
  latestMonthTonsByKabKode: Record<string, number>;
  latestPeriodLabel: string;
  liveFromApi: boolean;
}

const GALURA_TONASE_URL =
  "https://galura.jabarprov.go.id/api/bigdata/jumlah-tonase-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat?per_page=144";

interface GaluraTonaseRow {
  kode_kabupaten_kota?: string | number;
  kode_bulan?: string | number;
  nama_bulan?: string;
  jumlah_ritasi_sampah?: string | number; // Galura DB column name with satuan="TON"
  tahun?: string | number;
}

function computeStatsFromRows(rows: GaluraTonaseRow[], liveFromApi: boolean): GaluraSeasonalStats {
  const currentMonth = new Date().getMonth() + 1;
  const kabMap: Record<string, string> = { "3273": "32.73", "3204": "32.04" };
  const allByKab: Record<string, number[]> = { "32.73": [], "32.04": [] };
  const monthByKab: Record<string, number[]> = { "32.73": [], "32.04": [] };
  const latestByKab: Record<string, { ym: number; tons: number; label: string }> = {};

  for (const r of rows) {
    const kab = kabMap[String(r.kode_kabupaten_kota ?? "").replace(/\D/g, "")];
    const tons = Number(r.jumlah_ritasi_sampah);
    const yr = Number(r.tahun) || 0;
    const mo = Number(r.kode_bulan) || 0;
    if (!kab || !Number.isFinite(tons) || tons <= 0) continue;
    allByKab[kab].push(tons);
    if (mo === currentMonth) monthByKab[kab].push(tons);
    const ym = yr * 100 + mo;
    if (!latestByKab[kab] || ym > latestByKab[kab].ym) {
      latestByKab[kab] = {
        ym,
        tons: Math.round(tons),
        label: `${r.nama_bulan || mo} ${yr}`,
      };
    }
  }

  const factorByKabKode: Record<string, number> = {};
  const latestMonthTonsByKabKode: Record<string, number> = {};
  for (const kab of ["32.73", "32.04"]) {
    const all = allByKab[kab];
    const mo = monthByKab[kab];
    const meanAll = all.length ? all.reduce((a, b) => a + b, 0) / all.length : 1;
    const meanMo = mo.length ? mo.reduce((a, b) => a + b, 0) / mo.length : meanAll;
    const rawFactor = meanAll > 0 ? meanMo / meanAll : 1;
    factorByKabKode[kab] = Number(Math.min(1.25, Math.max(0.85, rawFactor)).toFixed(3));
    latestMonthTonsByKabKode[kab] = latestByKab[kab]?.tons ?? 0;
  }

  return {
    factorByKabKode,
    latestMonthTonsByKabKode,
    latestPeriodLabel: latestByKab["32.73"]?.label || "Galura Jabar (2023–2025)",
    liveFromApi,
  };
}

const SNAPSHOT_STATS = computeStatsFromRows(
  (galuraTonaseSnapshot.data as GaluraTonaseRow[]) || [],
  false
);

let cachedGalura: { expiresAt: number; stats: GaluraSeasonalStats } | null = null;

/**
 * Mengambil faktor musiman bulanan & tonase nyata TPA Sarimukti dari Public REST API
 * Galura Data Jabar (tanpa auth, cache 6 jam, fallback ke snapshot resmi 144 baris 2023–2025).
 */
export async function getGaluraSeasonalStats(): Promise<GaluraSeasonalStats> {
  const now = Date.now();
  if (cachedGalura && cachedGalura.expiresAt > now) {
    return cachedGalura.stats;
  }

  try {
    const res = await fetch(GALURA_TONASE_URL, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = (await res.json()) as { data?: GaluraTonaseRow[] };
    const rows = Array.isArray(payload.data) ? payload.data : [];
    if (rows.length === 0) throw new Error("Empty Galura payload");

    const stats = computeStatsFromRows(rows, true);
    cachedGalura = { expiresAt: now + 6 * 3600_000, stats };
    return stats;
  } catch {
    cachedGalura = { expiresAt: now + 15 * 60_000, stats: SNAPSHOT_STATS };
    return SNAPSHOT_STATS;
  }
}
