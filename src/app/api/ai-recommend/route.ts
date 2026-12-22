import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { runRecyclingInference } from "@/lib/ml/recycling-recommender";

const inputSchema = z.object({
  wasteTypes: z.array(z.string().min(2)).min(1).max(12),
  weightKg: z.coerce.number().positive().max(100000).default(100),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "Masuk ke akun Anda terlebih dahulu untuk menggunakan fitur AI Daur Ulang." },
      { status: 401 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = inputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Pilih minimal 1 jenis sampah dan berat > 0 kg." }, { status: 400 });
  }

  const rules = await prisma.recyclingRule.findMany();
  const isSuperAdmin = session?.user?.role === Role.SUPER_ADMIN;
  const { recommendations, modelMeta } = runRecyclingInference(
    parsed.data.wasteTypes,
    parsed.data.weightKg,
    rules
  );

  // Super Admin melihat hasil prediksi lengkap + seluruh metadata model;
  // Role lain hanya melihat hasil inference produk yang sesuai.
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
