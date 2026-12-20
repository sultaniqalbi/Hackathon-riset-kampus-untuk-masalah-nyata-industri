import { DataSource, ReportStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { uploadReportPhoto } from "@/lib/storage";

export const dynamic = "force-dynamic";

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
    take: 100,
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

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Format form multipart tidak valid." }, { status: 400 });
  }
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
    const uploaded = await uploadReportPhoto(file);
    if (uploaded.error) {
      return NextResponse.json({ error: uploaded.error }, { status: 400 });
    }
    photoUrl = uploaded.url ?? null;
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

  const existing = await prisma.illegalDumpReport.findUnique({
    where: { id: parsed.data.id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
  }

  const updated = await prisma.illegalDumpReport.update({
    where: { id: parsed.data.id },
    data: { status: parsed.data.status, handledById: session!.user.id },
  });
  return NextResponse.json({ report: updated });
}
