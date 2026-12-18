"use client";

import { useState } from "react";
import { Sparkles, Cpu } from "lucide-react";
import { formatRp } from "@/lib/geo/bandung-math";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";

const WASTE_OPTIONS = [
  "Organik",
  "Sisa Makanan",
  "Daun Kering",
  "Plastik",
  "Botol PET",
  "Kresek LDPE",
  "Kertas",
  "Kardus",
  "Logam",
  "Kaleng Aluminium",
  "Kaca",
  "Residu",
];

interface InferenceItem {
  ruleCode: string;
  recommendedProduct: string;
  processSummary: string;
  estimatedValuePerKg: number;
  estimatedTotalRevenueIdr: number;
  marketDemand: string;
  matchedWasteTypes: string[];
  metadata?: {
    confidenceScore: number;
    jaccardOverlap: number;
    cosineSimilarity: number;
    referenceCitation: string;
    sourceUrl: string;
  };
}

interface ModelMeta {
  modelVersion: string;
  algorithm: string;
  datasetSize: number;
  inputFeatures: string[];
  inferenceLatencyMs: number;
  runtimeExternalApi: boolean;
}

export function AiRecommenderClient() {
  const [selected, setSelected] = useState<string[]>(["Organik", "Botol PET"]);
  const [weightKg, setWeightKg] = useState("100");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<InferenceItem[]>([]);
  const [modelMeta, setModelMeta] = useState<ModelMeta | null>(null);
  const [hasRun, setHasRun] = useState(false);

  function toggleWaste(w: string) {
    setSelected((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));
  }

  async function runInference(e: React.FormEvent) {
    e.preventDefault();
    if (selected.length === 0) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasteTypes: selected, weightKg: Number(weightKg) }),
      });
      const data = await res.json();
      setResults(data.recommendations || []);
      setModelMeta(data.modelMeta || null);
      setHasRun(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={runInference} className="space-y-5 rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1B2A28]">Pilih Jenis Sampah yang Dimiliki</h2>
          <DataSourceBadge source="REAL_OPEN_DATA" label="Basis Literatur KLHK / DLH" />
        </div>

        <fieldset>
          <legend className="sr-only">Jenis sampah untuk dianalisis</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
            {WASTE_OPTIONS.map((w) => {
              const checked = selected.includes(w);
              return (
                <label
                  key={w}
                  className={`flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
                    checked
                      ? "border-[#1D5C53] bg-[#E6F2EF] text-[#1D5C53]"
                      : "border-[#D1DDD9] bg-[#FFFFFF] text-[#1B2A28]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleWaste(w)}
                    className="h-4 w-4 accent-[#D97706]"
                  />
                  <span>{w}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-end gap-4">
          <div className="w-56">
            <label htmlFor="ai-weight" className="mb-1 block text-sm font-medium text-[#1B2A28]">
              Estimasi Total Berat (kg)
            </label>
            <input
              id="ai-weight"
              type="number"
              min="1"
              max="100000"
              required
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base tabular-nums"
            />
          </div>

          <button
            type="submit"
            disabled={loading || selected.length === 0}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#B45309] disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{loading ? "Menganalisis..." : "Hasilkan Rekomendasi Produk"}</span>
          </button>
        </div>
      </form>

      {/* Metadata Model ML — Hanya Tampil untuk Super Admin */}
      {modelMeta && (
        <section className="rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-5 text-xs space-y-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D5C53]">
            <Cpu className="h-4 w-4" aria-hidden="true" />
            <span>Metadata Model ML (Khusus Super Admin)</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <div>Versi Model: <strong className="font-mono">{modelMeta.modelVersion}</strong></div>
            <div>Algoritma: <strong>{modelMeta.algorithm}</strong></div>
            <div>Latensi Inferensi: <strong className="tabular-nums">{modelMeta.inferenceLatencyMs} ms</strong></div>
            <div>Ukuran Dataset Aturan: <strong>{modelMeta.datasetSize} aturan literatur</strong></div>
            <div>API Eksternal Runtime: <strong>{modelMeta.runtimeExternalApi ? "Ya" : "Tidak (100% Lokal)"}</strong></div>
            <div>Fitur Input: <strong>{modelMeta.inputFeatures.join(", ")}</strong></div>
          </div>
        </section>
      )}

      {/* Hasil Rekomendasi */}
      {hasRun && (
        <div className="grid gap-4 md:grid-cols-2">
          {results.map((r) => (
            <article key={r.ruleCode} className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-bold text-[#1D5C53]">
                  Permintaan Pasar: {r.marketDemand}
                </span>
                {r.metadata && (
                  <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#B45309]">
                    Confidence: {(r.metadata.confidenceScore * 100).toFixed(1)}%
                  </span>
                )}
              </div>

              <h3 className="text-lg font-extrabold text-[#1B2A28]">{r.recommendedProduct}</h3>
              <p className="text-sm text-[#4B5E5B]">{r.processSummary}</p>

              <div className="flex flex-wrap gap-1.5">
                {r.matchedWasteTypes.map((m) => (
                  <span key={m} className="rounded bg-[#F9FBF9] border border-[#D1DDD9] px-2 py-0.5 text-xs font-medium">
                    Cocok: {m}
                  </span>
                ))}
              </div>

              <div className="rounded-lg bg-[#F9FBF9] border border-[#D1DDD9] p-3 text-xs space-y-1">
                <div>Estimasi Nilai Jual: <strong className="text-[#1D5C53]">{formatRp(r.estimatedValuePerKg)} / kg</strong></div>
                <div>
                  Potensi Nilai Olahan ({weightKg} kg, rendemen 70%):{" "}
                  <strong className="text-[#D97706]">{formatRp(r.estimatedTotalRevenueIdr)}</strong>
                </div>
              </div>

              {r.metadata && (
                <div className="border-t border-[#D1DDD9] pt-2.5 text-[11px] text-[#4B5E5B] space-y-0.5">
                  <div>
                    Cosine: <code>{r.metadata.cosineSimilarity}</code> · Jaccard: <code>{r.metadata.jaccardOverlap}</code>
                  </div>
                  <div>
                    Referensi: <a href={r.metadata.sourceUrl} target="_blank" rel="noreferrer" className="text-[#1D5C53] underline">{r.metadata.referenceCitation}</a>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
