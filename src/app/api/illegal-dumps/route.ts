import fs from "node:fs/promises";
import path from "node:path";
import { DataSource, ReportStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 5 * 1024 * 1024;

const createReportSchema = z.object({
  title: z.string().min(4).max(120),
  description: z.string().min(8).max(800),
  locationName: z.string().min(3).max(160),
  riverOrArea: z.string().min(2).max(120),
  lat: z.coerce.number().min(-8).max(-6),
  lng: z.coerce.number().min(106.5).max(108.5),
});

const patchStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(ReportStatus),
});

export async function GET() {
  const reports = await prisma.illegalDumpReport.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      reporter: { select: { name: true, role: true } },
      handledBy: { select: { name: true } },
    },
  });
  return NextResponse.json({ reports });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.WARGA, Role.SUPER_ADMIN, Role.ADMIN_TPS, Role.PEMANTAU]);
  if (error) return error;

  const formData = await req.formData();
  const parsed = createReportSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    locationName: formData.get("locationName"),
    riverOrArea: formData.get("riverOrArea"),
    lat: formData.get("lat"),
    lng: formData.get("lng"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Isian laporan belum lengkap atau koordinat di luar Bandung." }, { status: 400 });
  }

  let photoUrl: string | null = null;
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json({ error: "Format foto harus JPG, PNG, atau WebP." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Ukuran foto maksimal 5 MB." }, { status: 400 });
    }
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const filename = `report-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "reports");
    await fs.mkdir(uploadDir, { recursive: true });
    const bytes = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadDir, filename), bytes);
    photoUrl = `/uploads/reports/${filename}`;
  }

  const report = await prisma.illegalDumpReport.create({
    data: {
      ...parsed.data,
      photoUrl,
      reporterId: session!.user.id,
      dataSource: DataSource.REAL_OPEN_DATA,
    },
  });

  return NextResponse.json({ report }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { session, error } = await requireApiRole([Role.PEMANTAU, Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = patchStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status laporan tidak valid." }, { status: 400 });
  }

  const updated = await prisma.illegalDumpReport.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status, handledById: session!.user.id },
  });
  return NextResponse.json({ report: updated });
}
