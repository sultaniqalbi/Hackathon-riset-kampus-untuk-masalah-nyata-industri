import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { DriverQrTrackerClient } from "@/features/truck/DriverQrTrackerClient";

export const metadata: Metadata = {
  title: "Absensi Truk Lokasi TPS/TPA",
  description: "Pencatatan kehadiran armada truk melalui QR statis lokasi TPS/TPA GeoSirkul.",
};

export const dynamic = "force-dynamic";

export default async function DriverQrScanPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cleanToken = decodeURIComponent(token || "").trim();

  const [tps, tpa] = cleanToken
    ? await Promise.all([
        prisma.tps.findUnique({
          where: { qrToken: cleanToken },
          select: {
            code: true,
            name: true,
            address: true,
            lat: true,
            lng: true,
            qrToken: true,
          },
        }),
        prisma.tpaOperationalStatus.findUnique({
          where: { qrToken: cleanToken },
          select: {
            id: true,
            tpaName: true,
            lat: true,
            lng: true,
            qrToken: true,
          },
        }),
      ])
    : [null, null];

  if (!tps && !tpa) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-12">
        <div className="rounded-xl border border-[#B91C1C] bg-white p-6 text-center">
          <h1 className="text-xl font-extrabold text-[#1B2A28]">QR Lokasi Tidak Valid</h1>
          <p className="mt-2 text-sm text-[#4B5E5B]">
            Kode QR ini tidak terdaftar pada lokasi TPS atau TPA GeoSirkul.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#1D5C53] px-4 text-sm font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <DriverQrTrackerClient
      qrToken={cleanToken}
      locationType={tps ? "TPS" : "TPA"}
      locationCode={tps ? tps.code : tpa!.id}
      locationName={tps ? tps.name : tpa!.tpaName}
      locationAddress={tps ? tps.address : "Fasilitas TPA Regional Bandung Raya"}
      targetLat={tps ? tps.lat : tpa!.lat}
      targetLng={tps ? tps.lng : tpa!.lng}
    />
  );
}
