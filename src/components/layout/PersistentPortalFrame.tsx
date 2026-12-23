"use client";

import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion, useReducedMotion } from "framer-motion";
import { Role } from "@prisma/client";
import { DashboardShell, PortalShellContext } from "@/components/layout/DashboardShell";
import { EASE_STANDARD } from "@/components/motion/Primitives";

const PORTAL_PREFIXES = [
  "/dashboard",
  "/peta",
  "/input-data",
  "/cctv",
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
  const prefersReduced = useReducedMotion();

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

  return (
    <motion.main
      key={pathname}
      id="main-content"
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReduced ? 0.08 : 0.28, ease: EASE_STANDARD }}
    >
      {children}
    </motion.main>
  );
}
