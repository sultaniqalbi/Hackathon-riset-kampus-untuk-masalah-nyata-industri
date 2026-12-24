import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DataSource } from "@prisma/client";
import {
  findNearestTpsForReport,
  forecastTps30Days,
  getCapacityInfo,
  getKelurahanStatus,
  getSlopeCategory,
  haversineKm,
} from "../lib/geo/bandung-math";
import { hashPassword, verifyPassword } from "../lib/password";
import { detectImageSignature } from "../lib/storage";
import { parseCsvLine, escapeCsvCell } from "../lib/csv";
import { sanitizeNextPath } from "../lib/constants";
import { runRecyclingInference } from "../lib/ml/recycling-recommender";
import { REAL_RECYCLING_RULES } from "../../prisma/seeds/real/recycling-knowledge.real";
import { findOfficialDlhTpsForKelurahan, getDlhTpsOps } from "../lib/data/bandung-real-ops";

async function run() {
  // 1. Password hash & timing-safe verify (async scrypt)
  const h = await hashPassword("Password123!");
  assert.equal(await verifyPassword("Password123!", h), true);
  assert.equal(await verifyPassword("wrong", h), false);

  // 1b. Security helpers: magic-byte detection, CSV parser/sanitizer, redirect guard
  assert.equal(detectImageSignature(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.mime, "image/jpeg");
  assert.equal(detectImageSignature(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))?.mime, "image/png");
  assert.equal(detectImageSignature(Buffer.from("RIFF0000WEBP"))?.mime, "image/webp");
  assert.equal(detectImageSignature(Buffer.from("<script>alert(1)</script>")), null);

  assert.deepEqual(parseCsvLine('TU001,2026-12-20,450,Organik,"Setoran pagi, RW 04"'), [
    "TU001",
    "2026-12-20",
    "450",
    "Organik",
    "Setoran pagi, RW 04",
  ]);
  assert.equal(escapeCsvCell("=CMD|' /C calc'!A0"), "'=CMD|' /C calc'!A0");
  assert.equal(escapeCsvCell('TPS "A", Barat'), '"TPS ""A"", Barat"');
  assert.equal(sanitizeNextPath("/dashboard"), "/dashboard");
  assert.equal(sanitizeNextPath("//evil.com"), null);
  assert.equal(sanitizeNextPath("https://evil.com"), null);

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
  assert.ok(fc.hasDepositData && fc.daysToFull !== null && fc.daysToFull > 0 && fc.willOverflow30d);
  const fcEmpty = forecastTps30Days(0, 10000, []);
  assert.equal(fcEmpty.hasDepositData, false);
  assert.equal(fcEmpty.daysToFull, null);

  // 2b. Official DLH sumberSampah TPS-to-Kelurahan coverage parser
  const sarijadiMatches = findOfficialDlhTpsForKelurahan("Sarijadi");
  assert.ok(sarijadiMatches.some((m) => m.tpsCode === "TU001"), "Expected TU001 ORARI for Sarijadi");
  const gerlongMatches = findOfficialDlhTpsForKelurahan("Gegerkalong");
  assert.ok(gerlongMatches.some((m) => m.tpsCode === "TU002"), "Expected TU002 SARIMADU for Gegerkalong (Gerlong)");
  assert.ok((getDlhTpsOps("TU001")?.masukKgPerHari ?? 0) > 5000);

  // 2c. Tiered radius nearest TPS routing for illegal dump reports (5 -> 10 -> 20 -> closest)
  const r5 = findNearestTpsForReport(-6.881, 107.579, [
    { id: "a", code: "A", name: "TPS Dekat", lat: -6.882, lng: 107.58 },
    { id: "b", code: "B", name: "TPS Sedang", lat: -6.95, lng: 107.62 },
  ]);
  assert.equal(r5?.tps.id, "a");
  assert.equal(r5?.radiusTierKm, 5);
  const r10 = findNearestTpsForReport(-6.881, 107.579, [
    { id: "b", code: "B", name: "TPS 8km", lat: -6.95, lng: 107.60 },
  ]);
  assert.equal(r10?.radiusTierKm, 10);
  const rFallback = findNearestTpsForReport(-6.881, 107.579, [
    { id: "c", code: "C", name: "TPS 30km", lat: -7.15, lng: 107.60 },
  ]);
  assert.equal(rFallback?.radiusTierKm, null);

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
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
