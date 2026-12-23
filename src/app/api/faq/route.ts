import { NextResponse } from "next/server";
import { ReportStatus, TicketStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";
import { assertSafeText, checkRateLimit, getClientIp } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const SYNONYMS: Record<string, string[]> = {
  lapor: ["laporkan", "pelaporan", "pengaduan", "keluhan", "liar", "sungai", "foto", "kuota"],
  peta: ["map", "lokasi", "wilayah", "kelurahan", "desa", "merah", "kuning", "hijau", "tps", "persen", "kapasitas", "penuh", "kritis", "aman"],
  truk: ["tpa", "sarimukti", "antrean", "slot", "rute", "landai", "google maps", "kendala", "bongkar"],
  ai: ["daur", "ulang", "rekomendasi", "olahan", "kamera", "gambar", "plastik", "organik"],
  sandi: ["password", "pw", "lupa", "otp", "email", "login", "masuk", "daftar", "akun", "beku", "logout"],
  geosirkul: ["fungsi", "manfaat", "tujuan", "pengertian", "tentang", "platform"],
  role: ["hak", "akses", "peran", "perbedaan", "warga", "admin", "pemerintah", "dlh", "klhk"],
  ekspor: ["pdf", "csv", "unduh", "download", "laporan", "rekap", "peringkat"],
};

const OUT_OF_CONTEXT_REPLY =
  "Mohon maaf, pertanyaan tersebut di luar cakupan layanan GeoSirkul. Kami hanya melayani informasi seputar peta & kapasitas TPS Bandung Raya, pelaporan titik sampah, jadwal truk TPA Sarimukti, AI daur ulang, serta bantuan akun.";

const STOPWORDS = new Set(["apa", "itu", "yang", "dan", "di", "ke", "dari", "untuk", "atau", "cara", "bagaimana", "apakah", "ya", "nih", "sih", "dong", "kah"]);

function extractBaseTokens(raw: string): string[] {
  return raw
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOPWORDS.has(w));
}

function expandTokens(base: string[]): string[] {
  const expanded = new Set<string>();
  for (const w of base) {
    for (const [root, list] of Object.entries(SYNONYMS)) {
      if (w === root || list.includes(w)) {
        expanded.add(root);
        list.forEach((syn) => expanded.add(syn));
      }
    }
  }
  return [...expanded];
}

function getActionForItem(category: string, question: string): { href: string; label: string } {
  const q = question.toLowerCase();
  if (q.includes("truk") || q.includes("sarimukti") || category === "Truk & TPA") {
    return { href: "/peta?tab=truk", label: "Buka Tracking Truk TPA" };
  }
  if (category === "Pelaporan" || q.includes("lapor")) {
    return { href: "/pelaporan", label: "Buka Formulir Pelaporan" };
  }
  if (category === "AI Daur Ulang" || q.includes("daur ulang")) {
    return { href: "/rekomendasi-ai", label: "Coba AI Daur Ulang" };
  }
  if (category === "Peta & Wilayah" || q.includes("peta") || q.includes("tps")) {
    return { href: "/peta", label: "Buka Peta Geospasial" };
  }
  return { href: "/faq", label: "Lihat Semua FAQ" };
}

const MATERIAL_KEYWORDS = [
  "plastik",
  "pet",
  "hdpe",
  "organik",
  "kardus",
  "kertas",
  "logam",
  "kaleng",
  "kaca",
  "elektronik",
  "b3",
  "residu",
  "sterofoam",
  "styrofoam",
  "kain",
  "tekstil",
  "minyak",
  "jelantah",
];

async function tryMaterialDbAnswer(lowerQ: string): Promise<{
  answer: string;
  action: { href: string; label: string };
} | null> {
  const matchedKeyword = MATERIAL_KEYWORDS.find((kw) => lowerQ.includes(kw));
  if (!matchedKeyword) return null;

  const asksSafetyOrBurn = /(bakar|dibakar|aman|bahaya|racun|asap|boleh)/.test(lowerQ);

  try {
    const rule = await prisma.recyclingRule.findFirst({
      where: { wasteTypes: { contains: matchedKeyword, mode: "insensitive" } },
      select: {
        wasteTypes: true,
        recommendedProduct: true,
        processSummary: true,
        estimatedValuePerKg: true,
      },
    });

    if (asksSafetyOrBurn) {
      const valueInfo = rule
        ? ` Berdasarkan data GeoSirkul (${rule.wasteTypes}), lebih aman diolah menjadi ${rule.recommendedProduct} (estimasi nilai Rp${rule.estimatedValuePerKg.toLocaleString("id-ID")}/kg).`
        : " Sebaiknya dipilah dan disetorkan ke TPS 3R atau Bank Sampah terdekat.";
      return {
        answer: `Tidak aman. Sampah ${matchedKeyword} tidak boleh dibakar karena menghasilkan asap beracun dan polusi udara.${valueInfo}`,
        action: { href: "/rekomendasi-ai", label: "Cek AI Daur Ulang" },
      };
    }

    if (rule) {
      return {
        answer: `Data daur ulang untuk kata kunci "${matchedKeyword}" (${rule.wasteTypes}): dapat diolah menjadi ${rule.recommendedProduct}. Estimasi nilai ekonomi ±Rp${rule.estimatedValuePerKg.toLocaleString("id-ID")}/kg.`,
        action: { href: "/rekomendasi-ai", label: "Buka AI Daur Ulang" },
      };
    }
  } catch {
    return null;
  }

  return null;
}

