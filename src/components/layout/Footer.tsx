import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 w-full bg-[#1D5C53] text-[#FFFFFF]">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-3">
        <div>
          <h2 className="text-base font-extrabold">BandungBersih GIS</h2>
          <p className="mt-2 text-sm text-[#E6F2EF]">
            Dashboard Geospasial Pengelolaan Sampah Kota Bandung (32.73) &amp; Kabupaten Bandung (32.04)
            untuk masyarakat, pengelola TPS/TPA, dan pemerintah.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-bold">Navigasi Cepat</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-[#E6F2EF]">
            <li><Link href="/dashboard" className="hover:underline">Dashboard TPS</Link></li>
            <li><Link href="/peta" className="hover:underline">Peta Geospasial &amp; Kontur</Link></li>
            <li><Link href="/marketplace" className="hover:underline">Marketplace Daur Ulang</Link></li>
            <li><Link href="/rekomendasi-ai" className="hover:underline">AI Rekomendasi Daur Ulang</Link></li>
            <li><Link href="/faq" className="hover:underline">Pertanyaan Umum (FAQ)</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-bold">Transparansi Sumber Data</h3>
          <p className="mt-2 text-xs leading-relaxed text-[#E6F2EF]">
            Batas wilayah asli bersumber dari Kepmendagri 2430-2025 &amp; BIG (<code>cahyadsn/wilayah_boundaries</code>, MIT).
            Titik TPS merujuk Open Data Bandung &amp; SIPSN KLHK. Data operasional demo dipisahkan dengan label{" "}
            <strong className="text-[#FFFFFF]">Data Simulasi</strong>.
          </p>
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-xs text-[#E6F2EF]">
        © 2026 BandungBersih GIS — Hackathon Riset Kampus untuk Masalah Nyata Industri
      </div>
    </footer>
  );
}
