import Link from "next/link";

const NAV_OPERASI = [
  { href: "/peta", label: "Peta Geospasial & Kontur" },
  { href: "/dashboard", label: "Dashboard TPS" },
  { href: "/laporan", label: "Laporan & Ekspor Data" },
  { href: "/lapor-sampah", label: "Lapor Sampah Warga" },
];

const NAV_EKOSISTEM = [
  { href: "/marketplace", label: "Marketplace Daur Ulang" },
  { href: "/rekomendasi-ai", label: "AI Rekomendasi Daur Ulang" },
  { href: "/faq", label: "Pertanyaan Umum" },
  { href: "/privacy", label: "Kebijakan Privasi" },
  { href: "/terms", label: "Ketentuan Layanan" },
];

export function Footer() {
  return (
    <footer className="mt-16 w-full overflow-hidden bg-[#1D5C53] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="text-lg font-bold tracking-[-0.02em] text-white">
              GeoSirkul
            </h2>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#E6F2EF]">
              Sistem informasi geospasial pengelolaan sampah untuk warga, petugas TPS/TPA,
              dan pemantau dinas lingkungan hidup di wilayah Bandung Raya.
            </p>
            <p className="mt-4 text-xs font-medium tabular-nums text-[#E6F2EF]/90">
              Kota Bandung (32.73) · Kabupaten Bandung (32.04)
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Peta &amp; Operasi</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#E6F2EF]">
              {NAV_OPERASI.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 transition-colors hover:text-white hover:underline underline-offset-4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white">Ekosistem</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#E6F2EF]">
              {NAV_EKOSISTEM.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-block py-0.5 transition-colors hover:text-white hover:underline underline-offset-4"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold text-white">Transparansi Sumber Data</h3>
            <p className="mt-3 text-xs leading-relaxed text-[#E6F2EF]">
              Batas wilayah asli bersumber dari Kepmendagri 2430-2025 &amp; BIG (
              <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-[11px] text-white">
                cahyadsn/wilayah_boundaries
              </code>
              , MIT). Titik TPS merujuk Open Data Bandung &amp; SIPSN KLHK. Data operasional
              demo dipisahkan dengan label{" "}
              <strong className="font-semibold text-white">Data Simulasi</strong>.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/15 pt-5 text-xs text-[#E6F2EF] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GeoSirkul — Platform Geospasial Pengelolaan Sampah Bandung Raya</p>
          <p className="text-[#E6F2EF]/85">Standar Kontras WCAG 2.2 AA · Satu Fitur Satu Tampilan</p>
        </div>
      </div>

      {/* Subtle oversized editorial watermark anchored flush at the bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none overflow-hidden px-4 pt-1"
      >
        <p className="mx-auto max-w-7xl translate-y-[12%] text-center text-[clamp(2.5rem,10.5vw,9rem)] font-bold leading-[0.82] tracking-[-0.04em] text-white/[0.08]">
          GeoSirkul
        </p>
      </div>
    </footer>
  );
}
