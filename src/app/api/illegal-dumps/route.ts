import { DataSource, ReportStatus, Role } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { uploadReportPhoto } from "@/lib/storage";
import { sendAdminReportAlertEmail } from "@/lib/mailer";
import { assertSafeText, checkRateLimit, getClientIp } from "@/lib/sanitize";
import { findNearestTpsForReport } from "@/lib/geo/bandung-math";

export const dynamic = "force-dynamic";

const DAILY_REPORT_LIMIT = 5;

function getUtcStartOfToday(): Date {
  const now = new Date();
  now.setUTCHours(0, 0, 0, 0);
  return now;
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
      return NextResponse.json({
        reports: [],
        userNumber: null,
        userName: null,
        isNewUser: false,
        totalEverCount: 0,
        todayCount: 0,
        remainingToday: DAILY_REPORT_LIMIT,
        dailyLimit: DAILY_REPORT_LIMIT,
        hasPendingPreviousDay: false,
      });
    }
    const startOfToday = getUtcStartOfToday();
    const [dbUser, myReports, totalEverCount] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: { userNumber: true, name: true },
      }),
      prisma.illegalDumpReport.findMany({
        where: { reporterId: session.user.id },
        take: 30,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          title: true,
          locationName: true,
          status: true,
          processProofUrl: true,
          processNote: true,
          processedAt: true,
          resolvedProofUrl: true,
          resolvedNote: true,
          resolvedAt: true,
          createdAt: true,
          updatedAt: true,
          handledBy: { select: { name: true } },
        },
      }),
      prisma.illegalDumpReport.count({
        where: { reporterId: session.user.id },
      }),
    ]);
    const todayCount = myReports.filter((r) => r.createdAt >= startOfToday).length;
    const hasPendingPreviousDay = myReports.some(
      (r) => r.status === ReportStatus.BARU && r.createdAt < startOfToday
    );

    return NextResponse.json({
      reports: myReports,
      userNumber: dbUser?.userNumber ?? session.user.userNumber ?? null,
      userName: dbUser?.name ?? session.user.name ?? "",
      isNewUser: totalEverCount === 0,
      totalEverCount,
      todayCount,
      remainingToday: Math.max(0, DAILY_REPORT_LIMIT - todayCount),
      dailyLimit: DAILY_REPORT_LIMIT,
      hasPendingPreviousDay,
    });
  }

  const session = await auth();
  const isStaff =
    session?.user?.role === Role.PEMANTAU ||
    session?.user?.role === Role.SUPER_ADMIN ||
    session?.user?.role === Role.ADMIN_TPS;

  const staffWhere =
    session?.user?.role === Role.ADMIN_TPS
      ? { assignedTpsId: session.user.assignedTpsId ?? "__unassigned__" }
      : undefined;

  const reports = await prisma.illegalDumpReport.findMany({
    where: isStaff ? staffWhere : undefined,
    take: 100,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      locationName: true,
      riverOrArea: true,
      lat: true,
      lng: true,
      photoUrl: true,
      status: true,
      processProofUrl: true,
      processNote: true,
      processedAt: true,
      resolvedProofUrl: true,
      resolvedNote: true,
      resolvedAt: true,
      assignedTpsId: true,
      assignedTpsDistanceKm: true,
      assignedTpsRadiusKm: true,
      createdAt: true,
      updatedAt: true,
      ...(isStaff
        ? {
            reporterName: true,
            reporterPhone: true,
            reporter: { select: { name: true, role: true } },
            handledBy: { select: { name: true } },
          }
        : {}),
      assignedTps: { select: { id: true, code: true, name: true } },
    },
  });
  return NextResponse.json({ reports });
}