async function tryLiveDbAnswer(lowerQ: string): Promise<{
  answer: string;
  action: { href: string; label: string };
} | null> {
  const asksCountOrLive = /(berapa|jumlah|total|kondisi|status|sekarang|terkini|penuh|kritis|aman|daftar)/.test(lowerQ);
  if (!asksCountOrLive) return null;

  try {
    if (/(tps|kapasitas|penuh|kritis|aman|waspada)/.test(lowerQ) && !lowerQ.includes("cara")) {
      const tpsList = await prisma.tps.findMany({
        select: { name: true, currentVolumeKg: true, maxCapacityKg: true },
      });
      let aman = 0;
      let waspada = 0;
      let kritis = 0;
      const kritisNames: string[] = [];
      for (const t of tpsList) {
        const pct = (t.currentVolumeKg / Math.max(t.maxCapacityKg, 1)) * 100;
        if (pct >= 90) {
          kritis++;
          kritisNames.push(`${t.name} (${Math.round(pct)}%)`);
        } else if (pct >= 70) {
          waspada++;
        } else {
          aman++;
        }
      }
      const extra = kritisNames.length > 0 ? ` TPS kritis: ${kritisNames.slice(0, 3).join(", ")}.` : "";
      return {
        answer: `Berdasarkan data sistem saat ini, terdapat ${tpsList.length} TPS utama terpantau: ${aman} Aman (<70%), ${waspada} Waspada (70–89%), dan ${kritis} Kritis (≥90%).${extra}`,
        action: { href: "/peta", label: "Lihat Peta TPS" },
      };
    }

    if (/(tpa|sarimukti|truk|kendala)/.test(lowerQ) && !lowerQ.includes("cara")) {
      const [tpa, activeTrucks] = await Promise.all([
        prisma.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
        prisma.truckTicket.count({
          where: { status: { in: [TicketStatus.BOOKED, TicketStatus.ON_THE_WAY, TicketStatus.AT_TPA] } },
        }),
      ]);
      const condLabel =
        tpa?.condition === "JALUR_BECEK_HUJAN"
          ? "Jalur Becek / Hujan"
          : tpa?.condition === "ALAT_BERAT_TERBATAS"
            ? "Alat Berat Terbatas"
            : "Normal";
      return {
        answer: `Kondisi operasional TPA Regional Sarimukti saat ini: ${condLabel} (kuota ${tpa?.maxTrucksPerSlot ?? 4} truk per slot 30 menit). Saat ini ada ${activeTrucks} tiket truk aktif menuju TPA.`,
        action: { href: "/peta?tab=truk", label: "Buka Tracking Truk TPA" },
      };
    }

    if (/(kelurahan|desa|wilayah)/.test(lowerQ) && !lowerQ.includes("warna")) {
      const [kota, kab] = await Promise.all([
        prisma.kelurahan.count({ where: { kabupatenKode: "32.73" } }),
        prisma.kelurahan.count({ where: { kabupatenKode: "32.04" } }),
      ]);
      return {
        answer: `GeoSirkul memetakan ${kota + kab} wilayah administratif resmi: ${kota} kelurahan di Kota Bandung dan ${kab} desa/kelurahan di Kabupaten Bandung.`,
        action: { href: "/peta", label: "Buka Peta Wilayah" },
      };
    }

    if (/(laporan|sampah liar|pengaduan)/.test(lowerQ) && !lowerQ.includes("cara")) {
      const [baru, diproses, selesai] = await Promise.all([
        prisma.illegalDumpReport.count({ where: { status: ReportStatus.BARU } }),
        prisma.illegalDumpReport.count({ where: { status: ReportStatus.DIPROSES } }),
        prisma.illegalDumpReport.count({ where: { status: ReportStatus.SELESAI } }),
      ]);
      return {
        answer: `Rekap laporan warga di database saat ini: ${baru} laporan menunggu tindak lanjut, ${diproses} sedang diproses petugas, dan ${selesai} selesai ditangani.`,
        action: { href: "/pelaporan", label: "Buka Halaman Pelaporan" },
      };
    }
  } catch {
    return null;
  }

  return null;
}

