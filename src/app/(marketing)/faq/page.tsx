import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";

export const metadata: Metadata = {
  title: "Pertanyaan Umum (FAQ)",
  description:
    "Panduan lengkap penggunaan Dashboard, Peta Geospasial, Pelaporan Warga, Tracking Truk TPA, dan AI Daur Ulang GeoSirkul.",
};

export default function FaqPage() {
  const categories = [...new Set(FAQ_ITEMS.map((i) => i.category))];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div>
        <span className="inline-block rounded-md bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Pusat Bantuan · Panduan GeoSirkul
        </span>
        <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Pertanyaan Umum (FAQ)
        </h1>
        <p className="mt-1 max-w-[60ch] text-sm text-[#4B5E5B]">
          Panduan lengkap penggunaan Dashboard, Peta Geospasial, Pelaporan Warga, Tracking Truk TPA, dan AI Daur Ulang.
        </p>
      </div>

      {categories.map((cat) => (
        <section key={cat} className="space-y-3">
          <h2 className="text-lg font-bold text-[#1D5C53]">{cat}</h2>
          <div className="divide-y divide-[#D1DDD9] overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
            {FAQ_ITEMS.filter((f) => f.category === cat).map((item) => (
              <details key={item.id} className="group">
                <summary className="flex min-h-[56px] list-none items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[#1B2A28] transition-colors hover:bg-[#F9FBF9]">
                  <span>{item.question}</span>
                  <ChevronDown
                    className="h-5 w-5 shrink-0 text-[#1D5C53] transition-transform duration-200 group-open:rotate-180"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </summary>
                <p className="border-t border-[#D1DDD9] bg-[#F9FBF9] px-5 py-4 text-sm leading-relaxed text-[#4B5E5B]">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-[#E6F2EF] p-5">
        <div className="text-sm font-medium text-[#1B2A28]">
          Masih butuh bantuan cepat? Gunakan <strong>Chatbot Asisten</strong> di sudut kanan bawah.
        </div>
        <Link
          href="/peta"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
        >
          Buka Peta Geospasial
        </Link>
      </div>
    </div>
  );
}
