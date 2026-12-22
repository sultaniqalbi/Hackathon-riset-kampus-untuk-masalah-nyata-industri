import { DataSource, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

const depositItemSchema = z.object({
  tpsCode: z.string().min(2),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Tanggal tidak valid."),
  volumeKg: z.coerce.number().positive().max(100000),
  wasteType: z.enum(["Organik", "Plastik", "Kertas", "Logam", "Kaca", "Residu"]),
  notes: z.string().max(300).optional(),
});

const batchSchema = z.object({
  items: z.array(depositItemSchema).min(1).max(200),
});

const RECYCLABLE = new Set(["Organik", "Plastik", "Kertas", "Logam", "Kaca"]);

export async function GET() {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN, Role.PEMANTAU]);
  if (error) return error;

  const where =
    session!.user.role === Role.ADMIN_TPS
      ? { tpsId: session!.user.assignedTpsId ?? "__unassigned__" }
      : undefined;

  const deposits = await prisma.wasteDeposit.findMany({
    where,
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

  if (session!.user.role === Role.ADMIN_TPS) {
    if (!session!.user.assignedTpsId) {
      return NextResponse.json(
        { error: "Akun Admin TPS belum ditautkan ke TPS mana pun." },
        { status: 403 }
      );
    }
    const unauthorized = tpsRows.some((t) => t.id !== session!.user.assignedTpsId);
    if (unauthorized) {
      return NextResponse.json(
        { error: "Admin TPS hanya dapat mencatat setoran untuk TPS miliknya." },
        { status: 403 }
      );
    }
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
