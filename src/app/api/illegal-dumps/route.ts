import { DataSource, ReportStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { uploadReportPhoto } from "@/lib/storage";
import { sendAdminReportAlertEmail } from "@/lib/mailer";

export const dynamic = "force-dynamic";

const DAILY_REPORT_LIMIT = 5;

function getJakartaStartOfToday(): Date {
  const now = new Date();
  const jakartaMs = now.getTime() + 7 * 60 * 60 * 1000;
  const jakartaDate = new Date(jakartaMs);
  jakartaDate.setUTCHours(0, 0, 0, 0);
  return new Date(jakartaDate.getTime() - 7 * 60 * 60 * 1000);
}

const createReportSchema = z.object({
  title: z.string().trim().min(4, "Judul minimal 4 karakter.").max(120),
  description: z.string().trim().min(8, "Deskripsi minimal 8 karakter.").max(800),
  locationName: z.string().trim().min(3, "Alamat/patokan lokasi wajib diisi.").max(160),
  riverOrArea: z.string().trim().min(2).max(120),
  lat: z.coerce.number().min(-8).max(-6),
  lng: z.coerce.number().min(106.5).max(108.5),
  reporterName: z.string().trim().min(2, "Nama lengkap wajib diisi.").max(100),
  reporterPhone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s]{9,20}$/, "Nomor HP/WhatsApp tidak valid."),
});

const patchStatusSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(ReportStatus),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const mineOnly = searchParams.get("mine") === "1";

  if (mineOnly) {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Autentikasi diperlukan." }, { status: 401 });
    }
    const startOfToday = getJakartaStartOfToday();
    const myReports = await prisma.illegalDumpReport.findMany({
      where: { reporterId: session.user.id },
      take: 30,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        locationName: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        handledBy: { select: { name: true } },
      },
    });
    const todayCount = myReports.filter((r) => r.createdAt >= startOfToday).length;
    const hasPendingPreviousDay = myReports.some(
      (r) => r.status === ReportStatus.BARU && r.createdAt < startOfToday
    );

    return NextResponse.json({
      reports: myReports,
      todayCount,
      dailyLimit: DAILY_REPORT_LIMIT,
      hasPendingPreviousDay,
    });
  }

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

// Semua input laporan wajib akun login & tunduk pada kuota harian + blokir laporan sebelumnya yang belum ditanggapi
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: "Wajib masuk ke akun terlebih dahulu untuk mengirim laporan." },
      { status: 401 }
    );
  }

  const startOfToday = getJakartaStartOfToday();
  const [todayCount, pendingPrevious] = await Promise.all([
    prisma.illegalDumpReport.count({
      where: {
        reporterId: session.user.id,
        createdAt: { gte: startOfToday },
      },
    }),
    prisma.illegalDumpReport.findFirst({
      where: {
        reporterId: session.user.id,
        status: ReportStatus.BARU,
        createdAt: { lt: startOfToday },
      },
      select: { id: true, title: true },
    }),
  ]);

  if (pendingPrevious) {
    return NextResponse.json(
      {
        error: `Laporan Anda sebelumnya ("${pendingPrevious.title}") belum ditanggapi petugas. Tunggu tindak lanjut sebelum mengirim laporan baru.`,
      },
      { status: 403 }
    );
  }

  if (todayCount >= DAILY_REPORT_LIMIT) {
    return NextResponse.json(
      {
        error: `Batas maksimal ${DAILY_REPORT_LIMIT} laporan per hari telah tercapai. Coba lagi besok.`,
      },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Format form tidak valid." }, { status: 400 });
  }

  const parsed = createReportSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    locationName: formData.get("locationName"),
    riverOrArea: formData.get("riverOrArea") || "Bandung Raya",
    lat: formData.get("lat"),
    lng: formData.get("lng"),
    reporterName: formData.get("reporterName") || session.user.name || "",
    reporterPhone: formData.get("reporterPhone") || "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Isian laporan belum lengkap." },
      { status: 400 }
    );
  }

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Bukti foto wajib diunggah agar laporan dapat diverifikasi." },
      { status: 400 }
    );
  }

  const uploaded = await uploadReportPhoto(file);
  if (uploaded.error) {
    return NextResponse.json({ error: uploaded.error }, { status: 400 });
  }

  const report = await prisma.illegalDumpReport.create({
    data: {
      ...parsed.data,
      photoUrl: uploaded.url ?? null,
      reporterId: session.user.id,
      status: ReportStatus.BARU,
      dataSource: DataSource.REAL_OPEN_DATA,
    },
  });

  // Notifikasi email ke Admin/Pemantau (non-blocking)
  prisma.user
    .findMany({
      where: { role: { in: [Role.ADMIN_TPS, Role.PEMANTAU, Role.SUPER_ADMIN] } },
      select: { email: true },
    })
    .then((admins) =>
      sendAdminReportAlertEmail({
        recipients: admins.map((a) => a.email),
        title: report.title,
        locationName: report.locationName,
        reporterName: parsed.data.reporterName,
      })
    )
    .catch(() => {});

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
