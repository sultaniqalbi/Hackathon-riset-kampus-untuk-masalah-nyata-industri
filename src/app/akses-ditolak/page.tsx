import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { ForbiddenCard } from "@/components/status/ForbiddenCard";

export const metadata: Metadata = {
  title: "403 Akses Ditolak",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AksesDitolakPage() {
  const session = await auth();
  return (
    <ForbiddenCard
      isGuest={!session?.user}
      userRole={session?.user?.role ?? null}
      requiredRoleLabel="Administrator / Petugas Resmi"
    />
  );
}
