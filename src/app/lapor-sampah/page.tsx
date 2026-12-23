import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { LaporSampahClient } from "@/features/reports/LaporSampahClient";

export const metadata: Metadata = {
  title: "Lapor Sampah",
  description: "Formulir pelaporan titik sampah liar dan sungai Bandung Raya (wajib masuk akun).",
};

export const dynamic = "force-dynamic";

export default async function LaporSampahPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/lapor-sampah");
  }
  const role = session.user.role;
  const allowed = role === Role.WARGA || role === Role.SUPER_ADMIN;

  if (!allowed || !role) {
    return (
      <ForbiddenCard
        isGuest={false}
        userRole={role ?? null}
        requiredRoleLabel="Warga / Super Admin"
        nextPath="/lapor-sampah"
      />
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { userNumber: true, name: true },
  });

  return (
    <DashboardShell
      user={{
        name: dbUser?.name || session.user.name || "Warga",
        email: session.user.email || "",
        role: session.user.role,
      }}
    >
      <div className="mx-auto max-w-3xl">
        <LaporSampahClient
          defaultReporterName={dbUser?.name || session.user.name || ""}
          initialUserNumber={dbUser?.userNumber ?? session.user.userNumber ?? null}
        />
      </div>
    </DashboardShell>
  );
}
