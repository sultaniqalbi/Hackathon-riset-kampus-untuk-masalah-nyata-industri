import { prisma } from "@/lib/prisma";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";
import type { AssistantHistoryItem } from "@/features/chatbot/local-assistant";
import { normalizeColloquialId } from "@/features/chatbot/local-assistant";

interface CachedRule {
  code: string;
  wasteTypes: string[];
  recommendedProduct: string;
  processSummary: string;
  estimatedValuePerKg: number;
  marketDemand: string;
}

interface CachedFaq {
  category: string;
  question: string;
  answer: string;
}

interface CachedTps {
  code: string;
  name: string;
  kecamatan: string;
  address: string;
  currentVolumeKg: number;
  capacityKg: number;
  percent: number;
}

interface CachedTpa {
  tpaName: string;
  condition: string;
  maxTrucksPerSlot: number;
  note: string | null;
}

interface KnowledgeCache {
  rules: CachedRule[];
  faqs: CachedFaq[];
  tps: CachedTps[];
  tpa: CachedTpa[];
  loadedAt: number;
}

let cache: KnowledgeCache | null = null;
const CACHE_TTL_MS = 60_000;

async function loadKnowledgeCache(): Promise<KnowledgeCache> {
  const now = Date.now();
  if (cache && now - cache.loadedAt < CACHE_TTL_MS) {
    return cache;
  }

  const [rulesRaw, faqsRaw, tpsRaw, tpaRaw] = await Promise.all([
    prisma.recyclingRule
      .findMany({
        select: {
          code: true,
          wasteTypes: true,
          recommendedProduct: true,
          processSummary: true,
          estimatedValuePerKg: true,
          marketDemand: true,
        },
      })
      .catch(() => []),
    prisma.faqEntry
      .findMany({
        select: { category: true, question: true, answer: true },
        orderBy: { sortOrder: "asc" },
      })
      .catch(() => []),
    prisma.tps
      .findMany({
        select: {
          code: true,
          name: true,
          kecamatan: true,
          address: true,
          currentVolumeKg: true,
          maxCapacityKg: true,
        },
      })
      .catch(() => []),
    prisma.tpaOperationalStatus
      .findMany({
        select: {
          tpaName: true,
          condition: true,
          maxTrucksPerSlot: true,
          note: true,
        },
      })
      .catch(() => []),
  ]);

  const rules: CachedRule[] = rulesRaw.map((r) => {
    let parsed: string[] = [];
    try {
      const raw = JSON.parse(r.wasteTypes);
      if (Array.isArray(raw)) parsed = raw.map((x) => String(x));
    } catch {
      parsed = [];
    }
    return {
      code: r.code,
      wasteTypes: parsed,
      recommendedProduct: r.recommendedProduct,
      processSummary: r.processSummary,
      estimatedValuePerKg: r.estimatedValuePerKg,
      marketDemand: r.marketDemand,
    };
  });

  const faqs: CachedFaq[] =
    faqsRaw.length > 0
      ? faqsRaw
      : FAQ_ITEMS.map((f) => ({
          category: f.category,
          question: f.question,
          answer: f.answer,
        }));

  const tps: CachedTps[] = tpsRaw.map((t) => {
    const cap = Math.max(1, t.maxCapacityKg);
    const percent = Math.min(100, Math.round((t.currentVolumeKg / cap) * 100));
    return {
      code: t.code,
      name: t.name,
      kecamatan: t.kecamatan,
      address: t.address,
      currentVolumeKg: t.currentVolumeKg,
      capacityKg: t.maxCapacityKg,
      percent,
    };
  });

  const tpa: CachedTpa[] = tpaRaw.map((row) => ({
    tpaName: row.tpaName,
    condition: String(row.condition),
    maxTrucksPerSlot: row.maxTrucksPerSlot,
    note: row.note,
  }));

  cache = { rules, faqs, tps, tpa, loadedAt: now };
  return cache;
}

