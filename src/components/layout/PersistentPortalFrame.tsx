"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Role } from "@prisma/client";
import { DashboardShell, PortalShellContext } from "@/components/layout/DashboardShell";

const PORTAL_PREFIXES = [
  "/dashboard",
  "/peta",
  "/input-data",
  "/laporan",
  "/histori-truk",
  "/lapor-sampah",
  "/rekomendasi-ai",
  "/faq",
  "/akun",
];

export function PersistentPortalFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { data: session } = useSession();

  const isPortalRoute = PORTAL_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  const role = session?.user?.role as Role | undefined;

  if (session?.user && role && isPortalRoute) {
    return (
      <DashboardShell
        fullBleed={pathname === "/peta" || pathname.startsWith("/peta/")}
        user={{
          name: session.user.name || "Pengguna",
          email: session.user.email || "",
          role,
        }}
      >
        <PortalShellContext.Provider value={true}>
          {children}
        </PortalShellContext.Provider>
      </DashboardShell>
    );
  }

  return <main id="main-content">{children}</main>;
}
