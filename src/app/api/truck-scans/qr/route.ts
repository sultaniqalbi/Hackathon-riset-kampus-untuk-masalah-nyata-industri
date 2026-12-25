import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { requireApiRole } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { session, error } = await requireApiRole([
    Role.ADMIN_TPS,
    Role.PEMANTAU,
    Role.SUPER_ADMIN,
  ]);
  if (error || !session) return error!;

  const { searchParams, origin } = new URL(req.url);
  const token = (searchParams.get("token") || "").trim();
  if (!token) {
    return NextResponse.json({ error: "Token QR wajib diisi." }, { status: 400 });
  }

  const [tps, tpa] = await Promise.all([
    prisma.tps.findUnique({
      where: { qrToken: token },
      select: { id: true, code: true, name: true },
    }),
    prisma.tpaOperationalStatus.findUnique({
      where: { qrToken: token },
      select: { id: true, tpaName: true },
    }),
  ]);

  if (!tps && !tpa) {
    return NextResponse.json({ error: "Lokasi QR tidak ditemukan." }, { status: 404 });
  }

  if (session.user.role === Role.ADMIN_TPS && (!tps || tps.id !== session.user.assignedTpsId)) {
    return NextResponse.json(
      { error: "Admin TPS hanya dapat mengunduh QR TPS miliknya." },
      { status: 403 }
    );
  }

  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();
  const baseUrl =
    configuredUrl || (process.env.NODE_ENV === "production" ? "https://geosirkul.web.id" : origin);
  const scanUrl = `${baseUrl.replace(/\/$/, "")}/lacak-truk/${encodeURIComponent(token)}`;
  const svg = await QRCode.toString(scanUrl, {
    type: "svg",
    margin: 2,
    width: 280,
    errorCorrectionLevel: "M",
    color: { dark: "#1B2A28", light: "#FFFFFF" },
  });

  return new NextResponse(svg, {
    status: 200,
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
