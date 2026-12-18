import { AiRecommenderClient } from "@/features/ai/AiRecommenderClient";

export const dynamic = "force-dynamic";

export default function AiRecommenderPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <div>
        <span className="inline-block rounded-full bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Fitur 8 · AI Rekomendasi Daur Ulang
        </span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#1B2A28]">
          Rekomendasi Produk Olahan &amp; Daur Ulang Sampah
        </h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Input jenis sampah yang dimiliki untuk mendapatkan rekomendasi produk bernilai ekonomi.
          Super Admin dapat melihat confidence score dan metadata model secara lengkap.
        </p>
      </div>

      <AiRecommenderClient />
    </div>
  );
}
