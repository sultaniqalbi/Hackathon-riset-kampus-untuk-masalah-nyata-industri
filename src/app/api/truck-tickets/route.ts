import { DataSource, Role, TicketStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

const createTicketSchema = z.object({
  tpsId: z.string().min(1),
  plateNumber: z.string().min(4).max(20),
  driverName: z.string().min(2).max(80),
  slotDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slotWindow: z.string().min(5).max(20),
  estimatedKg: z.coerce.number().positive().max(25000),
});

const patchTicketSchema = z.object({
  id: z.string().min(1),
  status: z.nativeEnum(TicketStatus),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slotDate = searchParams.get("date") || new Date().toISOString().slice(0, 10);

  const [ticketsForDate, tpaStatus] = await Promise.all([
    prisma.truckTicket.findMany({
      where: { slotDate },
      include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
      orderBy: [{ slotWindow: "asc" }, { createdAt: "desc" }],
    }),
    prisma.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
  ]);

  // Jika tanggal yang dipilih belum ada tiket, tampilkan tiket demo terbaru agar tracking tetap terlihat saat demo
  const tickets =
    ticketsForDate.length > 0
      ? ticketsForDate
      : await prisma.truckTicket.findMany({
          take: 10,
          include: { tps: { select: { code: true, name: true, lat: true, lng: true } } },
          orderBy: [{ slotDate: "desc" }, { slotWindow: "asc" }],
        });

  return NextResponse.json({
    slotDate,
    tpaStatus,
    tickets,
  });
}

export async function POST(req: Request) {
  const { session, error } = await requireApiRole([Role.ADMIN_TPS, Role.SUPER_ADMIN]);
  if (error) return error;

  const body = await req.json().catch(() => null);
  const parsed = createTicketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Data booking truk tidak valid." }, { status: 400 });
  }

  const [tpaStatus, tps, existingCount] = await Promise.all([
    prisma.tpaOperationalStatus.findUnique({ where: { id: "SARIMUKTI" } }),
    prisma.tps.findUnique({ where: { id: parsed.data.tpsId } }),
    prisma.truckTicket.count({
      where: {
        slotDate: parsed.data.slotDate,
        slotWindow: parsed.data.slotWindow,
        status: { not: TicketStatus.CANCELLED },
      },
    }),
  ]);

  if (!tps) {
    return NextResponse.json({ error: "TPS tidak ditemukan." }, { status: 404 });
  }

  const maxSlot = tpaStatus?.maxTrucksPerSlot ?? 4;
  if (existingCount >= maxSlot) {
    return NextResponse.json(
      {
        error: `Slot ${parsed.data.slotWindow} sudah penuh (${existingCount}/${maxSlot} truk sesuai kondisi TPA saat ini). Pilih slot lain.`,
      },
      { status: 409 }
    );
  }

  const ticketCode = `TKT-${Date.now().toString().slice(-6)}`;
  const ticket = await prisma.truckTicket.create({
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

  return NextResponse.json({ ticket }, { status: 201 });
}

export async function PATCH(req: Request) {
  const { error } = await requireApiRole([Role.ADMIN_TPS, Role.PEMANTAU, Role.SUPER_ADMIN]);
  if (error) return error;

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
