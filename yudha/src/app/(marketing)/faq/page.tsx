import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";

export const metadata: Metadata = {
  title: "Pertanyaan Umum (FAQ)",
  description:
    "Panduan lengkap penggunaan Dashboard, Peta Geospasial, Pelaporan Warga, Tracking Truk TPA, dan AI Daur Ulang GeoSirkul.",
};

function slugifyCategory(cat: string) {
  return cat
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function FaqPage() {
  const categories = [...new Set(FAQ_ITEMS.map((i) => i.category))];

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-5 py-8 sm:px-6 lg:py-12">
      <header className="space-y-4 border-b border-[#CBD7D3] pb-6">
        <div>
          <h1 className="section-title text-balance text-[#142220]">
            Pertanyaan umum dan panduan penggunaan
          </h1>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#485B57]">
            Panduan penggunaan Dashboard, Peta Geospasial, Pelaporan Warga, Tracking Truk TPA, dan
            AI Daur Ulang pada GeoSirkul.
          </p>
        </div>

        {/* Tautan langsung ke topik (Recraft.site) */}
        <nav aria-label="Kategori FAQ" className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <a
              key={cat}
              href={`#${slugifyCategory(cat)}`}
              className="inline-flex min-h-[40px] items-center rounded-md border border-[#CBD7D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#165249] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
            >
              {cat}
            </a>
          ))}
        </nav>
      </header>

      <div className="space-y-10">
        {categories.map((cat) => {
          const sectionId = slugifyCategory(cat);
          return (
            <section key={cat} id={sectionId} aria-labelledby={`${sectionId}-heading`}>
              <h2
                id={`${sectionId}-heading`}
                tabIndex={-1}
                className="text-lg font-bold text-[#165249]"
              >
                {cat}
              </h2>
              <div className="mt-3 divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
                {FAQ_ITEMS.filter((f) => f.category === cat).map((item) => (
                  <details key={item.id} className="group">
                    <summary className="grid min-h-[56px] list-none grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4 text-left text-base font-semibold text-[#142220] transition-colors duration-150 hover:text-[#165249]">
                      <span>{item.question}</span>
                      <ChevronDown
                        className="h-5 w-5 shrink-0 text-[#165249] transition-transform duration-150 group-open:rotate-180"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </summary>
                    <p className="max-w-[68ch] pb-5 text-sm leading-relaxed text-[#485B57]">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#CBD7D3] pt-6">
        <p className="text-sm text-[#485B57]">
          Butuh pencarian cepat? Buka <strong className="text-[#142220]">Bantuan</strong> di sudut
          kanan bawah layar.
        </p>
        <Link
          href="/peta"
          className="inline-flex min-h-[44px] items-center rounded-md bg-[#B45309] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
        >
          Buka Peta Geospasial
        </Link>
      </div>
    </div>
  );
}
