"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useLoginModal } from "@/components/providers/LoginModalContext";

const HIDDEN_PREFIXES = [
  "/peta",
  "/dashboard",
  "/input-data",
  "/cctv",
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
    shortName: "Pemkab Bandung · Satu Data",
    logo: "/images/logos/kab-bandung.png",
    href: "https://satudata.bandungkab.go.id/",
  },
  {
    shortName: "Pemkot Bandung · Open Data",
    logo: "/images/logos/kota-bandung.svg",
    href: "https://opendata.bandung.go.id/",
  },
  {
    shortName: "Pemprov Jabar · Galura Data Jabar",
    logo: "/images/logos/jabar-dlh.svg",
    href: "https://galura.jabarprov.go.id/",
  },
  {
    shortName: "Kementerian LH · SIPSN Nasional",
    logo: "/images/logos/klhk.svg",
    href: "https://sampahnasional.kemenlh.go.id/",
  },
] as const;

export function Footer() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { openLogin } = useLoginModal();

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
    <footer
      className="surface-dark relative overflow-hidden border-t border-white/15 bg-[#1D5C53] text-white"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }}
    >
      <div className="mx-auto max-w-[1280px] px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="grid gap-10 pb-8 lg:grid-cols-12">
          {/* Identitas GeoSirkul & Sinergi Instansi */}
          <div className="space-y-4 lg:col-span-7">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm"
            >
              <Image
                src="/images/geosirkul-logo.jpg"
                alt="GeoSirkul"
                width={132}
                height={45}
                className="h-8 w-auto object-contain"
              />
            </Link>
            <p className="max-w-[56ch] text-sm leading-relaxed text-[#E6F2EF]">
              Platform geospasial terpadu untuk memantau kapasitas TPS secara langsung, mengatur
              rute dan antrean armada menuju TPA, menampung laporan sampah liar warga, serta
              memetakan potensi ekonomi daur ulang di wilayah Kota dan Kabupaten Bandung.
            </p>
            <div className="space-y-2 pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                Sumber &amp; Sinergi Data Resmi
              </p>
              <ul className="flex flex-wrap items-center gap-3">
                {TRANSPARENCY_LINKS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={item.shortName}
                      aria-label={item.shortName}
                      className="group relative flex h-10 w-10 items-center justify-center rounded-full bg-white p-1.5 shadow-sm ring-2 ring-white/25 transition-transform duration-150 hover:scale-105 hover:ring-white/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706] sm:h-12 sm:w-12 sm:p-2"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.logo}
                        alt={item.shortName}
                        className="h-full w-full object-contain"
                      />
                      <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-[#0E2B26] px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
                        {item.shortName}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Navigasi & Kebijakan */}
          <div className="grid grid-cols-1 gap-8 min-[380px]:grid-cols-2 sm:gap-6 lg:col-span-5">
            <nav aria-label="Navigasi layanan" className="space-y-2.5">
              <h2 className="text-sm font-bold text-white">Layanan</h2>
              <ul className="space-y-1.5 text-sm text-[#E6F2EF]">
                <li>
                  <Link href="/peta" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
                    Peta Geospasial
                  </Link>
                </li>
                <li>
                  <Link
                    href="/lapor-sampah"
                    onClick={(e) => {
                      if (!session?.user) {
                        e.preventDefault();
                        openLogin("/lapor-sampah");
                      }
                    }}
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
                    Lapor Sampah
                  </Link>
                </li>
                <li>
                  <Link
                    href="/rekomendasi-ai"
                    onClick={(e) => {
                      if (!session?.user) {
                        e.preventDefault();
                        openLogin("/rekomendasi-ai");
                      }
                    }}
                    className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4"
                  >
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
                  <Link href="/kredibilitas-data" className="inline-flex min-h-[36px] items-center hover:text-white hover:underline underline-offset-4">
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

        {/* Teks besar GEOSIRKUL dengan gradasi pudar ke bawah — aman di layar HP 320px+ */}
        <div className="w-full select-none overflow-hidden pt-2 text-center" aria-hidden="true">
          <p
            className="whitespace-nowrap bg-gradient-to-b from-white/85 via-white/35 to-transparent bg-clip-text font-extrabold tracking-[0.06em] text-transparent sm:tracking-[0.12em]"
            style={{ fontSize: "clamp(2rem, 11vw, 10rem)", lineHeight: 0.94 }}
          >
            GEOSIRKUL
          </p>
        </div>

        {/* Baris paling bawah: Kiri © 2026 GeoSirkul, Kanan deskripsi 2 baris rapi */}
        <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4 text-xs text-[#E6F2EF]/90 sm:flex-row sm:items-end sm:justify-between">
          <p className="font-medium">© 2026 GeoSirkul</p>
          <p className="leading-relaxed sm:text-right">
            Sistem Informasi Geospasial Pengelolaan Sampah
            <br />
            Kota &amp; Kabupaten Bandung
          </p>
        </div>
      </div>
    </footer>
  );
}
