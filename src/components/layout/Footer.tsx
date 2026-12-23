"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Database, ExternalLink, Globe, ShieldCheck } from "lucide-react";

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
    <footer className="surface-dark relative isolate overflow-hidden border-t border-white/15 bg-[#1D5C53] text-white">
      {/* Background Foto Siluet Bandung & Gedung Sate terlihat jernih di paruh bawah (kontras teks tetap WCAG AAA) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/landing-footer-bandung.jpg"
        alt=""
        aria-hidden="true"
        width={1600}
        height={600}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 -z-20 h-full w-full object-cover object-bottom opacity-35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#1D5C53]/92 via-[#1D5C53]/68 to-[#15453E]/48"
      />

      <div className="mx-auto max-w-[1280px] px-4 pt-12 pb-6 sm:px-6 lg:px-8 lg:pt-14">
        {/* Baris Utama Ringkas Persis Referensi High-Fidelity */}
        <div className="grid gap-8 border-b border-white/15 pb-12 md:grid-cols-12 md:items-start">
          {/* Kiri: Logo GeoSirkul Varian Hijau->Putih + Tagline */}
          <div className="space-y-3 md:col-span-4">
            <Link href="/" aria-label="GeoSirkul — Beranda" className="inline-flex min-h-[44px] items-center">
              <Image
                src="/images/logo-geosirkul-white.png"
                alt="GeoSirkul"
                width={176}
                height={60}
                className="h-10 w-auto object-contain sm:h-11"
              />
            </Link>
            <p className="text-sm font-medium text-[#E6F2EF]">
              Bandung Bersih, Masa Depan Bersama.
            </p>
          </div>

          {/* Tengah: 2 Kolom Ringkas Layanan & Kebijakan */}
          <div className="grid grid-cols-2 gap-6 md:col-span-5">
            <nav aria-label="Navigasi layanan" className="space-y-2">
              <h2 className="text-sm font-bold text-white">Layanan</h2>
              <ul className="space-y-1 text-sm text-[#E6F2EF]">
                <li>
                  <Link
                    href="/peta"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Peta
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#kredibilitas-data"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Statistik
                  </Link>
                </li>
                <li>
                  <Link
                    href="/lapor-sampah"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Laporan
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Navigasi kebijakan" className="space-y-2">
              <h2 className="text-sm font-bold text-white">Kebijakan</h2>
              <ul className="space-y-1 text-sm text-[#E6F2EF]">
                <li>
                  <Link
                    href="/privacy"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Kebijakan Privasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Syarat &amp; Ketentuan
                  </Link>
                </li>
                <li>
                  <Link
                    href="/faq"
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Kontak &amp; FAQ
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          {/* Kanan: Tombol Outline Tunggal Transparansi Data Resmi */}
          <div className="md:col-span-3 md:flex md:justify-end">
            <Link
              href="/#kredibilitas-data"
              className="btn-tactile inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/50 bg-[#15453E]/55 px-4 text-xs font-bold text-white hover:border-white hover:bg-[#15453E]/85"
            >
              <span>Transparansi Data Resmi</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Bilah Bawah Copyright + Ikon Portal Data Resmi */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-[#E6F2EF]">
          <p>© 2026 GeoSirkul. Pengelolaan Sampah Bandung Raya.</p>
          <div className="flex items-center gap-2">
            <a
              href="https://opendata.bandung.go.id/pencarian?organization=dinas_lingkungan_hidup"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Data DLH Kota Bandung"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#E6F2EF] transition-colors duration-150 hover:bg-white/15 hover:text-white"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://galura.jabarprov.go.id/dataset/jumlah-ritasi-sampah-masuk-ke-tempat-pembuangan-akhir-sarimukti-area-bandung-raya-berdasarkan-periode-bulan-di-jawa-barat"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Galura Data Jabar TPA Sarimukti"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#E6F2EF] transition-colors duration-150 hover:bg-white/15 hover:text-white"
            >
              <Database className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://sampahnasional.kemenlh.go.id/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="SIPSN Kementerian Lingkungan Hidup RI"
              className="flex h-9 w-9 items-center justify-center rounded-md text-[#E6F2EF] transition-colors duration-150 hover:bg-white/15 hover:text-white"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
