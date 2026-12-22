"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShieldCheck } from "lucide-react";

const NAV_UTAMA = [
  { href: "/peta", label: "Peta Geospasial" },
  { href: "/pelaporan", label: "Pelaporan Warga" },
  { href: "/rekomendasi-ai", label: "AI Daur Ulang" },
  { href: "/faq", label: "Pertanyaan Umum (FAQ)" },
];

const NAV_INFO = [
  { href: "/privacy", label: "Kebijakan Privasi" },
  { href: "/terms", label: "Ketentuan Layanan" },
];

const HIDDEN_PREFIXES = ["/peta", "/dashboard", "/input-data", "/laporan"];

export function Footer() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const shouldHide =
    pathname.startsWith("/peta") ||
    (Boolean(session?.user) &&
      HIDDEN_PREFIXES.some((prefix) => prefix !== "/peta" && pathname.startsWith(prefix)));

  if (shouldHide) {
    return null;
  }

  return (
    <footer className="surface-dark mt-16 w-full bg-[#1D5C53] text-white">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
                <Image
                  src="/images/geosirkul-icon.png"
                  alt=""
                  width={32}
                  height={32}
                  className="h-7 w-7 object-contain"
                />
              </span>
              <h2 className="text-lg font-bold tracking-[-0.02em] text-white">
                GeoSirkul
              </h2>
            </div>
            <p className="mt-3 max-w-[38ch] text-sm leading-relaxed text-[#E6F2EF]">
              Sistem informasi geospasial pengelolaan sampah untuk warga, petugas TPS/TPA,
              dan pemerintah di wilayah Kota dan Kabupaten Bandung.
            </p>
            <p className="mt-4 text-xs font-medium text-[#E6F2EF]/90">
              Aksesibilitas: Standar Kontras WCAG 2.2 AA
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white">Navigasi Utama</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#E6F2EF]">
              {NAV_UTAMA.map((item) => (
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
            <h3 className="text-sm font-semibold text-white">Informasi</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#E6F2EF]">
              {NAV_INFO.map((item) => (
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

          <div className="lg:col-span-3">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-[#E6F2EF]" aria-hidden="true" />
              <span>Privasi dan Keamanan Data</span>
            </h3>
            <p className="mt-3 text-xs leading-relaxed text-[#E6F2EF]">
              Seluruh komunikasi dilindungi HTTPS dan kebijakan keamanan peramban. Foto serta
              data pelaporan warga hanya digunakan untuk keperluan tindak lanjut kebersihan
              wilayah oleh petugas berwenang.
            </p>
          </div>
        </div>

        {/* Catatan tahun dan hak cipta wajib di posisi paling bawah */}
        <div className="mt-10 border-t border-white/15 pt-5 text-center text-xs text-[#E6F2EF]/90">
          © 2026 GeoSirkul. Hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}
