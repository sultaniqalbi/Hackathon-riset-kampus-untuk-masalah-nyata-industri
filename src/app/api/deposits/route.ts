import { DataSource, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

const depositItemSchema = z.object({
  tpsCode: z.string().min(2),
  date: z.string().min(8),
  volumeKg: z.coerce.number().positive().max(100000),
  wasteType: z.enum(["Organik", "Plastik", "Kertas", "Logam", "Kaca", "Residu"]),
  notes: z.string().max(300).optional(),
});

const batchSchema = z.object({
  items: z.array(depositItemSchema).min(1).max(200),
});

const RECYCLABLE = new Set(["Organik", "Plastik", "Kertas", "Logam", "Kaca"]);

export async function GET() {
  const { error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN, Role.PEMANTAU]);
  if (error) return error;

  const deposits = await prisma.wasteDeposit.findMany({
    take: 50,
    orderBy: { date: "desc" },
    include: { tps: { select: { code: true, name: true } } },
  });
  return NextResponse.json({ deposits });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = batchSchema.safeParse(body?.items ? body : { items: [body] });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data setoran tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const codes = [...new Set(parsed.data.items.map((i) => i.tpsCode.trim().toUpperCase()))];
  const tpsRows = await prisma.tps.findMany({ where: { code: { in: codes } } });
  const tpsMap = new Map(tpsRows.map((t) => [t.code.toUpperCase(), t]));

  const missing = codes.filter((c) => !tpsMap.has(c));
  if (missing.length > 0) {
    return NextResponse.json(
      { error: `Kode TPS tidak ditemukan: ${missing.join(", ")}` },
      { status: 404 }
    );
  }

  const created = await prisma.$transaction(async (tx) => {
    const inserted = [];
    for (const item of parsed.data.items) {
      const tps = tpsMap.get(item.tpsCode.trim().toUpperCase())!;
      const row = await tx.wasteDeposit.create({
        data: {
          tpsId: tps.id,
          date: new Date(item.date),
          volumeKg: item.volumeKg,
          wasteType: item.wasteType,
          notes: item.notes || null,
          createdById: session!.user.id,
          dataSource: DataSource.REAL_OPEN_DATA,
        },
      });
      await tx.tps.update({
        where: { id: tps.id },
        data: {
          currentVolumeKg: { increment: item.volumeKg },
          ...(RECYCLABLE.has(item.wasteType)
            ? { recycledTotalKg: { increment: Math.round(item.volumeKg * 0.45) } }
            : {}),
        },
      });
      inserted.push(row);
    }
    return inserted;
  });

  return NextResponse.json({ ok: true, count: created.length }, { status: 201 });
}
