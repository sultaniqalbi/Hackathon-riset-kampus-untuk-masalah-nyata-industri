import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runRecyclingInference } from "@/lib/ml/recycling-recommender";
import { assertSafeText, checkRateLimit } from "@/lib/sanitize";

const inputSchema = z.object({
  wasteTypes: z.array(z.string().trim().min(2).max(40)).min(1).max(12),
  weightKg: z.coerce.number().positive().max(100000).default(100),
});

export async function GET() {
  const patterns = await prisma.wasteVisualPattern.findMany({
    orderBy: { classCode: "asc" },
  });
  return NextResponse.json(
    { patterns },
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" } }
  );
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk menggunakan fitur AI Daur Ulang." },
      { status: 401 }
    );
  }

  if (session.user.role !== Role.WARGA && session.user.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Fitur AI Daur Ulang hanya tersedia untuk akun Warga dan Super Admin." },
      { status: 403 }
    );
  }

  // AI Daur Ulang UNLIMITED bagi user login (hanya burst guard ringan per akun agar server aman)
  const rl = checkRateLimit(`ai:${session.user.id}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak permintaan dalam 1 menit. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Pilih minimal 1 jenis sampah dan berat > 0 kg." }, { status: 400 });
  }

  for (const w of parsed.data.wasteTypes) {
    const err = assertSafeText(w, "jenis sampah");
    if (err) return NextResponse.json({ error: err }, { status: 400 });
  }

  const rules = await prisma.recyclingRule.findMany();
  const isSuperAdmin = session?.user?.role === Role.SUPER_ADMIN;
  const { recommendations, modelMeta } = runRecyclingInference(
    parsed.data.wasteTypes,
    parsed.data.weightKg,
    rules
  );

  return NextResponse.json({
    isSuperAdmin,
    recommendations: recommendations.map((r) =>
      isSuperAdmin
        ? r
        : {
            ruleCode: r.ruleCode,
            recommendedProduct: r.recommendedProduct,
            processSummary: r.processSummary,
            estimatedValuePerKg: r.estimatedValuePerKg,
            estimatedTotalRevenueIdr: r.estimatedTotalRevenueIdr,
            marketDemand: r.marketDemand,
            matchedWasteTypes: r.matchedWasteTypes,
          }
    ),
    ...(isSuperAdmin ? { modelMeta } : {}),
  });
}
