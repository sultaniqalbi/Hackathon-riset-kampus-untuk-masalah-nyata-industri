import { Role, TpaCondition } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { assertSafeText, checkRateLimit } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const CONDITION_QUOTA: Record<TpaCondition, { maxTrucks: number; defaultNote: string }> = {
  NORMAL: { maxTrucks: 4, defaultNote: "Operasional normal — kuota 4 truk per slot 30 menit." },
  JALUR_BECEK_HUJAN: {
    maxTrucks: 2,
    defaultNote: "Jalur menuju zona bongkar licin/hujan — kuota dibatasi 2 truk per slot.",
  },
  ALAT_BERAT_TERBATAS: {
    maxTrucks: 1,
    defaultNote: "Alat berat ekskavator/dozer terbatas — kuota dibatasi 1 truk per slot.",
  },
};

const patchSchema = z.object({
  condition: z.nativeEnum(TpaCondition),
  note: z.string().max(240).optional(),
});

export async function GET() {
  const status = await prisma.tpaOperationalStatus.upsert({
    where: { id: "SARIMUKTI" },
    update: {},
    create: {
      id: "SARIMUKTI",
      tpaName: "TPA Regional Sarimukti",
      lat: -6.8012,
      lng: 107.3504,
      condition: TpaCondition.NORMAL,
      maxTrucksPerSlot: 4,
      note: CONDITION_QUOTA.NORMAL.defaultNote,
    },
  });
  const { qrToken: _omitQrToken, ...publicStatus } = status;
  void _omitQrToken;
  return NextResponse.json({ status: publicStatus });
}

export async function PATCH(req: Request) {
  const { session, error } = await requireApiRole([Role.PEMANTAU, Role.SUPER_ADMIN]);
  if (error) return error;

  const rl = checkRateLimit(`tpa_status:${session!.user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak pembaruan status TPA. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status kendala TPA tidak valid." }, { status: 400 });
  }

  if (parsed.data.note) {
    const xssErr = assertSafeText(parsed.data.note, "catatan kondisi TPA");
    if (xssErr) return NextResponse.json({ error: xssErr }, { status: 400 });
  }

  const preset = CONDITION_QUOTA[parsed.data.condition];
  const updated = await prisma.tpaOperationalStatus.upsert({
    where: { id: "SARIMUKTI" },
    update: {
      condition: parsed.data.condition,
      maxTrucksPerSlot: preset.maxTrucks,
      note: parsed.data.note || preset.defaultNote,
      updatedByName: session!.user.name,
    },
    create: {
      id: "SARIMUKTI",
      condition: parsed.data.condition,
      maxTrucksPerSlot: preset.maxTrucks,
      note: parsed.data.note || preset.defaultNote,
      updatedByName: session!.user.name,
    },
  });

  const { qrToken: _omitUpdatedQr, ...publicUpdated } = updated;
  void _omitUpdatedQr;
  return NextResponse.json({ status: publicUpdated });
}
