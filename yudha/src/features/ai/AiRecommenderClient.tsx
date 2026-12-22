"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Sparkles,
  Cpu,
  AlertCircle,
  Camera,
  ImagePlus,
  Trash2,
  CheckCircle2,
  RefreshCw,
  ScanLine,
  Layers,
} from "lucide-react";
import { formatRp } from "@/lib/geo/bandung-math";
import { Skeleton } from "@/components/ui/Skeleton";
import { EASE_STANDARD, MorphButton, ScrollReveal } from "@/components/motion/Primitives";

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

interface DetectedBox {
  id: string;
  label: string;
  confidence: number;
  category: "organik" | "plastik" | "kertas" | "residu";
  top: string;
  left: string;
  width: string;
  height: string;
}

interface CompositionSlice {
  key: "organik" | "plastik" | "kertas" | "residu";
  label: string;
  pct: number;
  color: string;
}

interface SamplePreset {
  id: string;
  label: string;
  imageUrl: string;
  detected: string[];
  summary: string;
  boxes: DetectedBox[];
  composition: CompositionSlice[];
}

const SAMPLE_PRESETS: SamplePreset[] = [
  {
    id: "tps-pet-organik",
    label: "Karung PET & Kompos TPS",
    imageUrl: "/images/pillar-ai-tps.jpg",
    detected: ["Plastik", "Botol PET", "Organik"],
    summary: "Terdeteksi dominasi karung botol PET bersih (48%) dan kompos organik curah (39%).",
    boxes: [
      { id: "b1", label: "Plastik PET", confidence: 94, category: "plastik", top: "50%", left: "2%", width: "44%", height: "45%" },
      { id: "b2", label: "Organik", confidence: 89, category: "organik", top: "54%", left: "50%", width: "48%", height: "32%" },
      { id: "b3", label: "Residu Ringan", confidence: 76, category: "residu", top: "48%", left: "48%", width: "16%", height: "14%" },
    ],
    composition: [
      { key: "plastik", label: "Plastik PET", pct: 48, color: "#B45309" },
      { key: "organik", label: "Organik", pct: 39, color: "#165249" },
      { key: "kertas", label: "Kertas/Logam", pct: 7, color: "#1E5C7A" },
      { key: "residu", label: "Residu", pct: 6, color: "#64748B" },
    ],
  },
  {
    id: "bank-sampah-kardus",
    label: "Bank Sampah Kardus & Botol",
    imageUrl: "/images/pillar-warga-sorting.jpg",
    detected: ["Kardus", "Kertas", "Botol PET", "Plastik"],
    summary: "Terdeteksi tumpukan kardus terpilah (44%) dan keranjang botol PET bening (42%).",
    boxes: [
      { id: "b1", label: "Botol PET", confidence: 92, category: "plastik", top: "48%", left: "32%", width: "22%", height: "28%" },
      { id: "b2", label: "Kardus", confidence: 91, category: "kertas", top: "58%", left: "48%", width: "20%", height: "24%" },
      { id: "b3", label: "Kompos Bay", confidence: 84, category: "organik", top: "46%", left: "70%", width: "26%", height: "38%" },
    ],
    composition: [
      { key: "kertas", label: "Kardus/Kertas", pct: 44, color: "#1E5C7A" },
      { key: "plastik", label: "Plastik PET", pct: 42, color: "#B45309" },
      { key: "organik", label: "Organik", pct: 10, color: "#165249" },
      { key: "residu", label: "Residu", pct: 4, color: "#64748B" },
    ],
  },
  {
    id: "tps3r-campuran",
    label: "Pemilahan TPS 3R Harian",
    imageUrl: "/images/about-tps3r-sorting.jpg",
    detected: ["Botol PET", "Plastik", "Organik", "Daun Kering"],
    summary: "Terdeteksi keranjang PET terpilah di tengah (46%) dan bak kompos daun kering di kanan (41%).",
    boxes: [
      { id: "b1", label: "Plastik PET", confidence: 93, category: "plastik", top: "64%", left: "26%", width: "31%", height: "32%" },
      { id: "b2", label: "Organik Kompos", confidence: 88, category: "organik", top: "52%", left: "65%", width: "33%", height: "38%" },
    ],
    composition: [
      { key: "plastik", label: "Plastik PET", pct: 46, color: "#B45309" },
      { key: "organik", label: "Organik", pct: 41, color: "#165249" },
      { key: "kertas", label: "Kertas/Logam", pct: 8, color: "#1E5C7A" },
      { key: "residu", label: "Residu", pct: 5, color: "#64748B" },
    ],
  },
];

