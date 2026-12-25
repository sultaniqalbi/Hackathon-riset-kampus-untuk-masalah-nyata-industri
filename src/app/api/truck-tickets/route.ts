import crypto from "node:crypto";
import { DataSource, Role, TicketStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";
import { getJakartaDateIso, TRUCK_TIME_SLOTS } from "@/lib/constants";
import { assertSafeText, checkRateLimit } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

const createTicketSchema = z.object({
  tpsId: z.string().min(1),
  plateNumber: z.string().min(4).max(20),
  driverName: z.string().min(2).max(80),
  slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slotWindow: z.enum(TRUCK_TIME_SLOTS),
  estimatedKg: z.coerce.number().positive().max(25000),
});

const patchTicketSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(TicketStatus),
});

const ALLOWED_TRANSITIONS: Record<TicketStatus, TicketStatus[]> = {
  [TicketStatus.BOOKED]: [TicketStatus.ON_THE_WAY, TicketStatus.CANCELLED],
  [TicketStatus.ON_THE_WAY]: [TicketStatus.AT_TPA, TicketStatus.CANCELLED],
  [TicketStatus.AT_TPA]: [TicketStatus.COMPLETED],
  [TicketStatus.COMPLETED]: [],
  [TicketStatus.CANCELLED]: [],
};

export async function GET(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.PEMANTAU, Role.SUPER_ADMIN]);
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const slotDate = searchParams.get("date") || getJakartaDateIso();

  // Fail-closed: ADMIN_TPS hanya membaca tiket milik TPS-nya sendiri
  const scopeWhere =
    session!.user.role === Role.ADMIN_TPS
      ? { tpsId: session!.user.assignedTpsId ?? "__unassigned__" }
      : {};

  const [ticketsForDate, tpaStatusRaw, slotCountsRaw] = await Promise.all([
    prisma.truckTicket.findMany({
      where: { slotDate, ...scopeWhere },
      include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
      orderBy: [{ slotWindow: "asc" }, { createdAt: "desc" }],
    }),
    prisma.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
    prisma.truckTicket.groupBy({
      by: ["slotWindow"],
      where: { slotDate, status: { not: TicketStatus.CANCELLED } },
      _count: { _all: true },
    }),
  ]);

  const isFallbackDate = ticketsForDate.length === 0;
  const tickets = !isFallbackDate
    ? ticketsForDate
    : await prisma.truckTicket.findMany({
        where: scopeWhere,
        take: 10,
        include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
        orderBy: [{ slotDate: "desc" }, { slotWindow: "asc" }],
      });

  const tpaStatus = tpaStatusRaw
    ? (() => {
        const { qrToken: _omitQr, ...pub } = tpaStatusRaw;
        void _omitQr;
        return pub;
      })()
    : null;

  const slotOccupancy = Object.fromEntries(
    slotCountsRaw.map((row) => [row.slotWindow, row._count._all])
  );

  return NextResponse.json({
    slotDate,
    isFallbackDate,
    tpaStatus,
    slotOccupancy,
    tickets,
  });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const rl = checkRateLimit(`ticket_post:${session!.user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak pemesanan slot. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = createTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data booking truk tidak valid." }, { status: 400 });
  }

  const textErr =
    assertSafeText(parsed.data.driverName, "nama sopir") ||
    assertSafeText(parsed.data.plateNumber, "nomor plat");
  if (textErr) {
    return NextResponse.json({ error: textErr }, { status: 400 });
  }

  if (session!.user.role === Role.ADMIN_TPS) {
    if (!session!.user.assignedTpsId) {
      return NextResponse.json(
        { error: "Akun Admin TPS belum ditautkan ke TPS mana pun." },
        { status: 403 }
      );
    }
    if (parsed.data.tpsId !== session!.user.assignedTpsId) {
      return NextResponse.json(
        { error: "Admin TPS hanya dapat memesan slot truk untuk TPS miliknya." },
        { status: 403 }
      );
    }
  }

  const tps = await prisma.tps.findUnique({ where: { id: parsed.data.tpsId } });
  if (!tps) {
    return NextResponse.json({ error: "TPS tidak ditemukan." }, { status: 404 });
  }

  const ticketCode = `TKT-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const result = await prisma.$transaction(async (tx) => {
    const [tpaStatus, existingCount] = await Promise.all([
      tx.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
      tx.truckTicket.count({
        where: {
          slotDate: parsed.data.slotDate,
          slotWindow: parsed.data.slotWindow,
          status: { not: TicketStatus.CANCELLED },
        },
      }),
    ]);

    const maxSlot = tpaStatus?.maxTrucksPerSlot ?? 4;
    if (existingCount >= maxSlot) {
      return { conflict: true as const, existingCount, maxSlot };
    }

    const ticket = await tx.truckTicket.create({
      data: {
        ticketCode,
        tpsId: tps.id,
        plateNumber: parsed.data.plateNumber.toUpperCase().trim(),
        driverName: parsed.data.driverName.trim(),
        slotDate: parsed.data.slotDate,
        slotWindow: parsed.data.slotWindow,
        estimatedKg: parsed.data.estimatedKg,
        currentLat: tps.lat,
        currentLng: tps.lng,
        createdById: session!.user.id,
        dataSource: DataSource.REAL_OPEN_DATA,
      },
      include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
    });

    return { conflict: false as const, ticket };
  });

  if (result.conflict) {
    return NextResponse.json(
      {
        error: `Slot ${parsed.data.slotWindow} sudah penuh (${result.existingCount}/${result.maxSlot} truk sesuai kondisi TPA saat ini). Pilih slot lain.`,
      },
      { status: 409 }
    );
  }

  return NextResponse.json({ ticket: result.ticket }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.PEMANTAU, Role.SUPER_ADMIN]);
  if (error) return error;

  const rl = checkRateLimit(`ticket_patch:${session!.user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Terlalu banyak pembaruan tiket. Coba lagi dalam ${rl.retryAfterSec} detik.` },
      { status: 429 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = patchTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Status tiket tidak valid." }, { status: 400 });
  }

  const existing = await prisma.truckTicket.findUnique({
    where: { id: parsed.data.id },
    include: { tps: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Tiket tidak ditemukan." }, { status: 404 });
  }

  if (
    session!.user.role === Role.ADMIN_TPS &&
    (!session!.user.assignedTpsId || existing.tpsId !== session!.user.assignedTpsId)
  ) {
    return NextResponse.json(
      { error: "Admin TPS hanya dapat memperbarui tiket milik TPS-nya." },
      { status: 403 }
    );
  }

  if (!ALLOWED_TRANSITIONS[existing.status].includes(parsed.data.status)) {
    return NextResponse.json(
      { error: `Transisi status dari ${existing.status} ke ${parsed.data.status} tidak diizinkan.` },
      { status: 409 }
    );
  }

  // Posisi simulasi truk sepanjang koridor TPS -> TPA Sarimukti
  const tpaLat = -6.8012;
  const tpaLng = 107.3504;
  const progress =
    parsed.data.status === TicketStatus.ON_THE_WAY
      ? 0.52
      : parsed.data.status === TicketStatus.AT_TPA || parsed.data.status === TicketStatus.COMPLETED
        ? 0.98
        : 0;

  const updated = await prisma.truckTicket.update({
    where: { id: parsed.data.id },
    data: {
      status: parsed.data.status,
      currentLat: existing.tps.lat + (tpaLat - existing.tps.lat) * progress,
      currentLng: existing.tps.lng + (tpaLng - existing.tps.lng) * progress,
    },
    include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
  });

  return NextResponse.json({ ticket: updated });
}
