import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { TruckHistoryClient } from "@/features/truck/TruckHistoryClient";

export const metadata: Metadata = {
  title: "Histori Scan & QR Truk",
  description:
    "Log akumulatif absensi sopir truk, status otomatis Sedang Perjalanan (30 menit), dan QR statis permanen per lokasi TPS/TPA.",
};

export const dynamic = "force-dynamic";

export default async function HistoriTrukPage() {
  const session = await auth();
  const role = session?.user?.role;
  const allowed =
    Boolean(session?.user) &&
    (role === Role.ADMIN_TPS || role === Role.PEMANTAU || role === Role.SUPER_ADMIN);

  if (!allowed || !session?.user || !role) {
    return (
      <ForbiddenCard
        isGuest={!session?.user}
        userRole={role ?? null}
        requiredRoleLabel="Admin TPS / Pemantau DLH / Super Admin"
        nextPath="/histori-truk"
      />
    );
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Petugas",
        email: session.user.email || "",
        role,
      }}
    >
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] lg:text-3xl">
            Histori Scan Truk &amp; QR Statis Lokasi
          </h1>
          <p className="text-sm text-[#4B5E5B]">
            Setiap lokasi TPS/TPA memiliki 1 QR permanen (validasi GPS radius 500 meter). Status
            truk otomatis berubah menjadi <strong className="text-[#1B2A28]">Sedang Perjalanan</strong>{" "}
            30 menit setelah scan terakhir tercatat.
          </p>
        </div>

        <TruckHistoryClient />
      </div>
    </DashboardShell>
  );
}
