import fs from "node:fs";
import path from "node:path";
import { DataSource, PrismaClient, TpaCondition } from "@prisma/client";
import { REAL_BANDUNG_TPS } from "./seeds/real/bandung-tps.real";
import { REAL_RECYCLING_RULES } from "./seeds/real/recycling-knowledge.real";

const prisma = new PrismaClient();

interface WilayahRealItem {
  kode: string;
  name: string;
  lat: number;
  lng: number;
  kabupatenKode: string;
  kabupatenName: string;
  kecamatanKode: string;
  kecamatanName: string;
}

async function main() {
  console.log("1/3 Seeding DATA RESMI: TPS Bandung & Basis Pengetahuan Daur Ulang...");
  for (const tps of REAL_BANDUNG_TPS) {
    const tpsPayload = { ...tps, acceptedTypes: JSON.stringify(tps.acceptedTypes) };
    await prisma.tps.upsert({
      where: { code: tps.code },
      update: tpsPayload,
      create: tpsPayload,
    });
  }

  for (const rule of REAL_RECYCLING_RULES) {
    const rulePayload = { ...rule, wasteTypes: JSON.stringify(rule.wasteTypes) };
    await prisma.recyclingRule.upsert({
      where: { code: rule.code },
      update: rulePayload,
      create: rulePayload,
    });
  }

  console.log("2/3 Seeding DATA WILAYAH ASLI (cahyadsn/wilayah_boundaries — tanpa volume dummy)...");
  const wilayahFile = path.join(process.cwd(), "prisma", "seeds", "real", "wilayah-bandung.json");
  if (!fs.existsSync(wilayahFile)) {
    throw new Error("File prisma/seeds/real/wilayah-bandung.json belum ada. Jalankan `npm run geo:import` dulu.");
  }
  const wilayahList = JSON.parse(fs.readFileSync(wilayahFile, "utf8")) as WilayahRealItem[];
  await prisma.kelurahan.deleteMany();
  await prisma.kelurahan.createMany({
    data: wilayahList.map((w) => ({
      kode: w.kode,
      name: w.name,
      kecamatanKode: w.kecamatanKode,
      kecamatanName: w.kecamatanName,
      kabupatenKode: w.kabupatenKode,
      kabupatenName: w.kabupatenName,
      lat: w.lat,
      lng: w.lng,
      dailyVolumeKg: 0,
      boundarySource: DataSource.REAL_OPEN_DATA,
      volumeDataSource: DataSource.REAL_OPEN_DATA,
      sourceCitation: "cahyadsn/wilayah_boundaries (MIT, Kepmendagri 2430-2025 & BIG); volume operasional menunggu input resmi/lapangan.",
      sourceUrl: "https://github.com/cahyadsn/wilayah_boundaries",
    })),
  });

  console.log("3/3 Seeding Status Awal TPA Regional Sarimukti (tanpa akun/laporan/tiket/marketplace dummy)...");
  await prisma.tpaOperationalStatus.upsert({
    where: { id: "SARIMUKTI" },
    update: {},
    create: {
      id: "SARIMUKTI",
      tpaName: "TPA Regional Sarimukti",
      lat: -6.8012,
      lng: 107.3504,
      condition: TpaCondition.NORMAL,
      maxTrucksPerSlot: 4,
      note: "TPA Regional Sarimukti (Kec. Cipatat, KBB · ±25–43 Ha · beban ±1.500–2.000 ton/hari, diperpanjang hingga 2027–2028).",
      updatedByName: "Sistem Resmi",
    },
  });

  console.log("Selesai! Hanya data resmi yang di-seed (0 akun demo, 0 laporan dummy, 0 tiket dummy, 0 marketplace dummy).");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
