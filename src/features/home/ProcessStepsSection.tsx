"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { ArrowRight, Camera, ClipboardList, MapPin, Recycle } from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { ScrollReveal } from "@/components/motion/Primitives";

const MAIN_SERVICES = [
  {
    code: "01",
    audience: "Publik & Warga",
    title: "Peta GIS & TPS",
    desc: "Pantau status kapasitas 157 TPS di 431 kelurahan dan temukan titik pembuangan terdekat di sekitarmu.",
    ctaLabel: "Buka peta",
    href: "/peta",
    requiresLogin: false,
    imageSrc: "/images/wf-01-gis-map.jpg",
    imageAlt: "Ilustrasi minimal peta cekungan Bandung Raya dengan sungai dan perbukitan",
    icon: MapPin,
  },
  {
    code: "02",
    audience: "Akun Warga",
    title: "Lapor Sampah Liar",
    desc: "Kirim foto bukti bergeotag titik sampah liar langsung ke antrean petugas wilayah tanpa berbelit.",
    ctaLabel: "Kirim laporan",
    href: "/lapor-sampah",
    requiresLogin: true,
    imageSrc: "/images/wf-03-lapor-warga.jpg",
    imageAlt: "Ilustrasi minimal warga memotret tumpukan sampah di tepi sungai",
    icon: Camera,
  },
  {
    code: "03",
    audience: "Akun Warga",
    title: "AI Daur Ulang",
    desc: "Kenali jenis material rumah tangga dan estimasi nilai ekonomi olahan sampah sebelum dibuang.",
    ctaLabel: "Coba AI",
    href: "/rekomendasi-ai",
    requiresLogin: true,
    imageSrc: "/images/wf-04-ai-daur-ulang.jpg",
    imageAlt: "Ilustrasi minimal pemilahan botol plastik, kardus, dan sampah organik",
    icon: Recycle,
  },
  {
    code: "04",
    audience: "Akun Warga",
    title: "Pantau Status Laporan",
    desc: "Cek perkembangan laporan sampah liarmu dari menunggu hingga ditangani langsung di dashboard pribadi.",
    ctaLabel: "Lihat dashboard",
    href: "/dashboard",
    requiresLogin: true,
    imageSrc: "/images/card-04-daur-ulang.jpg",
    imageAlt: "Ilustrasi minimal dasbor pemantauan dan pemilahan sampah warga",
    icon: ClipboardList,
  },
] as const;

export function ProcessStepsSection() {
  const { openLogin } = useLoginModal();
  const { data: session } = useSession();

  return (
    <section
      id="panduan"
      aria-labelledby="panduan-heading"
      className="border-t border-[#D1DDD9] bg-white py-14 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* Header Editorial Rata Kiri — Seragam dengan Bagian Sebelumnya */}
        <ScrollReveal className="border-b border-[#D1DDD9] pb-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#1D5C53]">Layanan utama GeoSirkul</p>
            <h2 id="panduan-heading" className="section-title mt-1.5 text-[#1B2A28]">
              Empat fitur inti pengelolaan sampah Bandung Raya
            </h2>
          </div>
        </ScrollReveal>

        {/* 4 Kartu Bersih Tanpa Overlay Gelap — Ilustrasi + Keterangan Selalu Terbaca */}
        <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {MAIN_SERVICES.map((item) => {
            const Icon = item.icon;
            const isPublicLink = !item.requiresLogin || Boolean(session?.user);

            const inner = (
              <>
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#D1DDD9] bg-[#E6F2EF]">
                  <Image
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#1D5C53]">{item.audience}</span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53] transition-colors duration-200 group-hover:bg-[#1D5C53] group-hover:text-white">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-bold leading-snug text-[#1B2A28]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-relaxed text-[#4B5E5B]">{item.desc}</p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1D5C53] transition-colors duration-150 group-hover:text-[#15453E]">
                    <span>{item.ctaLabel}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </>
            );

            return (
              <li key={item.code}>
                {isPublicLink ? (
                  <Link
                    href={item.href}
                    className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] transition-[transform,border-color,box-shadow,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[#1D5C53] hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53]"
                  >
                    {inner}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => openLogin(item.href)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] text-left transition-[transform,border-color,box-shadow,background-color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-[#1D5C53] hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D5C53]"
                  >
                    {inner}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
