"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useReducedMotion } from "framer-motion";
import { ArrowUp, Clock, MapPin, ShieldCheck } from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { ScrollReveal } from "@/components/motion/Primitives";

const NAV_UTAMA = [
  { href: "/peta", label: "Peta Geospasial" },
  { href: "/pelaporan", label: "Pelaporan Warga" },
  { href: "/rekomendasi-ai", label: "AI Daur Ulang" },
  { href: "/dashboard", label: "Dashboard Operasional" },
  { href: "/faq", label: "Pertanyaan Umum (FAQ)" },
];

const NAV_INFO = [
  { href: "/peta?tab=truk", label: "Tracking Truk TPA" },
  { href: "/peta?tab=liar", label: "Peta Sampah Liar" },
  { href: "/privacy", label: "Kebijakan Privasi" },
  { href: "/terms", label: "Ketentuan Layanan" },
];

const HIDDEN_PREFIXES = ["/peta", "/dashboard", "/input-data", "/laporan"];

export function Footer() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const prefersReduced = useReducedMotion();

  const shouldHide =
    pathname.startsWith("/peta") ||
    (Boolean(session?.user) &&
      HIDDEN_PREFIXES.some((prefix) => prefix !== "/peta" && pathname.startsWith(prefix)));

  if (shouldHide) {
    return null;
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
  }

  return (
    <footer className="surface-dark relative isolate mt-16 w-full overflow-hidden border-t border-white/10 bg-[#0E2B26] text-white">
      {/* Foto petugas lapangan selaras warna Deep Civic Pine (#0E2B26) + Ochre di sisi kanan */}
      <img
        src="/images/footer-workers-pine.jpg"
        alt=""
        aria-hidden="true"
        width={1600}
        height={900}
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-right opacity-55 md:w-[72%] lg:w-[64%] lg:opacity-70"
      />
      {/* Gradien horizontal mulus dari solid #0E2B26 di kiri agar informasi & link selalu fokus utama */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-[#0E2B26] via-[#0E2B26]/92 via-[50%] to-[#0E2B26]/35"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-[#0A201C]/85 via-transparent to-[#0E2B26]/55"
      />

      <div className="mx-auto max-w-[1280px] px-5 py-14 sm:px-6 lg:px-8 lg:py-16">
        <ScrollReveal>
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
            {/* Kolom 1: Logo PNG & Deskripsi */}
            <div className="lg:col-span-4 lg:border-r lg:border-white/12 lg:pr-8">
              <BrandMark variant="onDark" className="h-9 w-auto" />
              <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#E6F1EE]">
                Platform informasi geospasial pengelolaan sampah Kota dan Kabupaten Bandung untuk
                warga, pengelola TPS/TPA, serta pemantau lingkungan daerah.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 rounded-md border border-white/15 bg-white/8 px-3 py-2 text-xs text-[#E6F1EE]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                <span>Standar Kontras Tinggi WCAG 2.2 AA</span>
              </div>
            </div>

            {/* Kolom 2: Navigasi Utama */}
            <div className="lg:col-span-3">
              <h2 className="text-base font-bold text-white">Navigasi Utama</h2>
              <div className="mt-2 h-0.5 w-10 rounded-full bg-[#B45309]" aria-hidden="true" />
              <ul className="mt-4 space-y-1 text-sm text-[#E6F1EE]">
                {NAV_UTAMA.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[36px] items-center rounded-md py-1 transition-colors duration-150 hover:text-white hover:underline underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 3: Tautan Sistem & Legal */}
            <div className="lg:col-span-2">
              <h2 className="text-base font-bold text-white">Tautan Cepat</h2>
              <div className="mt-2 h-0.5 w-10 rounded-full bg-[#B45309]" aria-hidden="true" />
              <ul className="mt-4 space-y-1 text-sm text-[#E6F1EE]">
                {NAV_INFO.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-[36px] items-center rounded-md py-1 transition-colors duration-150 hover:text-white hover:underline underline-offset-4"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Kolom 4: Wilayah Layanan & Privasi */}
            <div className="lg:col-span-3">
              <h2 className="text-base font-bold text-white">Wilayah &amp; Privasi</h2>
              <div className="mt-2 h-0.5 w-10 rounded-full bg-[#B45309]" aria-hidden="true" />
              <ul className="mt-4 space-y-3 text-sm text-[#E6F1EE]">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                  <span>Kota Bandung &amp; Kabupaten Bandung, Jawa Barat</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                  <span>Pemantauan TPS &amp; pelaporan aktif 24 jam</span>
                </li>
                <li className="flex items-start gap-2.5 text-xs leading-relaxed text-[#E6F1EE]/90">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#F59E0B]" aria-hidden="true" />
                  <span>
                    Foto laporan warga digunakan khusus untuk verifikasi dan tindak lanjut petugas
                    berwenang.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Bilah Bawah Hak Cipta + Tombol Back-to-Top */}
      <div className="relative border-t border-white/12 bg-[#0A201C]/92">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-5 py-4 text-xs text-[#E6F1EE]/90 sm:px-6 lg:px-8">
          <span>© 2026 GeoSirkul. Hak cipta dilindungi.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white hover:underline underline-offset-4">
              Kebijakan Privasi
            </Link>
            <span aria-hidden="true" className="text-white/30">|</span>
            <Link href="/terms" className="hover:text-white hover:underline underline-offset-4">
              Ketentuan Layanan
            </Link>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Kembali ke atas halaman"
              className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#B45309] text-white shadow-md transition-[transform,background-color] duration-150 hover:bg-[#92400E] active:scale-[0.95]"
            >
              <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