function formatRupiah(n: number): string {
  return `Rp${n.toLocaleString("id-ID")}`;
}

interface MaterialMatch {
  label: string;
  pattern: RegExp;
  ruleCodes: string[];
  tip: string;
}

const MATERIAL_MATCHERS: MaterialMatch[] = [
  {
    label: "botol",
    pattern: /\b(botol|aqua|mineral|galon|pet)\b/i,
    ruleCodes: ["REC-PLK-01", "REC-KAC-01"],
    tip: "Kalau botolnya masih utuh dan kering, jangan langsung dibuang ya! Lepas dulu label sama tutupnya, bilas bentar, lalu kumpulin biar bisa diolah atau dijual.",
  },
  {
    label: "plastik",
    pattern: /\b(plastik|kresek|ldpe|kemasan|bungkus|sachet|multilayer|sedotan|gelas\s*plastik)\b/i,
    ruleCodes: ["REC-PLK-01", "REC-PLK-02"],
    tip: "Plastik yang bersih dan kering masih berharga banget, jadi jangan buru-buru dibuang ke residu ya.",
  },
  {
    label: "kertas & kardus",
    pattern: /\b(kertas|kardus|karton|koran|majalah|buku|box|dus)\b/i,
    ruleCodes: ["REC-KRT-01"],
    tip: "Selama nggak berminyak atau basah, kertas dan kardus masih gampang banget dijual kiloan!",
  },
  {
    label: "logam & kaleng",
    pattern: /\b(logam|kaleng|aluminium|alumunium|besi|seng|tembaga)\b/i,
    ruleCodes: ["REC-LOG-01"],
    tip: "Ini salah satu yang nilai jualnya paling tinggi, jadi wajib dipisahin dari sampah basah ya!",
  },
  {
    label: "kaca",
    pattern: /\b(kaca|beling|toples|pecahan\s*kaca)\b/i,
    ruleCodes: ["REC-KAC-01"],
    tip: "Kalau masih utuh bisa dipakai ulang jadi wadah. Kalau sudah pecah, bungkus rapi dulu biar aman buat petugas.",
  },
  {
    label: "organik",
    pattern: /\b(organik|sisa\s*makanan|makanan|sayur|buah|daun|nasi|kulit\s*buah|sampah\s*dapur|basah)\b/i,
    ruleCodes: ["REC-ORG-01", "REC-ORG-02"],
    tip: "Sayang banget kalau dibuang ke TPS, karena sisa dapur bisa jadi kompos atau pakan maggot yang berguna banget!",
  },
  {
    label: "residu",
    pattern: /\b(residu|campur|kotor|tisu|popok|styrofoam)\b/i,
    ruleCodes: ["REC-MIX-01", "REC-PLK-02"],
    tip: "Kalau sudah kotor berminyak atau tercampur, memang nggak laku dijual langsung, tapi tetap bisa diarahkan ke pengolahan lanjutan.",
  },
];

const STOPWORDS = new Set([
  "aku", "kamu", "saya", "apa", "itu", "ini", "yang", "dan", "di", "ke", "dari",
  "untuk", "buat", "atau", "cara", "bagaimana", "gimana", "apakah", "ya", "nih",
  "sih", "dong", "deh", "bisa", "mau", "ingin", "tahu", "kalau", "kalo", "aja",
  "saja", "ada", "nya", "punya", "maksudnya", "lagi", "sudah", "belum", "tidak",
]);

