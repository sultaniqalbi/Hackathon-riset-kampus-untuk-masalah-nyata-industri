import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { AiRecommenderClient } from "@/features/ai/AiRecommenderClient";

export const metadata: Metadata = {
  title: "AI Rekomendasi Daur Ulang",
  description:
    "Klasifikasi sampah lokal dan rekomendasi produk olahan bernilai ekonomi berbasis pedoman KLHK & Bank Sampah.",
};

export const dynamic = "force-dynamic";

export default async function AiRecommenderPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/rekomendasi-ai");
  }
  const role = session.user.role;
  const allowed = role === Role.WARGA || role === Role.SUPER_ADMIN;

  if (!allowed || !role) {
    return (
      <ForbiddenCard
        isGuest={false}
        userRole={role ?? null}
        requiredRoleLabel="Warga / Super Admin"
        nextPath="/rekomendasi-ai"
      />
    );
  }

  return (
    <DashboardShell
      user={{
        name: session.user.name || "Pengguna",
        email: session.user.email || "",
        role: session.user.role,
      }}
    >
      <div className="space-y-6">
        <div className="space-y-2 border-b border-[#D1DDD9] pb-5">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
            AI Deteksi &amp; Rekomendasi Daur Ulang
          </h1>
          <p className="max-w-[65ch] text-sm leading-relaxed text-[#4B5E5B]">
            Unggah foto atau centang jenis sampah untuk mendapatkan rekomendasi produk olahan lokal
            beserta perkiraan nilai ekonominya.
          </p>
        </div>

        <AiRecommenderClient />
      </div>
    </DashboardShell>
  );
}
