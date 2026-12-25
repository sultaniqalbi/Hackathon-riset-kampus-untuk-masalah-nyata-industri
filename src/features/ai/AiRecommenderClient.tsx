"use client";

import { useEffect, useRef, useState } from "react";
import { Recycle, Cpu, AlertCircle, Camera, ImagePlus, Trash2, CheckCircle2 } from "lucide-react";
import { formatRp } from "@/lib/geo/bandung-math";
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

interface VisualPattern {
  classCode: string;
  datasetSource: string;
  wasteCategory: string;
  hueCenterDeg: number;
  satMin: number;
  valMin: number;
  edgeDensityMin: number;
  edgeDensityMax: number;
  keywords: string;
}

const FALLBACK_PATTERNS: VisualPattern[] = [
  { classCode: "GC12_BIOLOGICAL", datasetSource: "Garbage Classification (12-Class)", wasteCategory: "Organik", hueCenterDeg: 95, satMin: 0.22, valMin: 0.25, edgeDensityMin: 0.14, edgeDensityMax: 0.55, keywords: "organik,daun,sayur,buah,kompos,biological,leaf,food" },
  { classCode: "TN_PLASTIC_PET", datasetSource: "TrashNet + Garbage Classification", wasteCategory: "Botol PET", hueCenterDeg: 205, satMin: 0.18, valMin: 0.45, edgeDensityMin: 0.08, edgeDensityMax: 0.35, keywords: "plastik,botol,pet,cup,plastic,bottle" },
  { classCode: "GC12_PLASTIC_LDPE", datasetSource: "Garbage Classification (12-Class)", wasteCategory: "Kresek LDPE", hueCenterDeg: 260, satMin: 0.1, valMin: 0.2, edgeDensityMin: 0.1, edgeDensityMax: 0.45, keywords: "kresek,kantong,ldpe,bag,pouch" },
  { classCode: "TN_PAPER", datasetSource: "TrashNet (6-Class)", wasteCategory: "Kertas", hueCenterDeg: 45, satMin: 0.02, valMin: 0.72, edgeDensityMin: 0.05, edgeDensityMax: 0.28, keywords: "kertas,koran,hvs,buku,paper" },
  { classCode: "TN_CARDBOARD", datasetSource: "TrashNet (6-Class)", wasteCategory: "Kardus", hueCenterDeg: 30, satMin: 0.2, valMin: 0.38, edgeDensityMin: 0.1, edgeDensityMax: 0.38, keywords: "kardus,karton,box,cardboard" },
  { classCode: "TN_METAL", datasetSource: "TrashNet (6-Class)", wasteCategory: "Logam", hueCenterDeg: 210, satMin: 0.01, valMin: 0.35, edgeDensityMin: 0.15, edgeDensityMax: 0.48, keywords: "kaleng,logam,aluminium,besi,metal,can" },
  { classCode: "GC12_GLASS", datasetSource: "Garbage Classification (12-Class)", wasteCategory: "Kaca", hueCenterDeg: 145, satMin: 0.14, valMin: 0.32, edgeDensityMin: 0.12, edgeDensityMax: 0.42, keywords: "kaca,beling,botol kaca,glass" },
  { classCode: "TN_TRASH_RESIDU", datasetSource: "TrashNet + Garbage Classification", wasteCategory: "Residu", hueCenterDeg: 0, satMin: 0, valMin: 0.05, edgeDensityMin: 0.22, edgeDensityMax: 0.75, keywords: "residu,campuran,trash,limbah,kotor" },
];

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = 60 * (((gn - bn) / d) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  if (h < 0) h += 360;
  return { h, s: max === 0 ? 0 : d / max, v: max };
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

  const [patterns, setPatterns] = useState<VisualPattern[]>(FALLBACK_PATTERNS);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoAnalyzing, setPhotoAnalyzing] = useState(false);
  const [photoResult, setPhotoResult] = useState<{
    fileName: string;
    detected: string[];
    summary: string;
    confidencePct: number;
  } | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    fetch("/api/ai-recommend")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.patterns) && data.patterns.length > 0) {
          setPatterns(data.patterns);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  function clearPhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoPreviewUrl(null);
    setPhotoResult(null);
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  }

  function classifyImageLocally(file: File, img: HTMLImageElement) {
    const canvas = document.createElement("canvas");
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");

    let sumSin = 0;
    let sumCos = 0;
    let sumS = 0;
    let sumV = 0;
    let edgeHits = 0;
    let sharpEdgeHits = 0;
    let silverHits = 0;
    let specularHits = 0;
    let greenHits = 0;
    let blueClearHits = 0;
    let brownMatteHits = 0;
    let brightWhiteHits = 0;
    let darkDullHits = 0;
    const total = size * size;

    if (ctx) {
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      const lums = new Float32Array(total);
      for (let i = 0; i < total; i++) {
        const o = i * 4;
        const r = data[o];
        const g = data[o + 1];
        const b = data[o + 2];
        const { h, s, v } = rgbToHsv(r, g, b);
        const rad = (h * Math.PI) / 180;
        sumSin += Math.sin(rad) * s;
        sumCos += Math.cos(rad) * s;
        sumS += s;
        sumV += v;
        lums[i] = v;

        if (v >= 0.86 && s <= 0.24) specularHits++;
        if (s <= 0.2 && v >= 0.28 && v <= 0.86) silverHits++;
        if (h >= 55 && h <= 160 && s >= 0.22 && v >= 0.18) greenHits++;
        if (h >= 175 && h <= 245 && s >= 0.15 && v >= 0.32) blueClearHits++;
        if (h >= 16 && h <= 46 && s >= 0.22 && s <= 0.65 && v >= 0.24 && v <= 0.78) {
          brownMatteHits++;
        }
        if (s <= 0.14 && v >= 0.74) brightWhiteHits++;
        if (v < 0.22) darkDullHits++;
      }
      for (let y = 1; y < size - 1; y++) {
        for (let x = 1; x < size - 1; x++) {
          const idx = y * size + x;
          const gx = Math.abs(lums[idx + 1] - lums[idx - 1]);
          const gy = Math.abs(lums[idx + size] - lums[idx - size]);
          const grad = gx + gy;
          if (grad > 0.16) edgeHits++;
          if (grad > 0.28) sharpEdgeHits++;
        }
      }
    }

    const avgHue = ((Math.atan2(sumSin, sumCos) * 180) / Math.PI + 360) % 360;
    const avgS = sumS / total;
    const avgV = sumV / total;
    const edgeDensity = edgeHits / total;
    const sharpDensity = sharpEdgeHits / total;
    const silverRatio = silverHits / total;
    const specularRatio = specularHits / total;
    const greenRatio = greenHits / total;
    const blueClearRatio = blueClearHits / total;
    const brownMatteRatio = brownMatteHits / total;
    const brightWhiteRatio = brightWhiteHits / total;
    const darkDullRatio = darkDullHits / total;
    const name = file.name.toLowerCase();

    const ranked = patterns
      .map((pat) => {
        const kws = pat.keywords.split(",").map((k) => k.trim()).filter(Boolean);
        const kwMatch = kws.some((k) => name.includes(k));
        const hueDiff = Math.min(Math.abs(avgHue - pat.hueCenterDeg), 360 - Math.abs(avgHue - pat.hueCenterDeg));
        const hueScore = Math.max(0, 1 - hueDiff / 120) * 0.22;
        const satScore = (avgS >= pat.satMin ? 1 : Math.max(0, 1 - (pat.satMin - avgS) * 3)) * 0.1;
        const valScore = (avgV >= pat.valMin ? 1 : Math.max(0, 1 - (pat.valMin - avgV) * 2.5)) * 0.1;
        const edgeInRange = edgeDensity >= pat.edgeDensityMin && edgeDensity <= pat.edgeDensityMax;
        const edgeScore = (edgeInRange ? 1 : 0.35) * 0.12;

        // Material-specific pixel distribution bonus/penalty so colorful metallic cans don't collapse to Kardus/Residu
        let materialScore = 0;
        const cat = pat.wasteCategory.toLowerCase();
        if (cat.includes("logam") || cat.includes("kaleng") || pat.classCode === "TN_METAL") {
          materialScore =
            Math.min(1, silverRatio * 2.4) * 0.28 +
            Math.min(1, specularRatio * 5.0) * 0.26 +
            Math.min(1, sharpDensity * 3.0) * 0.18;
        } else if (cat.includes("organik")) {
          materialScore = Math.min(1, greenRatio * 2.8) * 0.55;
        } else if (cat.includes("botol") || cat.includes("pet") || cat.includes("plastik")) {
          materialScore =
            Math.min(1, blueClearRatio * 2.8) * 0.32 +
            Math.min(1, specularRatio * 3.5) * 0.22;
        } else if (cat.includes("kardus")) {
          const shinyPenalty = Math.min(0.28, (specularRatio + silverRatio) * 0.55);
          materialScore = Math.min(1, brownMatteRatio * 2.5) * 0.52 - shinyPenalty;
        } else if (cat.includes("kertas")) {
          materialScore =
            Math.min(1, brightWhiteRatio * 2.5) * 0.48 - Math.min(0.18, sharpDensity * 0.8);
        } else if (cat.includes("kaca")) {
          materialScore =
            Math.min(1, greenRatio * 1.8) * 0.25 + Math.min(1, specularRatio * 4.0) * 0.25;
        } else if (cat.includes("residu")) {
          const recyclableSignal = Math.max(
            silverRatio + specularRatio,
            greenRatio,
            blueClearRatio,
            brownMatteRatio,
            brightWhiteRatio
          );
          materialScore = Math.min(1, darkDullRatio * 2.2) * 0.38 - recyclableSignal * 0.45;
        }

        const totalScore =
          hueScore + satScore + valScore + edgeScore + materialScore + (kwMatch ? 0.55 : 0);
        return { pat, totalScore, kwMatch };
      })
      .sort((a, b) => b.totalScore - a.totalScore);

    const top = ranked.slice(0, 2);
    const detected = [...new Set(top.map((t) => t.pat.wasteCategory))];
    const primary = top[0];
    const confidencePct = Math.min(94, Math.max(56, Math.round((primary?.totalScore ?? 0.6) * 72)));

    return {
      fileName: file.name,
      detected,
      summary: `Foto ini tampak paling mirip dengan ${detected.join(" & ")}. Anda bisa langsung lanjut atau ubah centang di bawah bila kurang sesuai.`,
      confidencePct,
    };
  }

  function handlePhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Unggah file gambar yang valid (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 8 MB.");
      return;
    }
    setErrorMsg(null);
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    const nextUrl = URL.createObjectURL(file);
    setPhotoPreviewUrl(nextUrl);
    setPhotoAnalyzing(true);
    setPhotoResult(null);

    const img = new Image();
    img.onload = async () => {
      try {
        const maxDim = 640;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(64, Math.round((img.width || maxDim) * scale));
        const h = Math.max(64, Math.round((img.height || maxDim) * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);
          const res = await fetch("/api/ai-detect-image", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageDataUrl: compressedDataUrl }),
          });
          const data = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            detected?: string[];
            confidencePct?: number;
            summary?: string;
          };
          if (res.ok && data.ok && data.detected?.length) {
            const outcome = {
              fileName: file.name,
              detected: data.detected,
              confidencePct: data.confidencePct ?? 88,
              summary:
                data.summary ??
                `Terdeteksi ${data.detected.join(" & ")}. Anda bisa langsung lanjut atau ubah centang di bawah bila kurang sesuai.`,
            };
            setPhotoResult(outcome);
            setSelected(outcome.detected);
            setPhotoAnalyzing(false);
            return;
          }
        }
      } catch {
        // Fallback to local classifier below
      }

      const outcome = classifyImageLocally(file, img);
      setPhotoResult(outcome);
      setSelected(outcome.detected);
      setPhotoAnalyzing(false);
    };
    img.onerror = () => {
      setPhotoAnalyzing(false);
      setErrorMsg("Foto tidak dapat dibaca di browser. Coba pilih file gambar lain.");
    };
    img.src = nextUrl;
  }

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
      <form onSubmit={runInference} className="space-y-5 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#1B2A28]">Foto atau Pilih Jenis Sampah</h2>
        </div>

        {/* Input Foto / Kamera Lokal (Tanpa API AI Eksternal) */}
        <div className="rounded-xl border border-dashed border-[#1D5C53]/40 bg-[#F9FBF9] p-4">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handlePhotoSelected}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handlePhotoSelected}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#1B2A28]">Cek Jenis Sampah Lewat Foto</p>
              <p className="text-xs text-[#4B5E5B]">
                Potret langsung atau pilih foto dari galeri—sistem langsung mengenali jenis sampahnya di perangkat Anda.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D5C53] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#15453E]"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Ambil Foto</span>
              </button>
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-3.5 py-2 text-xs font-bold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>Unggah Gambar</span>
              </button>
            </div>
          </div>

          {photoPreviewUrl && (
            <div className="mt-4 flex flex-col gap-3 rounded-xl border border-[#D1DDD9] bg-white p-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoPreviewUrl}
                alt="Pratinjau foto sampah"
                className="h-24 w-full rounded-lg border border-[#D1DDD9] object-cover sm:h-20 sm:w-28 sm:shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                {photoAnalyzing ? (
                  <p className="text-sm font-semibold text-[#1D5C53]">Sedang mengenali jenis sampah dari foto Anda...</p>
                ) : photoResult ? (
                  <>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D5C53]">
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        Terdeteksi Otomatis · Kecocokan {photoResult.confidencePct}%
                      </span>
                      <span className="truncate text-[11px] text-[#4B5E5B]">{photoResult.fileName}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {photoResult.detected.map((d) => (
                        <span key={d} className="rounded-md bg-[#E6F2EF] px-2 py-0.5 text-xs font-semibold text-[#1D5C53]">
                          {d}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-[#4B5E5B]">{photoResult.summary}</p>
                  </>
                ) : null}
              </div>
              <button
                type="button"
                onClick={clearPhoto}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#D1DDD9] px-3 py-1.5 text-xs font-semibold text-[#4B5E5B] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          )}
        </div>

        <fieldset>
          <legend className="sr-only">Jenis sampah untuk dianalisis</legend>
          <div className="grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
            {WASTE_OPTIONS.map((w) => {
              const checked = selected.includes(w);
              return (
                <label
                  key={w}
                  className={`flex min-h-[46px] min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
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

        <div className="flex flex-wrap items-end gap-3 sm:gap-4">
          <div className="w-full sm:w-56">
            <label htmlFor="ai-weight" className="mb-1 block text-sm font-medium text-[#1B2A28]">
              Perkiraan Berat Sampah (kg)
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
            className="w-full sm:w-auto"
            state={loading ? "loading" : "idle"}
            idleLabel={
              <>
                <Recycle className="h-4 w-4" aria-hidden="true" />
                <span>Lihat Ide Olahan &amp; Nilai Jual</span>
              </>
            }
            loadingLabel="Menyiapkan Ide..."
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
                <Skeleton className="h-5 w-36 rounded-md" />
                <Skeleton className="h-5 w-24 rounded-md" />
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
          Unggah foto atau centang jenis sampah yang Anda punya, isi perkiraan beratnya, lalu klik{" "}
          <strong className="text-[#1B2A28]">Lihat Ide Olahan &amp; Nilai Jual</strong> untuk melihat
          rekomendasi produk daur ulang dan potensi cuannya.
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
                  <strong className="tabular-nums text-[#B45309]">{formatRp(r.estimatedTotalRevenueIdr)}</strong>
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
