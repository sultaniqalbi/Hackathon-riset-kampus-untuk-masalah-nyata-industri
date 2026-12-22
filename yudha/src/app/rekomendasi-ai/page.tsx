import type { Metadata } from "next";
import { AiRecommenderClient } from "@/features/ai/AiRecommenderClient";

export const metadata: Metadata = {
  title: "AI Rekomendasi Daur Ulang",
};

export const dynamic = "force-dynamic";

export default function AiRecommenderPage() {
  return (
    <div className="mx-auto max-w-[1280px] space-y-6 px-5 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="border-b border-[#CBD7D3] pb-5">
        <h1 className="section-title text-balance text-[#142220]">
          Studio pemindai &amp; rekomendasi daur ulang sampah
        </h1>
        <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-[#485B57]">
          Pindai foto tumpukan atau pilih kategori material untuk melihat komposisi sampah,
          estimasi pengalihan dari TPA, dan produk olahan bernilai ekonomi.
        </p>
      </header>

      <AiRecommenderClient />
    </div>
  );
}
