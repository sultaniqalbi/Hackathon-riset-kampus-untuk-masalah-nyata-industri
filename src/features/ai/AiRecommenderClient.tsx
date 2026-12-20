"use client";

import { useState } from "react";
import { Sparkles, Cpu, AlertCircle } from "lucide-react";
import { formatRp } from "@/lib/geo/bandung-math";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";
import { Skeleton } from "@/components/ui/Skeleton";
import { MorphButton, StaggerGroup, StaggerItem } from "@/components/motion/Primitives";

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
  const [inferredWeightKg, setInferredWeightKg] = useState("100");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
    setErrorMsg(null);
    const snapshotWeight = weightKg;
    try {
      const res = await fetch("/api/ai-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasteTypes: selected, weightKg: Number(snapshotWeight) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menjalankan analisis rekomendasi daur ulang.");
        return;
      }
      setInferredWeightKg(snapshotWeight);
      setResults(data.recommendations || []);
      setModelMeta(data.modelMeta || null);
      setHasRun(true);
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server. Coba lagi sesaat lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={runInference} className="space-y-5 rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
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
                  className={`flex min-h-[46px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-colors ${
                    checked
                      ? "border-[#1D5C53] bg-[#E6F2EF] text-[#1D5C53]"
                      : "border-[#D1DDD9] bg-[#FFFFFF] text-[#1B2A28] hover:border-[#9EB5AE]"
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

          <MorphButton
            type="submit"
            disabled={selected.length === 0}
            state={loading ? "loading" : "idle"}
            idleLabel={
              <>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Hasilkan Rekomendasi Produk</span>
              </>
            }
            loadingLabel="Menganalisis..."
          />
        </div>
      </form>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
        >
          <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Skeleton saat inferensi berjalan */}
      {loading && (
        <div className="grid gap-4 md:grid-cols-2" aria-busy="true" aria-label="Menghitung rekomendasi">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 space-y-3">
              <div className="flex justify-between">
                <Skeleton className="h-5 w-36 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-16 w-full rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Panduan awal sebelum inferensi pertama */}
      {!hasRun && !loading && (
        <div className="rounded-xl border border-dashed border-[#D1DDD9] bg-[#FFFFFF] p-6 text-center text-sm text-[#4B5E5B]">
          Pilih satu atau beberapa kategori sampah di atas, masukkan perkiraan berat, lalu klik{" "}
          <strong className="text-[#1B2A28]">Hasilkan Rekomendasi Produk</strong> untuk melihat
          estimasi produk olahan dan potensi nilai ekonominya.
        </div>
      )}

      {/* Metadata Model ML — Hanya Tampil untuk Super Admin */}
      {!loading && modelMeta && (
        <section className="space-y-2 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-5 text-xs">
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
      {!loading && hasRun && results.length === 0 && (
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-8 text-center text-sm text-[#4B5E5B]">
          Belum ada rekomendasi olahan yang cocok untuk kombinasi sampah tersebut. Coba tambahkan kategori lain.
        </div>
      )}

      {!loading && hasRun && results.length > 0 && (
        <StaggerGroup className="grid gap-4 md:grid-cols-2">
          {results.map((r) => (
            <StaggerItem
              key={r.ruleCode}
              className="space-y-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-bold text-[#1D5C53]">
                  Permintaan Pasar: {r.marketDemand}
                </span>
                {r.metadata && (
                  <span className="rounded-md bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold tabular-nums text-[#B45309]">
                    Confidence: {(r.metadata.confidenceScore * 100).toFixed(1)}%
                  </span>
                )}
              </div>

              <h3 className="text-lg font-extrabold text-[#1B2A28]">{r.recommendedProduct}</h3>
              <p className="text-sm leading-relaxed text-[#4B5E5B]">{r.processSummary}</p>

              <div className="flex flex-wrap gap-1.5">
                {r.matchedWasteTypes.map((m) => (
                  <span key={m} className="rounded border border-[#D1DDD9] bg-[#F9FBF9] px-2 py-0.5 text-xs font-medium">
                    Cocok: {m}
                  </span>
                ))}
              </div>

              <div className="space-y-1 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3 text-xs">
                <div>
                  Estimasi Nilai Jual:{" "}
                  <strong className="tabular-nums text-[#1D5C53]">{formatRp(r.estimatedValuePerKg)} / kg</strong>
                </div>
                <div>
                  Potensi Nilai Olahan ({inferredWeightKg} kg, rendemen 70%):{" "}
                  <strong className="tabular-nums text-[#D97706]">{formatRp(r.estimatedTotalRevenueIdr)}</strong>
                </div>
              </div>

              {r.metadata && (
                <div className="space-y-0.5 border-t border-[#D1DDD9] pt-2.5 text-[11px] text-[#4B5E5B]">
                  <div>
                    Cosine: <code>{r.metadata.cosineSimilarity}</code> · Jaccard: <code>{r.metadata.jaccardOverlap}</code>
                  </div>
                  <div>
                    Referensi:{" "}
                    <a href={r.metadata.sourceUrl} target="_blank" rel="noreferrer" className="text-[#1D5C53] underline">
                      {r.metadata.referenceCitation}
                    </a>
                  </div>
                </div>
              )}
            </StaggerItem>
          ))}
        </StaggerGroup>
      )}
    </div>
  );
}