// Pelaporan warga wajib login, dilindungi kuota 5x/hari per user.id (reset UTC) + burst anti-spam + filter anti-XSS
export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Silakan masuk terlebih dahulu untuk mengirim laporan." },
      { status: 401 }
    );
  }

  if (session.user.role !== Role.WARGA && session.user.role !== Role.SUPER_ADMIN) {
    return NextResponse.json(
      { error: "Formulir kirim laporan hanya untuk akun Warga dan Super Admin." },
      { status: 403 }
    );
  }

  const isSuperAdmin = session.user.role === Role.SUPER_ADMIN;
  if (!isSuperAdmin) {
    const burstLimit = checkRateLimit(`report_burst:${session.user.id}`, 1, 15_000);
    if (!burstLimit.allowed) {
      return NextResponse.json(
        { error: `Tunggu ${burstLimit.retryAfterSec} detik sebelum mengirim laporan berikutnya.` },
        { status: 429 }
      );
    }
  }

  const startOfToday = getUtcStartOfToday();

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
    reporterName: formData.get("reporterName") || session?.user?.name || "",
    reporterPhone: formData.get("reporterPhone") || "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Isian laporan belum lengkap." },
      { status: 400 }
    );
  }

  // Blokir script/XSS injection pada seluruh field teks
  const textChecks = [
    assertSafeText(parsed.data.title, "judul"),
    assertSafeText(parsed.data.description, "deskripsi"),
    assertSafeText(parsed.data.locationName, "lokasi"),
    assertSafeText(parsed.data.riverOrArea, "area"),
    assertSafeText(parsed.data.reporterName, "nama pelapor"),
  ];
  const xssErr = textChecks.find(Boolean);
  if (xssErr) {
    return NextResponse.json({ error: xssErr }, { status: 400 });
  }

  // Cek kuota harian ketat per user.id di DB (reset UTC) — SUPER_ADMIN bebas batas
  if (!isSuperAdmin) {
    const ownerFilter = { reporterId: session.user.id };

    const [todayCount, pendingPrevious] = await Promise.all([
      prisma.illegalDumpReport.count({
        where: { ...ownerFilter, createdAt: { gte: startOfToday } },
      }),
      prisma.illegalDumpReport.findFirst({
        where: { ...ownerFilter, status: ReportStatus.BARU, createdAt: { lt: startOfToday } },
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

  const allTps = await prisma.tps.findMany({
    select: { id: true, code: true, name: true, lat: true, lng: true },
  });
  const nearest = findNearestTpsForReport(parsed.data.lat, parsed.data.lng, allTps);

  const report = await prisma.illegalDumpReport.create({
    data: {
      ...parsed.data,
      photoUrl: uploaded.url ?? null,
      reporterId: session.user.id,
      assignedTpsId: nearest?.tps.id ?? null,
      assignedTpsDistanceKm: nearest?.distanceKm ?? null,
      assignedTpsRadiusKm: nearest?.radiusTierKm ?? null,
      status: ReportStatus.BARU,
      dataSource: DataSource.REAL_OPEN_DATA,
    },
    include: {
      assignedTps: { select: { id: true, code: true, name: true } },
    },
  });

  // Kirim notifikasi hanya ke Admin TPS terdekat (wajib ambil) + Pemantau & Super Admin
  const recipientWhere = nearest
    ? {
        OR: [
          { role: Role.ADMIN_TPS, assignedTpsId: nearest.tps.id },
          { role: { in: [Role.PEMANTAU, Role.SUPER_ADMIN] } },
        ],
      }
    : { role: { in: [Role.ADMIN_TPS, Role.PEMANTAU, Role.SUPER_ADMIN] } };

  prisma.user
    .findMany({
      where: recipientWhere,
      select: { email: true },
    })
    .then((admins) =>
      sendAdminReportAlertEmail({
        recipients: admins.map((a) => a.email),
        title: nearest
          ? `${report.title} [Wajib Ambil: ${nearest.tps.name} · ${nearest.distanceKm} km]`
          : report.title,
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

  const rl = checkRateLimit(`report_patch:${session!.user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak pembaruan status. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  let id = "";
  let statusRaw: string | null = null;
  let note = "";
  let proofFile: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    let formData: FormData;
    try {
      formData = await req.formData();
    } catch {
      return NextResponse.json({ error: "Format form bukti tidak valid." }, { status: 400 });
    }
    id = String(formData.get("id") || "").trim();
    statusRaw = String(formData.get("status") || "").trim();
    note = String(formData.get("note") || "").trim().slice(0, 400);
    const maybeFile = formData.get("proofPhoto");
    if (maybeFile instanceof File && maybeFile.size > 0) proofFile = maybeFile;
  } else {
    const body = await req.json().catch(() => null);
    id = typeof body?.id === "string" ? body.id.trim() : "";
    statusRaw = typeof body?.status === "string" ? body.status.trim() : null;
    note = typeof body?.note === "string" ? body.note.trim().slice(0, 400) : "";
  }

  const parsed = patchStatusSchema.safeParse({ id, status: statusRaw });
  if (!parsed.success) {
    return NextResponse.json({ error: "Status laporan tidak valid." }, { status: 400 });
  }

  if (note) {
    const xssErr = assertSafeText(note, "catatan tindak lanjut");
    if (xssErr) return NextResponse.json({ error: xssErr }, { status: 400 });
  }

  const existing = await prisma.illegalDumpReport.findUnique({
    where: { id: parsed.data.id },
    select: {
      id: true,
      assignedTpsId: true,
      processProofUrl: true,
      resolvedProofUrl: true,
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
  }
  if (
    session!.user.role === Role.ADMIN_TPS &&
    (!session!.user.assignedTpsId || existing.assignedTpsId !== session!.user.assignedTpsId)
  ) {
    return NextResponse.json(
      { error: "Admin TPS hanya dapat memperbarui laporan yang ditugaskan ke TPS miliknya." },
      { status: 403 }
    );
  }

  const isSuperAdmin = session!.user.role === Role.SUPER_ADMIN;
  const needsProcessProof =
    !isSuperAdmin &&
    parsed.data.status === ReportStatus.DIPROSES &&
    !existing.processProofUrl &&
    !proofFile;
  const needsResolvedProof =
    !isSuperAdmin &&
    parsed.data.status === ReportStatus.SELESAI &&
    !existing.resolvedProofUrl &&
    !proofFile;

  if (needsProcessProof) {
    return NextResponse.json(
      { error: "Bukti foto wajib diunggah saat menandai laporan DIPROSES." },
      { status: 400 }
    );
  }
  if (needsResolvedProof) {
    return NextResponse.json(
      { error: "Bukti foto wajib diunggah saat menandai laporan SELESAI." },
      { status: 400 }
    );
  }

  let uploadedUrl: string | null = null;
  if (proofFile) {
    const uploaded = await uploadReportPhoto(proofFile);
    if (uploaded.error) {
      return NextResponse.json({ error: uploaded.error }, { status: 400 });
    }
    uploadedUrl = uploaded.url ?? null;
  }

  const data: {
    status: ReportStatus;
    handledById: string;
    processProofUrl?: string;
    processNote?: string | null;
    processedAt?: Date;
    resolvedProofUrl?: string;
    resolvedNote?: string | null;
    resolvedAt?: Date;
  } = {
    status: parsed.data.status,
    handledById: session!.user.id,
  };

  if (parsed.data.status === ReportStatus.DIPROSES) {
    if (uploadedUrl) data.processProofUrl = uploadedUrl;
    if (note) data.processNote = note;
    data.processedAt = new Date();
  } else if (parsed.data.status === ReportStatus.SELESAI) {
    if (uploadedUrl) data.resolvedProofUrl = uploadedUrl;
    if (note) data.resolvedNote = note;
    data.resolvedAt = new Date();
  }

  const updated = await prisma.illegalDumpReport.update({
    where: { id: parsed.data.id },
    data,
    include: {
      handledBy: { select: { name: true } },
    },
  });
  return NextResponse.json({ report: updated });
}

export async function DELETE(req: Request) {
  // Kunci penghapusan permanen khusus SUPER_ADMIN agar jejak audit SLA 2x24 jam tidak bisa dihapus petugas
  const { error } = await requireApiRole([Role.SUPER_ADMIN]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const queryId = searchParams.get("id")?.trim() || "";
  let bodyId = "";
  if (!queryId) {
    const body = await req.json().catch(() => null);
    if (body && typeof body.id === "string") bodyId = body.id.trim();
  }
  const targetId = queryId || bodyId;

  const confirmAll = searchParams.get("confirmAll") === "true";
  if (!targetId) {
    if (!confirmAll) {
      return NextResponse.json(
        { error: "ID laporan wajib disertakan (atau konfirmasi hapus semua secara eksplisit)." },
        { status: 400 }
      );
    }
    const deleted = await prisma.illegalDumpReport.deleteMany({});
    return NextResponse.json({ ok: true, deletedCount: deleted.count });
  }

  const existing = await prisma.illegalDumpReport.findUnique({
    where: { id: targetId },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
  }
  await prisma.illegalDumpReport.delete({ where: { id: targetId } });
  return NextResponse.json({ ok: true, deletedId: targetId });
}
