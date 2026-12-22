import type { Metadata } from "next";
import { LaporSampahClient } from "@/features/reports/LaporSampahClient";

export const metadata: Metadata = {
  title: "Pelaporan Warga",
  description: "Formulir pelaporan titik sampah liar dan sungai Bandung Raya tanpa login.",
};

export const dynamic = "force-dynamic";

export default function PelaporanPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-8 sm:px-6 lg:py-10">
      <LaporSampahClient />
    </div>
  );
}