const BOX_COLORS: Record<DetectedBox["category"], { border: string; bg: string; badge: string }> = {
  organik: { border: "#165249", bg: "rgba(22, 82, 73, 0.16)", badge: "#165249" },
  plastik: { border: "#D97706", bg: "rgba(180, 83, 9, 0.14)", badge: "#B45309" },
  kertas: { border: "#1E5C7A", bg: "rgba(30, 92, 122, 0.16)", badge: "#1E5C7A" },
  residu: { border: "#64748B", bg: "rgba(100, 116, 139, 0.16)", badge: "#475569" },
};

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

function buildCompositionFromSelected(items: string[]): CompositionSlice[] {
  let organik = 0;
  let plastik = 0;
  let kertas = 0;
  let residu = 0;
  for (const w of items) {
    if (["Organik", "Sisa Makanan", "Daun Kering"].includes(w)) organik += 1;
    else if (["Plastik", "Botol PET", "Kresek LDPE"].includes(w)) plastik += 1;
    else if (["Kertas", "Kardus", "Logam", "Kaleng Aluminium", "Kaca"].includes(w)) kertas += 1;
    else residu += 1;
  }
  const total = Math.max(organik + plastik + kertas + residu, 1);
  const pOrg = Math.round((organik / total) * 100);
  const pPlas = Math.round((plastik / total) * 100);
  const pKer = Math.round((kertas / total) * 100);
  const pRes = Math.max(0, 100 - pOrg - pPlas - pKer);
  const slices: CompositionSlice[] = [
    { key: "organik", label: "Organik", pct: pOrg, color: "#165249" },
    { key: "plastik", label: "Plastik", pct: pPlas, color: "#B45309" },
    { key: "kertas", label: "Kertas/Logam/Kaca", pct: pKer, color: "#1E5C7A" },
    { key: "residu", label: "Residu", pct: pRes, color: "#64748B" },
  ];
  return slices.filter((s) => s.pct > 0);
}

