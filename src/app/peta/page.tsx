import { auth } from "@/lib/auth";
import { BandungMapClient } from "@/features/map/BandungMapClient";

export const dynamic = "force-dynamic";

export default async function PetaPage() {
  const session = await auth();

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6">
      <div>
        <span className="inline-block rounded-full bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Fitur 4 · Peta Geospasial MapLibre GL JS (1 Engine Tunggal)
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Peta Geospasial TPS, Kelurahan, Sampah Liar &amp; Tracking Truk
        </h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Highlight resmi Kota Bandung (32.73) &amp; Kabupaten Bandung (32.04), batas 431 kelurahan/desa asli BIG,
          kontur elevasi DEM, serta rekomendasi rute landai menuju TPS/TPA.
        </p>
      </div>

      <BandungMapClient userRole={session?.user?.role ?? null} />
    </div>
  );
}
