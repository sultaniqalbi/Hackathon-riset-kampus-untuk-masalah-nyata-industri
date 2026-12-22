import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LaporSampahClient } from "@/features/reports/LaporSampahClient";

export const metadata: Metadata = {
  title: "Pelaporan Warga",
  description: "Formulir pelaporan titik sampah liar dan sungai Bandung Raya.",
};

export const dynamic = "force-dynamic";

export default async function PelaporanPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/?login=1&next=/pelaporan");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <LaporSampahClient defaultReporterName={session.user.name || ""} />
    </div>
  );
}
