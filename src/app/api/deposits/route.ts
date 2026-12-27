import { DataSource, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { uploadDepositPhoto } from "@/lib/storage";
import { assertSafeText, checkRateLimit } from "@/lib/sanitize";

const depositItemSchema = z.object({
  tpsCode: z.string().min(2),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal harus YYYY-MM-DD.")
    .refine((v) => !Number.isNaN(Date.parse(v)), "Tanggal tidak valid."),
  volumeKg: z.coerce.number().positive().max(100000),
  wasteType: z.enum(["Organik", "Plastik", "Kertas", "Logam", "Kaca", "Residu"]),
  notes: z.string().max(300).optional(),
  photoLat: z.coerce.number().min(-90).max(90).optional(),
  photoLng: z.coerce.number().min(-180).max(180).optional(),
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
    take: 100,
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    include: {
      tps: { select: { code: true, name: true, kecamatan: true } },
      createdBy: { select: { name: true } },
    },
  });
  return NextResponse.json({ deposits });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const rl = checkRateLimit(`deposits_post:${session!.user.id}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak pengiriman setoran. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  let rawItems: unknown[] = [];
  let photoToUpload: File | null = null;
  let uploadedPhotoUrl: string | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData().catch(() => null);
    if (!form) {
      return NextResponse.json({ error: "Format form tidak valid." }, { status: 400 });
    }
    const photo = form.get("photo");
    if (photo instanceof File && photo.size > 0) {
      photoToUpload = photo;
    } else if (session!.user.role === Role.ADMIN_TPS) {
      return NextResponse.json(
        { error: "Bukti foto wajib diunggah untuk pencatatan setoran Admin TPS." },
        { status: 400 }
      );
    }
    const rawLat = form.get("photoLat");
    const rawLng = form.get("photoLng");
    rawItems = [
      {
        tpsCode: String(form.get("tpsCode") ?? ""),
        date: String(form.get("date") ?? ""),
        volumeKg: form.get("volumeKg"),
        wasteType: String(form.get("wasteType") ?? ""),
        notes: form.get("notes") ? String(form.get("notes")) : undefined,
        photoLat: rawLat !== null && String(rawLat).trim() !== "" ? rawLat : undefined,
        photoLng: rawLng !== null && String(rawLng).trim() !== "" ? rawLng : undefined,
      },
    ];
  } else {
    if (session!.user.role !== Role.SUPER_ADMIN) {
      return NextResponse.json(
        { error: "Admin TPS wajib mengunggah setoran menggunakan form berfoto bukti." },
        { status: 400 }
      );
    }
    const body = await req.json().catch(() => null);
    rawItems = body?.items ? body.items : [body];
  }

  const parsed = batchSchema.safeParse({ items: rawItems });
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Data setoran tidak valid.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  for (const item of parsed.data.items) {
    if (item.notes) {
      const noteErr = assertSafeText(item.notes, "catatan setoran");
      if (noteErr) return NextResponse.json({ error: noteErr }, { status: 400 });
    }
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

  // Unggah foto bukti hanya SETELAH validasi skema, XSS, dan kepemilikan TPS lolos
  if (photoToUpload) {
    const up = await uploadDepositPhoto(photoToUpload);
    if (up.error || !up.url) {
      return NextResponse.json({ error: up.error || "Gagal mengunggah foto bukti." }, { status: 400 });
    }
    uploadedPhotoUrl = up.url;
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
          photoUrl: uploadedPhotoUrl,
          photoLat: item.photoLat ?? tps.lat,
          photoLng: item.photoLng ?? tps.lng,
          createdById: session!.user.id,
          dataSource: DataSource.REAL_OPEN_DATA,
        },
        include: {
          tps: { select: { code: true, name: true, kecamatan: true } },
          createdBy: { select: { name: true } },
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

  return NextResponse.json({ ok: true, count: created.length, deposit: created[0] }, { status: 201 });
}
