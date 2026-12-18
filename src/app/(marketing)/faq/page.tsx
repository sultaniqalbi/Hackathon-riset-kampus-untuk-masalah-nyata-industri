import Link from "next/link";
import { FAQ_ITEMS } from "@/features/chatbot/faq-data";

export default function FaqPage() {
  const categories = [...new Set(FAQ_ITEMS.map((i) => i.category))];

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div>
        <span className="inline-block rounded-full bg-[#E6F2EF] px-3 py-1 text-xs font-semibold text-[#1D5C53]">
          Pusat Bantuan · FAQ Lengkap
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-[#1B2A28]">Pertanyaan Umum (FAQ)</h1>
        <p className="mt-1 text-sm text-[#4B5E5B]">
          Panduan lengkap penggunaan Dashboard, Peta Geospasial, Ticketing Truk, Marketplace, dan AI Daur Ulang.
        </p>
      </div>

      {categories.map((cat) => (
        <section key={cat} className="space-y-3">
          <h2 className="text-lg font-bold text-[#1D5C53]">{cat}</h2>
          {FAQ_ITEMS.filter((f) => f.category === cat).map((item) => (
            <details
              key={item.id}
              className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 open:border-[#1D5C53]"
            >
              <summary className="cursor-pointer font-semibold text-[#1B2A28]">{item.question}</summary>
              <p className="mt-2.5 border-t border-[#D1DDD9] pt-2.5 text-sm leading-relaxed text-[#4B5E5B]">
                {item.answer}
              </p>
            </details>
          ))}
        </section>
      ))}

      <div className="rounded-xl border border-[#D1DDD9] bg-[#E6F2EF] p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm font-medium text-[#1B2A28]">
          Masih butuh bantuan cepat? Gunakan <strong>Chatbot Asisten</strong> di sudut kanan bawah.
        </div>
        <Link
          href="/dashboard"
          className="rounded-lg bg-[#D97706] px-4 py-2.5 text-sm font-bold text-[#FFFFFF] hover:bg-[#B45309]"
        >
          Ke Dashboard
        </Link>
      </div>
    </div>
  );
}
