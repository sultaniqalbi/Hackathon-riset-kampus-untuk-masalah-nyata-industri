"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ExternalLink } from "lucide-react";

const HIDDEN_PREFIXES = [
  "/peta",
  "/dashboard",
  "/input-data",
  "/laporan",
  "/histori-truk",
  "/lacak-truk",
  "/lapor-sampah",
  "/rekomendasi-ai",
  "/faq",
  "/akun",
];

const TRANSPARENCY_LINKS = [
  {
    label: "Galura Data Jabar (Ritasi & Tonase Sarimukti)",
    href: "https://galura.jabarprov.go.id/dataset/jumlah-ritasi-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat",
  },
  {
    label: "Open Data DLH Kota Bandung (2017–2025)",
    href: "https://opendata.bandung.go.id/pencarian?organization=dinas_lingkungan_hidup",
  },
  {
    label: "Satu Data DLH Kab. Bandung (2021–2025)",
    href: "https://satudata.bandungkab.go.id/dataset/DLH/sampah-yang-dikelola",
  },
  {
    label: "SIPSN Kementerian Lingkungan Hidup RI",
    href: "https://sampahnasional.kemenlh.go.id/",
  },
] as const;

export function Footer() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const shouldHide =
    pathname.startsWith("/peta") ||
    pathname.startsWith("/lacak-truk") ||
    (Boolean(session?.user) &&
      HIDDEN_PREFIXES.some(
        (prefix) => prefix !== "/peta" && prefix !== "/lacak-truk" && pathname.startsWith(prefix)
      ));

  if (shouldHide) {
    return null;
  }

  return (
    <footer className="surface-dark border-t border-white/15 bg-[#1D5C53] text-white">
      <div className="mx-auto max-w-[1280px] px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/15 pb-10 lg:grid-cols-12">
          {/* Transparansi Sumber Data */}
          <div className="space-y-3 lg:col-span-7">
            <h2 className="text-sm font-bold tracking-tight text-white">
              Transparansi Sumber Data Resmi
            </h2>
            <p className="max-w-[58ch] text-sm leading-relaxed text-[#E6F2EF]">
              Seluruh batas 431 kelurahan/desa, 157 titik TPS, 2 TPA regional, serta statistik
              timbulan dan ritasi Bandung Raya bersumber dari dataset terbuka pemerintah daerah,
              BIG/Kemendagri 2025, dan riset lapangan TPS 3R.
            </p>
            <ul className="grid gap-1.5 pt-1 sm:grid-cols-2">
              {TRANSPARENCY_LINKS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#E6F2EF] underline-offset-4 transition-colors duration-150 hover:text-white hover:underline"
                  >
                    <span>{item.label}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigasi & Kebijakan */}
          <div className="grid grid-cols-2 gap-6 lg:col-span-5">
            <nav aria-label="Navigasi layanan" className="space-y-2.5">
              <h2 className="text-sm font-bold text-white">Layanan</h2>
              <ul className="space-y-1.5 text-sm text-[#E6F2EF]">
                <li>
                  <Link href="/peta" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Peta Geospasial
                  </Link>
                </li>
                <li>
                  <Link href="/lapor-sampah" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Lapor Sampah
                  </Link>
                </li>
                <li>
                  <Link href="/rekomendasi-ai" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    AI Daur Ulang
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    FAQ
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Navigasi kebijakan" className="space-y-2.5">
              <h2 className="text-sm font-bold text-white">Kebijakan &amp; Arsip</h2>
              <ul className="space-y-1.5 text-sm text-[#E6F2EF]">
                <li>
                  <Link href="/#tentang-kami" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Tentang Kami
                  </Link>
                </li>
                <li>
                  <Link href="/#kredibilitas-data" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Kredibilitas Data
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Privasi dan Keamanan Data
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Ketentuan Layanan
                  </Link>
                </li>
              </ul>
            </nav>
          </div>
        </div>

        {/* Teks bold besar GEOSIRKUL putih di tengah bawah (tanpa gambar logo) */}
        <div className="pt-8 text-center">
          <p
            aria-label="GeoSirkul"
            className="select-none font-extrabold tracking-[-0.03em] text-white"
            style={{ fontSize: "clamp(2.5rem, 8.5vw, 5.75rem)", lineHeight: 1 }}
          >
            GEOSIRKUL
          </p>
          <p className="mt-4 text-xs text-[#E6F2EF]">
            © 2026 GeoSirkul · Sistem Informasi Geospasial Pengelolaan Sampah Kota &amp; Kabupaten Bandung (32.73 &amp; 32.04)
          </p>
        </div>
      </div>
    </footer>
  );
}
