import type { Metadata } from "next";
import Link from "next/link";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { InputDataClient } from "@/features/input-data/InputDataClient";

export const metadata: Metadata = {
  title: "Input Data Setoran",
};

export const dynamic = "force-dynamic";

export default async function InputDataPage({
  searchParams,
}: {
  searchParams: Promise<{ tps?: string }>;
}) {
  const [session, sp] = await Promise.all([auth(), searchParams]);
  const role = session?.user?.role;
  const allowed = !!session?.user && (role === Role.ADMIN_TPS || role === Role.SUPER_ADMIN);

  if (!allowed || !session?.user || !role) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-16">
        <div className="rounded-xl border border-[#CBD7D3] bg-white p-8 text-center">
          <h1 className="text-2xl font-bold text-[#142220]">Akses Khusus Admin TPS &amp; Super Admin</h1>
          <p className="mt-2 text-sm text-[#485B57]">
            Halaman input setoran harian dan unggah CSV hanya dapat diakses oleh petugas TPS yang terverifikasi.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/?login=1&next=/input-data"
              className="inline-flex min-h-[48px] items-center rounded-md bg-[#B45309] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#92400E]"
            >
              Masuk sebagai Admin TPS
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex min-h-[48px] items-center rounded-md border border-[#CBD7D3] bg-white px-5 py-2.5 text-sm font-semibold text-[#142220] hover:border-[#165249] hover:bg-[#E6F1EE]"
            >
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tpsList = await prisma.tps.findMany({
    orderBy: { code: "asc" },
    select: { id: true, code: true, name: true, kecamatan: true },
  });
  const assigned = tpsList.find((t) => t.id === session?.user?.assignedTpsId);
  const lockedTpsCode = role === Role.ADMIN_TPS && assigned ? assigned.code : null;
  const visibleTpsList = lockedTpsCode ? tpsList.filter((t) => t.code === lockedTpsCode) : tpsList;
  const requestedTpsCode = sp.tps
    ? visibleTpsList.find((t) => t.code.toUpperCase() === sp.tps!.trim().toUpperCase())?.code
    : undefined;

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Admin TPS",
        email: session.user.email || "",
        role,
      }}
    >
      <div className="space-y-6">
        <div className="border-b border-[#CBD7D3] pb-4">
          <h1 className="section-title text-balance text-[#142220]">
            Input setoran sampah harian dan impor CSV
          </h1>
          <p className="mt-1.5 max-w-[64ch] text-sm text-[#485B57]">
            Setiap setoran yang dicatat langsung memperbarui volume terkini TPS pada Dashboard dan Peta Geospasial.
          </p>
        </div>

        <InputDataClient
          tpsList={visibleTpsList}
          defaultTpsCode={lockedTpsCode ?? requestedTpsCode ?? assigned?.code ?? visibleTpsList[0]?.code ?? "TU001"}
          lockedTpsCode={lockedTpsCode}
        />
      </div>
    </DashboardShell>
  );
}