function tokenize(text: string): string[] {
  return normalizeColloquialId(text)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

export interface KnowledgeLookupResult {
  hasMatch: boolean;
  contextBlock: string;
  directNaturalReply: string | null;
  sources: string[];
}

export async function lookupGeoSirkulKnowledge(
  message: string,
  history: AssistantHistoryItem[] = []
): Promise<KnowledgeLookupResult> {
  const kb = await loadKnowledgeCache();
  const norm = normalizeColloquialId(message);
  const tokens = tokenize(message);

  const facts: string[] = [];
  const sources: string[] = [];
  let directNaturalReply: string | null = null;

  // 1. Cek aturan daur ulang (RecyclingRule) + warisi barang dari riwayat chat bila user bertanya lanjutan
  let matchedMaterial = MATERIAL_MATCHERS.find(
    (m) => m.pattern.test(norm) || m.pattern.test(message)
  );
  if (
    !matchedMaterial &&
    /\b(jual|dijual|buang|dibuang|olah|diolah|mending|mendingan|bingung|harga|laku)\b/i.test(norm)
  ) {
    const recentUserText = [...history]
      .reverse()
      .filter((h) => h.role === "user")
      .slice(0, 3)
      .map((h) => normalizeColloquialId(h.content))
      .join(" ");
    matchedMaterial = MATERIAL_MATCHERS.find((m) => m.pattern.test(recentUserText));
  }

  if (matchedMaterial) {
    const selectedRules = matchedMaterial.ruleCodes
      .map((code) => kb.rules.find((r) => r.code === code))
      .filter((r): r is CachedRule => Boolean(r));
    if (selectedRules.length > 0) {
      sources.push(...selectedRules.map((r) => r.code));
      facts.push(
        `[Aturan Daur Ulang — ${matchedMaterial.label}]\n` +
          selectedRules
            .map(
              (r) =>
                `- Produk: ${r.recommendedProduct} | Estimasi: ${formatRupiah(r.estimatedValuePerKg)}/kg | Permintaan: ${r.marketDemand} | Proses: ${r.processSummary}`
            )
            .join("\n")
      );
      const conversationalLines = selectedRules.map(
        (r) =>
          `• Bisa diolah jadi ${r.recommendedProduct} — kisaran nilainya lumayan lho, sekitar ${formatRupiah(r.estimatedValuePerKg)}/kg (permintaan pasar ${r.marketDemand.toLowerCase()}). Inti prosesnya: ${r.processSummary.charAt(0).toLowerCase()}${r.processSummary.slice(1)}`
      );
      directNaturalReply = [
        `${matchedMaterial.tip} ♻️`,
        "",
        ...conversationalLines,
        "",
        "Kalau mau cek perkiraan rupiahnya sesuai berat sampahmu, cobain foto atau pilih jenisnya di menu AI Daur Ulang (/rekomendasi-ai) yuk! Kira-kira di tempatmu udah kekumpul seberapa banyak nih?",
      ].join("\n");
    }
  }

  // 2. Cek status TPA Sarimukti / Legok Nangka (TpaOperationalStatus)
  if (/\b(tpa|sarimukti|legok\s*nangka|antrean|bongkar|kuota\s*tpa)\b/i.test(norm) && kb.tpa.length > 0) {
    sources.push("tpa_status");
    const tpaLines = kb.tpa.map(
      (t) =>
        `- ${t.tpaName}: kondisi ${t.condition}, kapasitas maks ${t.maxTrucksPerSlot} truk/slot 30 menit${t.note ? ` (${t.note})` : ""}`
    );
    facts.push(`[Status TPA Terkini]\n${tpaLines.join("\n")}`);
    if (!directNaturalReply) {
      const primary =
        kb.tpa.find((t) =>
          /legok/i.test(norm)
            ? /legok/i.test(t.tpaName)
            : /sarimukti/i.test(norm)
              ? /sarimukti/i.test(t.tpaName)
              : false
        ) ?? kb.tpa[0];
      directNaturalReply = `Kondisi ${primary.tpaName} saat ini berstatus ${primary.condition} dengan kuota maksimal ${primary.maxTrucksPerSlot} truk per slot 30 menit${primary.note ? ` (${primary.note})` : ""}. 🚛\n\nBiar nggak kejebak antre panjang, petugas bisa pesan slot bongkar dan cek rute paling landai lewat menu Peta (/peta). Ada yang mau dicek lagi?`;
    }
  }

  // 3. Cek TPS spesifik atau kecamatan (Tps)
  const asksTps = /\b(tps|kapasitas|penuh|kritis|aman|kecamatan|coblong|baleendah|cileunyi|cicendo|antapani|arcamanik|bandung|buahbatu|dayeuhkolot|gedebage|kiaracondong|lengkong|rancasari|regol|sukasari|ujungberung|bojongsoang|ciparay|majalaya|margahayu|soreang)\b/i.test(
    norm
  );
  if (asksTps && kb.tps.length > 0) {
    const matchedTps = kb.tps.filter((t) => {
      const hay = `${t.name} ${t.kecamatan} ${t.code}`.toLowerCase();
      return tokens.some((tok) => tok.length >= 4 && hay.includes(tok));
    });

    if (matchedTps.length > 0) {
      const top = matchedTps.slice(0, 4);
      sources.push("tps_live");
      facts.push(
        `[TPS Terkait]\n` +
          top
            .map((t) => {
              const status = t.percent >= 90 ? "Kritis" : t.percent >= 70 ? "Waspada" : "Aman";
              return `- ${t.name} (${t.kecamatan}): terisi ${t.percent}% (${status}), alamat: ${t.address}`;
            })
            .join("\n")
      );
      if (!directNaturalReply) {
        const list = top
          .map((t) => {
            const status = t.percent >= 90 ? "Kritis" : t.percent >= 70 ? "Waspada" : "Aman";
            return `• ${t.name} (${t.kecamatan}): terisi ${t.percent}% (${status})`;
          })
          .join("\n");
        directNaturalReply = `Ini info TPS yang paling cocok sama wilayah yang kamu sebutin: 📍\n${list}\n\nKamu bisa lihat lokasi persis dan rute tercepatnya langsung di menu Peta (/peta). Mau cek wilayah lain juga?`;
      }
    } else if (/\b(berapa\s+(jumlah|total)\s+tps|tps\s+kritis|tps\s+penuh|tps\s+aman)\b/i.test(norm)) {
      const kritis = kb.tps.filter((t) => t.percent >= 90).length;
      const waspada = kb.tps.filter((t) => t.percent >= 70 && t.percent < 90).length;
      const aman = kb.tps.length - kritis - waspada;
      sources.push("tps_summary");
      facts.push(
        `[Ringkasan 157 TPS Bandung Raya]\nTotal: ${kb.tps.length} TPS | Aman (<70%): ${aman} | Waspada (70-89%): ${waspada} | Kritis (>=90%): ${kritis}`
      );
      if (!directNaturalReply) {
        directNaturalReply = `Saat ini ada ${kb.tps.length} TPS terpantau di Bandung Raya: ${aman} kondisi aman, ${waspada} waspada, dan ${kritis} kritis. 🗺️\n\nKalau mau lihat titik terdekat dari lokasimu, langsung buka menu Peta (/peta) ya. Ada kecamatan tertentu yang mau dicek?`;
      }
    }
  }

  // 4. Cek kecocokan FAQ (FaqItem)
  if (tokens.length > 0 && kb.faqs.length > 0) {
    const scored = kb.faqs
      .map((f) => {
        const hay = normalizeColloquialId(`${f.category} ${f.question} ${f.answer}`);
        let score = 0;
        for (const tok of tokens) {
          if (hay.includes(tok)) score += 1;
        }
        return { faq: f, score };
      })
      .filter((x) => x.score >= 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2);

    if (scored.length > 0) {
      sources.push("faq");
      facts.push(
        `[Referensi FAQ GeoSirkul]\n` +
          scored.map((s) => `- Tanya: ${s.faq.question}\n  Jawab: ${s.faq.answer}`).join("\n")
      );
    }
  }

  return {
    hasMatch: facts.length > 0,
    contextBlock: facts.join("\n\n"),
    directNaturalReply,
    sources,
  };
}
