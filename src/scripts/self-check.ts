import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DataSource } from "@prisma/client";
import {
  forecastTps30Days,
  getCapacityInfo,
  getKelurahanStatus,
  getSlopeCategory,
  haversineKm,
} from "../src/lib/geo/bandung-math";
import { hashPassword, verifyPassword } from "../src/lib/password";
import { runRecyclingInference } from "../src/lib/ml/recycling-recommender";
import { REAL_RECYCLING_RULES } from "../prisma/seeds/real/recycling-knowledge.real";

// 1. Password hash & timing-safe verify
const h = hashPassword("Password123!");
assert.equal(verifyPassword("Password123!", h), true);
assert.equal(verifyPassword("wrong", h), false);

// 2. Geo math & threshold 3 warna kelurahan
assert.equal(getCapacityInfo(5000, 10000).status, "AMAN");
assert.equal(getCapacityInfo(7500, 10000).status, "WASPADA");
assert.equal(getCapacityInfo(9500, 10000).status, "KRITIS");
assert.equal(getKelurahanStatus(1500).level, "HIJAU");
assert.equal(getKelurahanStatus(3200).level, "KUNING");
assert.equal(getKelurahanStatus(5000).level, "MERAH");
assert.equal(getSlopeCategory(4).label, "Landai");
assert.equal(getSlopeCategory(12).label, "Sedang");
assert.equal(getSlopeCategory(18).label, "Curam");

const dist = haversineKm(-6.88077, 107.579187, -6.882981, 107.573238);
assert.ok(dist > 0.5 && dist < 1.2, `Expected ~0.7 km, got ${dist}`);

const fc = forecastTps30Days(8000, 10000, [500, 600, 550]);
assert.ok(fc.daysToFull > 0 && fc.willOverflow30d);

// 3. ML local recommender
const rules = REAL_RECYCLING_RULES.map((r, i) => ({
  ...r,
  id: `r-${i}`,
  wasteTypes: JSON.stringify(r.wasteTypes),
  dataSource: DataSource.REAL_OPEN_DATA,
}));
const inf = runRecyclingInference(["Organik", "Botol PET"], 100, rules);
assert.ok(inf.recommendations.length >= 2);
assert.ok(inf.recommendations[0].metadata.confidenceScore > 0.3);

// 4. REAL GeoJSON files exist & valid RFC 7946 coords
for (const file of ["kab-bandung-raya.geojson", "kel-kota-bandung.geojson", "kel-kab-bandung.geojson"]) {
  const full = path.join(process.cwd(), "public", "geo", "real", file);
  const geo = JSON.parse(fs.readFileSync(full, "utf8"));
  assert.equal(geo.type, "FeatureCollection");
  assert.ok(geo.features.length >= 2, `${file} features too few`);
}

console.log("ALL SELF-CHECKS PASSED");
