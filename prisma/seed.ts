import fs from "node:fs";
import path from "node:path";
import { DataSource, PrismaClient, TpaCondition } from "@prisma/client";
import { hashPassword } from "../src/lib/password";
import { REAL_BANDUNG_TPS } from "./seeds/real/bandung-tps.real";
import { REAL_RECYCLING_RULES } from "./seeds/real/recycling-knowledge.real";
import {
  DEMO_USERS,
  DUMMY_ILLEGAL_DUMPS,
  DUMMY_MARKETPLACE_PRODUCTS,
  DUMMY_TRUCK_TICKETS,
  simulatedKelurahanVolumeKg,
} from "./seeds/dummy/operational.dummy";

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
  console.log("1/4 Seeding DATA RESMI: TPS Bandung & Basis Pengetahuan Daur Ulang...");
  const tpsByCode = new Map<string, string>();
  for (const tps of REAL_BANDUNG_TPS) {
    const tpsPayload = { ...tps, acceptedTypes: JSON.stringify(tps.acceptedTypes) };
    const saved = await prisma.tps.upsert({
      where: { code: tps.code },
      update: tpsPayload,
      create: tpsPayload,
    });
    tpsByCode.set(saved.code, saved.id);
  }

  for (const rule of REAL_RECYCLING_RULES) {
    const rulePayload = { ...rule, wasteTypes: JSON.stringify(rule.wasteTypes) };
    await prisma.recyclingRule.upsert({
      where: { code: rule.code },
      update: rulePayload,
      create: rulePayload,
    });
  }

  console.log("2/4 Seeding DATA WILAYAH ASLI (cahyadsn/wilayah_boundaries) + volume simulasi...");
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
      dailyVolumeKg: simulatedKelurahanVolumeKg(w.kode),
      boundarySource: DataSource.REAL_OPEN_DATA,
      volumeDataSource: DataSource.SIMULATED_DUMMY,
      sourceCitation: "cahyadsn/wilayah_boundaries (MIT, Kepmendagri 2430-2025 & BIG); volume harian = SIMULATED_DUMMY",
      sourceUrl: "https://github.com/cahyadsn/wilayah_boundaries",
    })),
  });

  console.log("3/4 Seeding Akun Demo 4 Role & Status TPA Sarimukti...");
  const userByEmail = new Map<string, string>();
  for (const u of DEMO_USERS) {
    const saved = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        name: u.name,
        role: u.role,
        assignedTpsId: u.tpsCode ? tpsByCode.get(u.tpsCode) ?? null : null,
      },
      create: {
        email: u.email,
        name: u.name,
        passwordHash: await hashPassword(u.password),
        role: u.role,
        assignedTpsId: u.tpsCode ? tpsByCode.get(u.tpsCode) ?? null : null,
      },
    });
    userByEmail.set(saved.email, saved.id);
  }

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
      note: "Operasional normal — 4 truk per slot 30 menit.",
      updatedByName: "Sistem Awal",
    },
  });

  console.log("4/4 Seeding DATA SIMULASI: Setoran 14 hari, Laporan Liar, Tiket Truk, Marketplace...");
  const adminId =
    userByEmail.get("tps.orari-309@geosirkul.web.id") ??
    userByEmail.values().next().value!;
  const wargaId = userByEmail.get("warga@bandungbersih.id") ?? adminId;

  const existingDeposits = await prisma.wasteDeposit.count();
  if (existingDeposits === 0) {
    const depositRows = [];
    const wasteTypes = ["Organik", "Plastik", "Kertas", "Logam", "Residu"];
    const now = new Date();
    for (const tps of REAL_BANDUNG_TPS) {
      const tpsId = tpsByCode.get(tps.code)!;
      for (let d = 13; d >= 0; d--) {
        const dt = new Date(now);
        dt.setDate(now.getDate() - d);
        const dailyBase = Math.round((tps.maxCapacityKg * 0.045) + ((d * 137 + tps.code.charCodeAt(2) * 29) % 320));
        depositRows.push({
          tpsId,
          date: dt,
          volumeKg: dailyBase,
          wasteType: wasteTypes[(d + tps.code.charCodeAt(3)) % wasteTypes.length],
          notes: "Setoran simulasi harian untuk perhitungan tren & forecast 30 hari.",
          createdById: adminId,
          dataSource: DataSource.SIMULATED_DUMMY,
        });
      }
    }
    await prisma.wasteDeposit.createMany({ data: depositRows });
  }

  const existingDumps = await prisma.illegalDumpReport.count();
  if (existingDumps === 0) {
    await prisma.illegalDumpReport.createMany({
      data: DUMMY_ILLEGAL_DUMPS.map((r) => ({ ...r, reporterId: wargaId })),
    });
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  for (const t of DUMMY_TRUCK_TICKETS) {
    const tpsId = tpsByCode.get(t.tpsCode);
    if (!tpsId) continue;
    await prisma.truckTicket.upsert({
      where: { ticketCode: t.ticketCode },
      update: {},
      create: {
        ticketCode: t.ticketCode,
        tpsId,
        plateNumber: t.plateNumber,
        driverName: t.driverName,
        slotDate: todayStr,
        slotWindow: t.slotWindow,
        status: t.status,
        estimatedKg: t.estimatedKg,
        currentLat: t.currentLat,
        currentLng: t.currentLng,
        createdById: adminId,
        dataSource: t.dataSource,
      },
    });
  }

  for (const p of DUMMY_MARKETPLACE_PRODUCTS) {
    await prisma.marketplaceProduct.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        sellerId: adminId,
        tpsId: tpsByCode.get(p.tpsCode) ?? null,
        title: p.title,
        category: p.category,
        priceIdr: p.priceIdr,
        stock: p.stock,
        unit: p.unit,
        description: p.description,
        dataSource: p.dataSource,
      },
    });
  }

  console.log(
    `Seeding selesai: ${REAL_BANDUNG_TPS.length} TPS resmi, ${wilayahList.length} Kelurahan/Desa resmi, ${REAL_RECYCLING_RULES.length} aturan daur ulang, + data simulasi operasional.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
