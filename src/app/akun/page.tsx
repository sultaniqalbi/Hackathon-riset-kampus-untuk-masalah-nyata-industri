import type { Metadata } from "next";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";
import { AccountProfileClient } from "@/features/account/AccountProfileClient";

export const metadata: Metadata = {
  title: "Akun Saya",
};

export const dynamic = "force-dynamic";

export default async function AkunSayaPage() {
  const session = await auth();
  const role = session?.user?.role;
  const allowed =
    Boolean(session?.user) &&
    (role === Role.WARGA || role === Role.ADMIN_TPS || role === Role.PEMANTAU);

  if (!allowed || !session?.user || !role) {
    return (
      <ForbiddenCard
        isGuest={!session?.user}
        userRole={role ?? null}
        requiredRoleLabel="Warga / Admin TPS / Pemerintah (DLH)"
        nextPath="/akun"
      />
    );
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      role: true,
      userNumber: true,
      passwordHash: true,
      assignedTps: { select: { code: true, name: true } },
    },
  });

  if (!dbUser) {
    return (
      <ForbiddenCard
        isGuest={false}
        userRole={role}
        requiredRoleLabel="Warga / Admin TPS / Pemerintah (DLH)"
      />
    );
  }

  return (
    <DashboardShell
      user={{
        name: dbUser.name,
        email: dbUser.email,
        role: dbUser.role,
      }}
    >
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] lg:text-3xl">
            Akun Saya
          </h1>
          <p className="text-sm text-[#4B5E5B]">
            Kelola nama tampilan dan kata sandi akun GeoSirkul Anda.
          </p>
        </div>

        <AccountProfileClient
          initialName={dbUser.name}
          email={dbUser.email}
          role={dbUser.role}
          userNumber={dbUser.userNumber}
          hasPassword={Boolean(dbUser.passwordHash)}
          assignedTpsLabel={
            dbUser.assignedTps ? `${dbUser.assignedTps.code} — ${dbUser.assignedTps.name}` : null
          }
        />
      </div>
    </DashboardShell>
  );
}