export async function GET(req: Request) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`faq:${ip}`, 35, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        source: "rate_limit",
        outOfContext: true,
        rejectionMessage: `Terlalu banyak pertanyaan beruntun. Mohon tunggu ${rl.retryAfterSec} detik sebelum bertanya lagi.`,
        items: [],
      },
      { status: 429 }
    );
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().slice(0, 160);
  const category = (searchParams.get("category") || "").trim();

  if (q && assertSafeText(q, "pertanyaan")) {
    return NextResponse.json(
      {
        source: "security_guard",
        outOfContext: true,
        rejectionMessage: "Input mengandung karakter atau tag script yang tidak diizinkan.",
        items: [],
      },
      { status: 400 }
    );
  }

  let allEntries: Array<{
    id: string;
    category: string;
    question: string;
    answer: string;
    keywords: string | null;
    sortOrder: number;
  }> = [];
  let source: "database" | "fallback" = "database";

  try {
    allEntries = await prisma.faqEntry.findMany({
      where: category ? { category } : undefined,
      orderBy: { sortOrder: "asc" },
    });
  } catch {
    source = "fallback";
    allEntries = FAQ_ITEMS.filter((item) => !category || item.category === category).map(
      (item, idx) => ({
        id: item.id,
        category: item.category,
        question: item.question,
        answer: item.answer,
        keywords: item.keywords ?? null,
        sortOrder: idx + 1,
      })
    );
  }

  if (!q) {
    return NextResponse.json({
      source,
      items: allEntries.map((item) => ({
        ...item,
        action: getActionForItem(item.category, item.question),
      })),
    });
  }

  const lowerQ = q.toLowerCase();

  // 1. Prioritaskan cek kata kunci jenis sampah / keamanan pembakaran di tabel RecyclingRule DB
  const materialAnswer = await tryMaterialDbAnswer(lowerQ);
  if (materialAnswer && /(bakar|dibakar|aman|bahaya|racun|asap|boleh)/.test(lowerQ)) {
    return NextResponse.json({
      source: "recycling_rule_db",
      items: [
        {
          id: "material-safety-db",
          category: "Keamanan & Daur Ulang",
          question: q,
          answer: materialAnswer.answer,
          action: materialAnswer.action,
        },
      ],
    });
  }

  // 2. Cek apakah query cocok dengan data live di database (TPS, TPA, Kelurahan, Laporan)
  const liveAnswer = await tryLiveDbAnswer(lowerQ);
  if (liveAnswer) {
    return NextResponse.json({
      source: "database_live",
      items: [
        {
          id: "live-db",
          category: "Live Database",
          question: q,
          answer: liveAnswer.answer,
          action: liveAnswer.action,
        },
      ],
    });
  }

  // 2. Pencarian skor kata asli (bobot tinggi) + sinonim di tabel FaqEntry DB
  const baseTokens = extractBaseTokens(q);
  const synTokens = expandTokens(baseTokens);
  const scored = allEntries
    .map((item) => {
      const qText = item.question.toLowerCase();
      const kText = (item.keywords || "").toLowerCase();
      const aText = item.answer.toLowerCase();
      let score = 0;

      if (qText.includes(lowerQ)) score += 20;
      if (kText.includes(lowerQ)) score += 16;
      if (aText.includes(lowerQ)) score += 8;

      for (const tok of baseTokens) {
        if (qText.includes(tok)) score += 10;
        if (kText.includes(tok)) score += 8;
        if (aText.includes(tok)) score += 4;
      }

      for (const syn of synTokens) {
        if (baseTokens.includes(syn)) continue;
        if (qText.includes(syn)) score += 2;
        if (kText.includes(syn)) score += 2;
        if (aText.includes(syn)) score += 1;
      }
      return { item, score };
    })
    .filter((x) => x.score >= 8)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => ({
      ...item,
      action: getActionForItem(item.category, item.question),
    }));

  if (scored.length === 0) {
    if (materialAnswer) {
      return NextResponse.json({
        source: "recycling_rule_db",
        outOfContext: false,
        items: [
          {
            id: "material-rule-db",
            category: "Daur Ulang",
            question: q,
            answer: materialAnswer.answer,
            action: materialAnswer.action,
          },
        ],
      });
    }
    return NextResponse.json({
      source,
      outOfContext: true,
      rejectionMessage: OUT_OF_CONTEXT_REPLY,
      items: [],
    });
  }

  return NextResponse.json({ source, outOfContext: false, items: scored });
}
