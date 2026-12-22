import type { Metadata } from "next";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";
import { HoverFaqList } from "@/features/home/HoverFaqList";
import { DataSourceTag } from "@/components/ui/DataSourceTag";

export const metadata: Metadata = {
  title: "Pertanyaan Umum (FAQ)",
  description:
    "Panduan lengkap penggunaan Dashboard, Peta Geospasial, Pelaporan Warga, QR Truk, dan AI Daur Ulang GeoSirkul.",
};

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const session = await auth();
  const categories = [...new Set(FAQ_ITEMS.map((i) => i.category))];

  const content = (
    <div className={session?.user ? "space-y-8" : "mx-auto max-w-[1040px] space-y-10 px-4 py-10 sm:px-6 lg:py-14"}>
      <header className="space-y-3 border-b border-[#D1DDD9] pb-6">
        <p className="text-xs font-semibold text-[#1D5C53]">Pusat Bantuan &amp; FAQ</p>
        <h1 className="section-title text-[#1B2A28]">
          Pertanyaan yang Sering Diajukan
        </h1>
        <p className="max-w-[65ch] text-sm leading-relaxed text-[#4B5E5B]">
          Panduan lengkap penggunaan Peta Geospasial, Lapor Sampah (kuota 5/hari per akun), AI Daur
          Ulang (unlimited), dan pencatatan armada GeoSirkul.
        </p>
        <DataSourceTag
          source="Dokumentasi Operasional GeoSirkul Bandung Raya"
          date="2026"
          kind="REAL_OPEN_DATA"
        />
      </header>

      <div className="space-y-8">
        {categories.map((cat) => (
          <section key={cat} className="space-y-3">
            <h2 className="text-lg font-extrabold tracking-tight text-[#1B2A28]">{cat}</h2>
            <HoverFaqList items={FAQ_ITEMS.filter((f) => f.category === cat)} />
          </section>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#D1DDD9] bg-white p-6">
        <div>
          <h2 className="text-base font-bold text-[#1B2A28]">Masih butuh panduan langsung?</h2>
          <p className="mt-0.5 text-sm text-[#4B5E5B]">
            Buka peta geospasial atau gunakan tombol Bantuan di pojok kanan bawah layar.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/peta"
            className="btn-tactile inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
          >
            Buka Peta Geospasial
          </Link>
          <Link
            href="/lapor-sampah"
            className="btn-tactile inline-flex min-h-[44px] items-center rounded-lg border border-[#1D5C53] bg-white px-5 text-sm font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
          >
            Lapor Sampah
          </Link>
        </div>
      </div>
    </div>
  );

  if (session?.user) {
    return (
      <DashboardShell
        user={{
          name: session.user.name || "Pengguna",
          email: session.user.email || "",
          role: session.user.role,
        }}
      >
        {content}
      </DashboardShell>
    );
  }

  return content;
}