export function AiRecommenderClient() {
  const prefersReduced = useReducedMotion();
  const [selected, setSelected] = useState<string[]>(SAMPLE_PRESETS[0].detected);
  const [weightKg, setWeightKg] = useState("150");
  const [inferredWeightKg, setInferredWeightKg] = useState("150");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [results, setResults] = useState<InferenceItem[]>([]);
  const [modelMeta, setModelMeta] = useState<ModelMeta | null>(null);
  const [hasRun, setHasRun] = useState(false);
  const [lastSnapshotKey, setLastSnapshotKey] = useState<string>("");

  const [activePresetId, setActivePresetId] = useState<string | null>(SAMPLE_PRESETS[0].id);
  const [uploadedObjectUrl, setUploadedObjectUrl] = useState<string | null>(null);
  const [previewSrc, setPreviewSrc] = useState<string>(SAMPLE_PRESETS[0].imageUrl);
  const [scanCycle, setScanCycle] = useState(1);
  const [photoAnalyzing, setPhotoAnalyzing] = useState(false);
  const [detectedBoxes, setDetectedBoxes] = useState<DetectedBox[]>(SAMPLE_PRESETS[0].boxes);
  const [composition, setComposition] = useState<CompositionSlice[]>(SAMPLE_PRESETS[0].composition);
  const [scanSummary, setScanSummary] = useState<string>(SAMPLE_PRESETS[0].summary);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const currentInputKey = useMemo(
    () => JSON.stringify({ selected: [...selected].sort(), weightKg }),
    [selected, weightKg]
  );
  const isStale = hasRun && lastSnapshotKey !== "" && currentInputKey !== lastSnapshotKey;

  useEffect(() => {
    return () => {
      if (uploadedObjectUrl) URL.revokeObjectURL(uploadedObjectUrl);
    };
  }, [uploadedObjectUrl]);

  function applyPreset(preset: SamplePreset) {
    if (uploadedObjectUrl) {
      URL.revokeObjectURL(uploadedObjectUrl);
      setUploadedObjectUrl(null);
    }
    setActivePresetId(preset.id);
    setPreviewSrc(preset.imageUrl);
    setSelected(preset.detected);
    setDetectedBoxes(preset.boxes);
    setComposition(preset.composition);
    setScanSummary(preset.summary);
    setScanCycle((c) => c + 1);
    setErrorMsg(null);
  }

  function clearPhoto() {
    if (uploadedObjectUrl) {
      URL.revokeObjectURL(uploadedObjectUrl);
      setUploadedObjectUrl(null);
    }
    setActivePresetId(null);
    setPreviewSrc("");
    setDetectedBoxes([]);
    setScanSummary("");
    if (cameraInputRef.current) cameraInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  }

  function classifyImageLocally(file: File, img: HTMLImageElement) {
    const canvas = document.createElement("canvas");
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    let greenRatio = 0;
    let brownRatio = 0;
    let blueCyanRatio = 0;
    let brightPaperRatio = 0;
    let metallicGrayRatio = 0;
    let darkRatio = 0;

    if (ctx) {
      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      const total = size * size;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        if (lum < 0.2) darkRatio++;
        else if (g > r * 1.08 && g > b * 1.08 && sat > 0.15) greenRatio++;
        else if (r > g && g > b && r - b > 35 && lum < 0.65) brownRatio++;
        else if (b > r * 1.08 && b > g * 0.95 && sat > 0.16) blueCyanRatio++;
        else if (lum > 0.72 && sat < 0.2) brightPaperRatio++;
        else if (sat < 0.12 && lum >= 0.3 && lum <= 0.72) metallicGrayRatio++;
      }
      greenRatio /= total;
      brownRatio /= total;
      blueCyanRatio /= total;
      brightPaperRatio /= total;
      metallicGrayRatio /= total;
      darkRatio /= total;
    }

    const name = file.name.toLowerCase();
    const detected = new Set<string>();
    const boxes: DetectedBox[] = [];

    if (/organik|daun|sayur|buah|makan|kompos|leaf|food/.test(name) || greenRatio + brownRatio > 0.28) {
      detected.add("Organik");
      detected.add(/daun|leaf/.test(name) || greenRatio >= brownRatio ? "Daun Kering" : "Sisa Makanan");
      boxes.push({
        id: "u-org",
        label: "Organik",
        confidence: Math.min(95, Math.round(76 + (greenRatio + brownRatio) * 40)),
        category: "organik",
        top: "38%",
        left: "52%",
        width: "40%",
        height: "44%",
      });
    }
    if (/plastik|botol|pet|kresek|cup|plastic|bottle/.test(name) || blueCyanRatio > 0.12) {
      detected.add("Plastik");
      detected.add(/kresek|bag|ldpe/.test(name) ? "Kresek LDPE" : "Botol PET");
      boxes.push({
        id: "u-plas",
        label: "Plastik PET",
        confidence: Math.min(96, Math.round(80 + blueCyanRatio * 55)),
        category: "plastik",
        top: "42%",
        left: "6%",
        width: "42%",
        height: "46%",
      });
    }
    if (/kertas|kardus|paper|cardboard|box|koran/.test(name) || brightPaperRatio > 0.3) {
      detected.add(/kardus|box|cardboard/.test(name) ? "Kardus" : "Kertas");
      boxes.push({
        id: "u-ker",
        label: "Kertas/Kardus",
        confidence: Math.min(93, Math.round(74 + brightPaperRatio * 45)),
        category: "kertas",
        top: "18%",
        left: "24%",
        width: "36%",
        height: "34%",
      });
    }
    if (/kaleng|logam|besi|kaca|can|metal|glass/.test(name) || metallicGrayRatio > 0.34) {
      detected.add(/kaca|glass/.test(name) ? "Kaca" : "Logam");
      if (/kaleng|can/.test(name)) detected.add("Kaleng Aluminium");
    }
    if (detected.size === 0) {
      detected.add("Plastik");
      detected.add("Organik");
      boxes.push(
        { id: "u-def1", label: "Plastik", confidence: 82, category: "plastik", top: "40%", left: "10%", width: "38%", height: "42%" },
        { id: "u-def2", label: "Organik", confidence: 79, category: "organik", top: "42%", left: "52%", width: "38%", height: "40%" }
      );
    }

    const list = [...detected];
    return {
      detected: list,
      boxes,
      composition: buildCompositionFromSelected(list),
      summary: `Pemindaian ${file.name} selesai — terdeteksi ${list.join(", ")}.`,
    };
  }

  function handlePhotoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setErrorMsg("Unggah berkas gambar yang valid (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setErrorMsg("Ukuran foto maksimal 8 MB.");
      return;
    }
    setErrorMsg(null);
    if (uploadedObjectUrl) URL.revokeObjectURL(uploadedObjectUrl);
    const nextUrl = URL.createObjectURL(file);
    setUploadedObjectUrl(nextUrl);
    setActivePresetId(null);
    setPreviewSrc(nextUrl);
    setPhotoAnalyzing(true);
    setDetectedBoxes([]);

    const img = new Image();
    img.onload = () => {
      const outcome = classifyImageLocally(file, img);
      setSelected(outcome.detected);
      setDetectedBoxes(outcome.boxes);
      setComposition(outcome.composition);
      setScanSummary(outcome.summary);
      setScanCycle((c) => c + 1);
      setPhotoAnalyzing(false);
    };
    img.onerror = () => {
      setPhotoAnalyzing(false);
      setErrorMsg("Foto tidak dapat dibaca di browser. Coba pilih berkas gambar lain.");
    };
    img.src = nextUrl;
  }

  function toggleWaste(w: string) {
    setSelected((prev) => {
      const next = prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w];
      setComposition(buildCompositionFromSelected(next));
      return next;
    });
  }

  async function executeInference(wasteTypes: string[], snapshotWeight: string) {
    if (wasteTypes.length === 0) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai-recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wasteTypes, weightKg: Number(snapshotWeight) }),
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
      setLastSnapshotKey(JSON.stringify({ selected: [...wasteTypes].sort(), weightKg: snapshotWeight }));
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server. Coba lagi sesaat lagi.");
    } finally {
      setLoading(false);
    }
  }

  async function runInference(e: React.FormEvent) {
    e.preventDefault();
    await executeInference(selected, weightKg);
  }

  const topRevenue = results.reduce((max, r) => Math.max(max, r.estimatedTotalRevenueIdr), 0);
  const numericWeight = Math.max(1, Number(inferredWeightKg) || 1);
  const divertedKg = Math.round(numericWeight * 0.7);

  return (
    <div className="space-y-8">
      {/* 1. Optical Material Scanner Studio (Visual Hero Workspace — Berani & Interaktif) */}
      <section className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white">
        <div className="grid lg:grid-cols-12 lg:divide-x lg:divide-[#CBD7D3]">
          {/* Kiri (7 kol): Panggung Pemindai Foto + Scan Sweep + Sequential Bounding Boxes + Stacked Bar */}
          <div className="min-w-0 p-5 sm:p-6 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#142220]">
                <ScanLine className="h-4 w-4 text-[#165249]" aria-hidden="true" />
                <span>Pemindai Visual Material Sampah</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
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
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-[#165249] px-3 py-1.5 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98]"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Kamera</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#142220] transition-[transform,border-color,background-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.98]"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-[#165249]" aria-hidden="true" />
                  <span>Unggah Foto</span>
                </button>
                {previewSrc && (
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Hapus foto pemindai"
                    className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-[#CBD7D3] bg-white px-2.5 text-xs font-semibold text-[#485B57] transition-colors hover:border-[#B91C1C] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Viewport Pemindai */}
            {previewSrc ? (
              <div className="relative overflow-hidden rounded-xl border border-[#CBD7D3] bg-[#0E2B26]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewSrc}
                  alt="Pratinjau foto sampah untuk pemindaian komposisi"
                  width={960}
                  height={600}
                  className="aspect-[16/10] w-full object-cover"
                />

                {/* 1x Brief Scan Sweep + Sequential Bounding Boxes (stagger 70ms) */}
                {!photoAnalyzing && (
                  <div key={scanCycle} aria-hidden="true" className="pointer-events-none absolute inset-0">
                    <div className="ai-scan-line absolute inset-x-0 top-0 h-full">
                      <div className="h-0.5 w-full bg-[#F59E0B] shadow-[0_0_14px_3px_rgba(245,158,11,0.85)]" />
                    </div>

                    <AnimatePresence>
                      {detectedBoxes.map((box, idx) => {
                        const style = BOX_COLORS[box.category];
                        return (
                          <motion.div
                            key={`${scanCycle}-${box.id}`}
                            initial={prefersReduced ? false : { opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: 0.22,
                              delay: prefersReduced ? 0 : 0.16 + idx * 0.07,
                              ease: EASE_STANDARD,
                            }}
                            style={{
                              top: box.top,
                              left: box.left,
                              width: box.width,
                              height: box.height,
                              borderColor: style.border,
                              backgroundColor: style.bg,
                            }}
                            className="absolute rounded-md border-2"
                          >
                            <span
                              style={{ backgroundColor: style.badge }}
                              className="inline-block rounded-br-md px-2 py-0.5 font-mono text-[11px] font-semibold text-white"
                            >
                              {box.label} {box.confidence}%
                            </span>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}

                {photoAnalyzing && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0E2B26]/65 text-xs font-semibold text-white">
                    Memindai objek sampah…
                  </div>
                )}
              </div>
            ) : (
              <div className="flex aspect-[16/10] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#CBD7D3] bg-[#F6F8F6] p-6 text-center">
                <ScanLine className="h-7 w-7 text-[#165249]" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#142220]">
                  Unggah foto atau pilih contoh lapangan di bawah
                </p>
                <p className="max-w-[40ch] text-xs text-[#485B57]">
                  Pemindai akan menandai kategori sampah dan menghitung proporsi materialnya.
                </p>
              </div>
            )}

            {/* 3 Contoh Foto Siap Uji (Beginner-Friendly) */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-[#485B57]">Uji cepat:</span>
              {SAMPLE_PRESETS.map((preset) => {
                const active = activePresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyPreset(preset)}
                    className={
                      active
                        ? "min-h-[36px] rounded-md bg-[#165249] px-2.5 py-1 text-xs font-semibold text-white transition-transform duration-100 active:scale-[0.98]"
                        : "min-h-[36px] rounded-md border border-[#CBD7D3] bg-[#F6F8F6] px-2.5 py-1 text-xs font-medium text-[#142220] transition-[transform,border-color,background-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.98]"
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Animated Stacked Composition Bar (350ms ease-out) */}
            {composition.length > 0 && (
              <div className="mt-5 space-y-2 border-t border-[#CBD7D3] pt-4">
                <div className="split-bar text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#142220]">
                    <Layers className="h-3.5 w-3.5 text-[#165249]" aria-hidden="true" />
                    <span>Estimasi Komposisi Material</span>
                  </span>
                  {scanSummary && (
                    <span className="hidden truncate text-[#485B57] sm:inline">
                      <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#165249]" aria-hidden="true" />
                      Terdeteksi
                    </span>
                  )}
                </div>

                <div
                  role="img"
                  aria-label={`Komposisi material: ${composition.map((s) => `${s.label} ${s.pct}%`).join(", ")}`}
                  className="flex h-3 w-full overflow-hidden rounded-full bg-[#EDF2EE]"
                >
                  {composition.map((slice) => (
                    <motion.div
                      key={`${scanCycle}-${slice.key}`}
                      initial={prefersReduced ? { width: `${slice.pct}%` } : { width: 0 }}
                      animate={{ width: `${slice.pct}%` }}
                      transition={{ duration: prefersReduced ? 0 : 0.35, ease: "easeOut" }}
                      style={{ backgroundColor: slice.color }}
                      className="h-full border-r border-white/40 last:border-r-0"
                    />
                  ))}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#485B57]">
                  {composition.map((slice) => (
                    <span key={slice.key} className="inline-flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-2.5 rounded-sm"
                        style={{ backgroundColor: slice.color }}
                        aria-hidden="true"
                      />
                      <span>{slice.label}</span>
                      <strong className="font-mono font-semibold tabular-nums text-[#142220]">
                        {slice.pct}%
                      </strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Kanan (5 kol): Kontrol Kategori + Slider Berat + CTA Hitung */}
          <form
            onSubmit={runInference}
            className="flex min-w-0 flex-col justify-between gap-5 border-t border-[#CBD7D3] p-5 sm:p-6 lg:col-span-5 lg:border-t-0"
          >
            <div className="space-y-5">
              <fieldset>
                <div className="split-bar mb-2.5">
                  <legend className="text-sm font-bold text-[#142220]">
                    Kategori Material Terpilih
                  </legend>
                  <span className="font-mono text-xs text-[#165249] tabular-nums">
                    {selected.length} aktif
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {WASTE_OPTIONS.map((w) => {
                    const checked = selected.includes(w);
                    return (
                      <label
                        key={w}
                        className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border px-3 text-xs font-medium transition-[transform,background-color,border-color,color] duration-100 active:scale-[0.98] ${
                          checked
                            ? "border-[#165249] bg-[#E6F1EE] font-semibold text-[#165249]"
                            : "border-[#CBD7D3] bg-white text-[#142220] hover:border-[#9CB0A9]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleWaste(w)}
                          className="h-4 w-4 accent-[#B45309]"
                        />
                        <span className="truncate">{w}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {/* Slider + Input Berat Interaktif */}
              <div className="space-y-2 border-t border-[#CBD7D3] pt-4">
                <div className="split-bar">
                  <label htmlFor="ai-weight" className="text-sm font-bold text-[#142220]">
                    Estimasi Berat Sampah
                  </label>
                  <span className="font-mono text-sm font-bold tabular-nums text-[#165249]">
                    {Number(weightKg || 0).toLocaleString("id-ID")} kg
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Geser perkiraan berat sampah dalam kilogram"
                  min={10}
                  max={2000}
                  step={10}
                  value={Math.min(2000, Math.max(10, Number(weightKg) || 10))}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="h-2 w-full cursor-pointer accent-[#B45309]"
                />
                <div className="flex items-center gap-2">
                  <input
                    id="ai-weight"
                    type="number"
                    min="1"
                    max="100000"
                    required
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="min-h-[44px] w-full rounded-md border border-[#CBD7D3] bg-white px-3 font-mono text-sm tabular-nums text-[#142220]"
                  />
                  <span className="shrink-0 font-mono text-xs font-semibold text-[#485B57]">kg</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <MorphButton
                type="submit"
                disabled={selected.length === 0}
                state={loading ? "loading" : "idle"}
                idleLabel={
                  <>
                    {isStale ? (
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isStale ? "Hitung Ulang Rekomendasi" : "Hasilkan Rekomendasi Produk"}</span>
                  </>
                }
                loadingLabel="Menganalisis…"
                className="w-full"
              />
              {scanSummary && (
                <p className="text-xs leading-relaxed text-[#485B57]">{scanSummary}</p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* 2. Output Rekomendasi & Ringkasan Nilai Sirkular */}
      <ScrollReveal className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              disabled={loading || selected.length === 0}
              onClick={() => executeInference(selected, weightKg)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-md border border-[#B91C1C] bg-white px-3 py-1.5 text-xs font-semibold text-[#B91C1C] transition-[transform,background-color] duration-100 hover:bg-[#FEE2E2] active:scale-[0.98] disabled:opacity-60"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coba Lagi</span>
            </button>
          </div>
        )}

        {isStale && !loading && (
          <div
            role="status"
            className="rounded-md border border-[#B45309]/40 bg-[#FEF3C7] px-4 py-3 text-xs font-semibold text-[#92400E]"
          >
            Masukan berubah sejak analisis terakhir — klik Hitung Ulang Rekomendasi untuk
            memperbarui estimasi nilai dan daftar produk.
          </div>
        )}

        {loading && (
          <div
            className="divide-y divide-[#CBD7D3] rounded-xl border border-[#CBD7D3] bg-white p-5"
            aria-busy="true"
            aria-label="Menghitung rekomendasi"
          >
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="space-y-3 py-4 first:pt-0 last:pb-0">
                <div className="flex justify-between">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-5 w-24" />
                </div>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </div>
        )}

        {!hasRun && !loading && (
          <div className="rounded-xl border border-[#CBD7D3] bg-white p-6">
            <h2 className="text-base font-bold text-[#142220]">
              Siap menghitung potensi ekonomi sirkular
            </h2>
            <p className="mt-1.5 max-w-[64ch] text-sm leading-relaxed text-[#485B57]">
              Klik <strong className="text-[#142220]">Hasilkan Rekomendasi Produk</strong> di atas
              untuk melihat peringkat olahan bernilai ekonomi, alur proses pengolahan, dan perkiraan
              pendapatan pada rendemen 70%.
            </p>
          </div>
        )}

        {!loading && modelMeta && (
          <section className="space-y-2 rounded-xl border border-[#165249]/35 bg-[#E6F1EE] p-4 text-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-[#165249]">
              <Cpu className="h-4 w-4" aria-hidden="true" />
              <span>Metadata Model (Khusus Super Admin)</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              <div>
                Versi: <strong className="font-mono">{modelMeta.modelVersion}</strong>
              </div>
              <div>
                Algoritma: <strong>{modelMeta.algorithm}</strong>
              </div>
              <div>
                Latensi: <strong className="font-mono tabular-nums">{modelMeta.inferenceLatencyMs} ms</strong>
              </div>
              <div>
                Dataset: <strong>{modelMeta.datasetSize} aturan literatur</strong>
              </div>
              <div>
                Fitur: <strong>{modelMeta.inputFeatures.join(", ")}</strong>
              </div>
            </div>
          </section>
        )}

        {!loading && hasRun && results.length === 0 && (
          <div className="rounded-xl border border-[#CBD7D3] bg-white p-8 text-center text-sm text-[#485B57]">
            Belum ada rekomendasi olahan yang cocok untuk kombinasi sampah tersebut. Coba tambahkan
            kategori lain.
          </div>
        )}

        {!loading && hasRun && results.length > 0 && (
          <div
            className={`space-y-4 transition-opacity duration-150 ${
              isStale ? "opacity-70" : "opacity-100"
            }`}
          >
            {/* Unified Circular Value Impact Rail */}
            <dl className="grid divide-y divide-[#CBD7D3] overflow-hidden rounded-xl border border-[#CBD7D3] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="px-5 py-4">
                <dt className="text-xs font-medium text-[#485B57]">Potensi Nilai Tertinggi</dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
                  {formatRp(topRevenue)}
                </dd>
              </div>
              <div className="px-5 py-4">
                <dt className="text-xs font-medium text-[#485B57]">Estimasi Terkelola (70%)</dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#165249]">
                  {divertedKg.toLocaleString("id-ID")} kg
                </dd>
              </div>
              <div className="px-5 py-4">
                <dt className="text-xs font-medium text-[#485B57]">Opsi Produk Olahan</dt>
                <dd className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#142220]">
                  {results.length} produk
                </dd>
              </div>
            </dl>

            {/* Daftar Peringkat Produk Berpemisah Garis Tipis */}
            <div className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white">
              <div className="split-bar border-b border-[#CBD7D3] bg-[#EDF2EE] px-5 py-3 text-xs font-semibold text-[#142220]">
                <span>Peringkat Produk Olahan</span>
                <span className="font-mono text-[#485B57] tabular-nums">
                  Basis {inferredWeightKg} kg
                </span>
              </div>
              <ol className="divide-y divide-[#CBD7D3]">
                {results.map((r, idx) => (
                  <li key={r.ruleCode} className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#165249]">
                          #{idx + 1}
                        </span>
                        <span className="rounded-md bg-[#E6F1EE] px-2 py-0.5 text-xs font-semibold text-[#165249]">
                          Permintaan: {r.marketDemand}
                        </span>
                      </div>
                      {r.metadata && (
                        <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 font-mono text-xs font-semibold tabular-nums text-[#92400E]">
                          Confidence {(r.metadata.confidenceScore * 100).toFixed(1)}%
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-[#142220]">{r.recommendedProduct}</h3>
                      <p className="mt-1 max-w-[68ch] text-sm leading-relaxed text-[#485B57]">
                        {r.processSummary}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {r.matchedWasteTypes.map((m) => (
                        <span
                          key={m}
                          className="rounded-md border border-[#CBD7D3] bg-[#F6F8F6] px-2 py-0.5 text-xs font-medium text-[#142220]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>

                    <dl className="grid gap-3 border-t border-[#CBD7D3] pt-3 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-[#485B57]">Estimasi Nilai Jual</dt>
                        <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#165249]">
                          {formatRp(r.estimatedValuePerKg)} / kg
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#485B57]">
                          Potensi Nilai ({inferredWeightKg} kg, rendemen 70%)
                        </dt>
                        <dd className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#B45309]">
                          {formatRp(r.estimatedTotalRevenueIdr)}
                        </dd>
                      </div>
                    </dl>

                    {r.metadata && (
                      <div className="space-y-0.5 border-t border-[#CBD7D3] pt-2.5 text-[11px] text-[#485B57]">
                        <div>
                          Cosine: <code className="font-mono">{r.metadata.cosineSimilarity}</code> /
                          Jaccard: <code className="font-mono">{r.metadata.jaccardOverlap}</code>
                        </div>
                        <div>
                          Referensi:{" "}
                          <a
                            href={r.metadata.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#165249] underline underline-offset-2"
                          >
                            {r.metadata.referenceCitation}
                          </a>
                        </div>
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </ScrollReveal>
    </div>
  );
}
