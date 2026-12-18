#!/usr/bin/env node
/**
 * Mengunduh batas wilayah ASLI Kota Bandung (32.73) & Kabupaten Bandung (32.04)
 * dari cahyadsn/wilayah_boundaries (MIT, Kepmendagri 300.2.2-2430 Tahun 2025 + BIG)
 * dan mengonversi urutan koordinat [lat, lng] -> RFC 7946 GeoJSON [lng, lat].
 *
 * Output:
 *   public/geo/real/kab-bandung-raya.geojson   (Level 2: 32.73 & 32.04)
 *   public/geo/real/kel-kota-bandung.geojson   (Level 4: seluruh kelurahan Kota Bandung)
 *   public/geo/real/kel-kab-bandung.geojson    (Level 4: seluruh kelurahan/desa Kab. Bandung)
 *   prisma/seeds/real/wilayah-bandung.json     (Metadata kode, nama, kecamatan, centroid untuk DB)
 */

import fs from "node:fs/promises";
import path from "node:path";

const RAW_BASE = "https://raw.githubusercontent.com/cahyadsn/wilayah_boundaries/main";
const SOURCES = {
  kab: `${RAW_BASE}/db/kab/wilayah_boundaries_kab_32.sql`,
  kec: `${RAW_BASE}/db/kec/wilayah_boundaries_kec_32.sql`,
  kelKota: `${RAW_BASE}/db/kel/32/wilayah_boundaries_kel_32.73.sql`,
  kelKab: `${RAW_BASE}/db/kel/32/wilayah_boundaries_kel_32.04.sql`,
};

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Gagal unduh ${url}: HTTP ${res.status}`);
  return res.text();
}

/**
 * Parse tuple SQL: ('kode','nama',lat,lng,'[[[...]]]',status?)
 * Mendukung nama dengan escaped quote \' dan koordinat JSON.
 */
function parseSqlRows(sql) {
  const rows = [];
  const regex = /\('([^']+)','((?:[^'\\]|\\.)*)',(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?),'(\[[^\n']*?\])'(?:,\d+)?\)/g;
  let match;
  while ((match = regex.exec(sql)) !== null) {
    const [, kode, rawNama, latStr, lngStr, pathStr] = match;
    rows.push({
      kode,
      nama: rawNama.replace(/\\'/g, "'"),
      lat: Number(latStr),
      lng: Number(lngStr),
      rawPath: pathStr,
    });
  }
  return rows;
}

/** Swap [lat, lng] -> [lng, lat] dan pastikan ring tertutup sesuai RFC 7946. */
function closeRing(ring) {
  if (!Array.isArray(ring) || ring.length < 3) return null;
  const swapped = ring
    .filter((pt) => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
    .map(([lat, lng]) => [Number(lng.toFixed(5)), Number(lat.toFixed(5))]);
  if (swapped.length < 3) return null;
  const first = swapped[0];
  const last = swapped[swapped.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) swapped.push([...first]);
  return swapped;
}

/** Konversi array koordinat Leaflet dari cahyadsn menjadi GeoJSON Geometry valid. */
function toGeoJsonGeometry(rawPath) {
  let parsed;
  try {
    parsed = JSON.parse(rawPath);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length === 0) return null;

  // Cek kedalaman: [[[lat,lng],...]] => Polygon (atau array of rings); [[[[lat,lng],...]]] => MultiPolygon
  const first = parsed[0];
  if (Array.isArray(first) && Array.isArray(first[0]) && typeof first[0][0] === "number") {
    const rings = parsed.map(closeRing).filter(Boolean);
    if (!rings.length) return null;
    if (rings.length === 1) return { type: "Polygon", coordinates: rings };
    // cahyadsn menyimpan beberapa pulau/area sebagai array ring sejajar -> bungkus sebagai MultiPolygon
    return { type: "MultiPolygon", coordinates: rings.map((r) => [r]) };
  }
  if (Array.isArray(first) && Array.isArray(first[0]) && Array.isArray(first[0][0])) {
    const polys = parsed
      .map((poly) => poly.map(closeRing).filter(Boolean))
      .filter((p) => p.length > 0);
    if (!polys.length) return null;
    return { type: "MultiPolygon", coordinates: polys };
  }
  return null;
}

function toFeatureCollection(rows, extraPropsFn) {
  const features = [];
  for (const row of rows) {
    const geometry = toGeoJsonGeometry(row.rawPath);
    if (!geometry) continue;
    features.push({
      type: "Feature",
      id: row.kode,
      properties: {
        kode: row.kode,
        nama: row.nama,
        lat: row.lat,
        lng: row.lng,
        source: "cahyadsn/wilayah_boundaries (MIT, Kepmendagri 2430-2025 & BIG)",
        ...(extraPropsFn ? extraPropsFn(row) : {}),
      },
      geometry,
    });
  }
  return { type: "FeatureCollection", features };
}

async function main() {
  console.log("Mengunduh data batas wilayah asli Kota & Kabupaten Bandung...");
  const [kabSql, kecSql, kelKotaSql, kelKabSql] = await Promise.all([
    fetchText(SOURCES.kab),
    fetchText(SOURCES.kec),
    fetchText(SOURCES.kelKota),
    fetchText(SOURCES.kelKab),
  ]);

  const kabRows = parseSqlRows(kabSql).filter((r) => r.kode === "32.73" || r.kode === "32.04");
  const kecMap = new Map(
    parseSqlRows(kecSql)
      .filter((r) => r.kode.startsWith("32.73.") || r.kode.startsWith("32.04."))
      .map((r) => [r.kode, r.nama])
  );
  const kelKotaRows = parseSqlRows(kelKotaSql);
  const kelKabRows = parseSqlRows(kelKabSql);

  if (kabRows.length !== 2 || kelKotaRows.length < 100 || kelKabRows.length < 200) {
    throw new Error(
      `Jumlah baris tidak wajar: kab=${kabRows.length}, kelKota=${kelKotaRows.length}, kelKab=${kelKabRows.length}`
    );
  }

  const enrichKel = (row) => {
    const parts = row.kode.split(".");
    const kabKode = `${parts[0]}.${parts[1]}`;
    const kecKode = `${parts[0]}.${parts[1]}.${parts[2]}`;
    return {
      kabupatenKode: kabKode,
      kabupatenName: kabKode === "32.73" ? "Kota Bandung" : "Kabupaten Bandung",
      kecamatanKode: kecKode,
      kecamatanName: kecMap.get(kecKode) || kecKode,
    };
  };

  const kabGeo = toFeatureCollection(kabRows);
  const kelKotaGeo = toFeatureCollection(kelKotaRows, enrichKel);
  const kelKabGeo = toFeatureCollection(kelKabRows, enrichKel);

  const geoDir = path.join(process.cwd(), "public", "geo", "real");
  const qgisDir = path.join(process.cwd(), "public", "geo", "qgis");
  const seedDir = path.join(process.cwd(), "prisma", "seeds", "real");
  await fs.mkdir(geoDir, { recursive: true });
  await fs.mkdir(qgisDir, { recursive: true });
  await fs.mkdir(seedDir, { recursive: true });

  await Promise.all([
    fs.writeFile(path.join(geoDir, "kab-bandung-raya.geojson"), JSON.stringify(kabGeo)),
    fs.writeFile(path.join(geoDir, "kel-kota-bandung.geojson"), JSON.stringify(kelKotaGeo)),
    fs.writeFile(path.join(geoDir, "kel-kab-bandung.geojson"), JSON.stringify(kelKabGeo)),
    fs.writeFile(
      path.join(qgisDir, "README.md"),
      "# Drop-in Layer QGIS DEMNAS BIG\n\nTaruh file ekspor `.geojson` kemiringan lereng / kontur hasil olahan QGIS DEMNAS BIG dengan nama `demnas-slope-bandung.geojson` di folder ini agar otomatis dimuat di `/peta`.\n"
    ),
    fs.writeFile(
      path.join(seedDir, "wilayah-bandung.json"),
      JSON.stringify(
        [...kelKotaRows, ...kelKabRows].map((r) => ({
          kode: r.kode,
          name: r.nama,
          lat: r.lat,
          lng: r.lng,
          ...enrichKel(r),
        })),
        null,
        2
      )
    ),
  ]);

  // Self-check sederhana (Ponytail)
  const sampleCoord = kelKotaGeo.features[0]?.geometry?.coordinates?.[0]?.[0];
  const pt = Array.isArray(sampleCoord?.[0]) ? sampleCoord[0] : sampleCoord;
  if (!pt || pt[0] < 106 || pt[0] > 109 || pt[1] > -5 || pt[1] < -8) {
    throw new Error(`Validasi koordinat Bandung gagal: ${JSON.stringify(pt)}`);
  }

  console.log(
    `OK: Kab/Kota=${kabGeo.features.length}, Kel Kota Bandung=${kelKotaGeo.features.length}, Kel/Desa Kab Bandung=${kelKabGeo.features.length}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
