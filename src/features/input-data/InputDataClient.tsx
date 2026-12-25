"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Image as ImageIcon,
  MapPin,
  PlusCircle,
  RefreshCw,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { DEFAULT_PAGE_SIZE, PaginationBar } from "@/components/ui/PaginationBar";
import { getCapacityInfo, type NearestSafeTpsMatch } from "@/lib/geo/bandung-math";

type TpsOption = {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  address: string;
  currentVolumeKg: number;
  maxCapacityKg: number;
};

type DepositRecord = {
  id: string;
  date: string;
  createdAt: string;
  volumeKg: number;
  wasteType: string;
  notes: string | null;
  photoUrl: string | null;
  photoLat: number | null;
  photoLng: number | null;
  tps: {
    code: string;
    name: string;
    kecamatan: string;
  };
  createdBy: {
    name: string;
  } | null;
};

const WASTE_TYPES = ["Organik", "Plastik", "Kertas", "Logam", "Kaca", "Residu"] as const;
const RECYCLABLE = new Set(["Organik", "Plastik", "Kertas", "Logam", "Kaca"]);

function formatWibDateTime(dateObj: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(dateObj);
}

async function stampDatasheetOnImage(params: {
  sourceImage: HTMLImageElement;
  tpsCode: string;
  tpsName: string;
  kecamatan: string;
  lat: number;
  lng: number;
  gpsSource: "GPS Perangkat" | "Koordinat TPS";
  dateStr: string;
  capturedAt: Date;
  volumeKg: string;
  wasteType: string;
  officerName: string;
}): Promise<{ dataUrl: string; blob: Blob }> {
  const {
    sourceImage,
    tpsCode,
    tpsName,
    kecamatan,
    lat,
    lng,
    gpsSource,
    dateStr,
    capturedAt,
    volumeKg,
    wasteType,
    officerName,
  } = params;

  const maxW = 1280;
  const scale = sourceImage.naturalWidth > maxW ? maxW / sourceImage.naturalWidth : 1;
  const w = Math.max(640, Math.round(sourceImage.naturalWidth * scale));
  const h = Math.max(420, Math.round(sourceImage.naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas tidak didukung browser.");
  }

  ctx.drawImage(sourceImage, 0, 0, w, h);

  // Datasheet overlay strip at bottom
  const bannerH = Math.max(138, Math.round(h * 0.24));
  const padX = Math.round(w * 0.025);
  const topY = h - bannerH;

  ctx.fillStyle = "rgba(14, 43, 38, 0.88)";
  ctx.fillRect(0, topY, w, bannerH);

  ctx.fillStyle = "#D97706";
  ctx.fillRect(0, topY, w, 4);

  const titleSize = Math.max(15, Math.round(w * 0.017));
  const bodySize = Math.max(12, Math.round(w * 0.0135));
  const lineGap = Math.round(bodySize * 1.45);

  ctx.fillStyle = "#F59E0B";
  ctx.font = `700 ${titleSize}px sans-serif`;
  ctx.fillText(`GEOSIRKUL · BUKTI SETORAN RESMI (${tpsCode})`, padX, topY + titleSize + 12);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `600 ${bodySize}px monospace`;
  const y1 = topY + titleSize + 16 + lineGap;
  ctx.fillText(`Lokasi   : ${tpsName} (${kecamatan})`, padX, y1);
  ctx.fillText(`Koordinat: ${lat.toFixed(6)}, ${lng.toFixed(6)} [${gpsSource}]`, padX, y1 + lineGap);
  ctx.fillText(
    `Waktu    : ${formatWibDateTime(capturedAt)} WIB · Tgl Setor: ${dateStr}`,
    padX,
    y1 + lineGap * 2
  );
  ctx.fillText(
    `Muatan   : ${volumeKg || "0"} kg (${wasteType}) · Petugas: ${officerName}`,
    padX,
    y1 + lineGap * 3
  );

  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Gagal membuat file gambar."))),
      "image/jpeg",
      0.9
    );
  });
  return { dataUrl, blob };
}

export function InputDataClient({
  tpsList,
  defaultTpsCode,
  lockedTpsCode,
  officerName,
  safeRedirectsByTpsCode = {},
}: {
  tpsList: TpsOption[];
  defaultTpsCode: string;
  lockedTpsCode?: string | null;
  officerName: string;
  safeRedirectsByTpsCode?: Record<string, NearestSafeTpsMatch[]>;
}) {
  const [tpsCode, setTpsCode] = useState(lockedTpsCode || defaultTpsCode);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [volumeKg, setVolumeKg] = useState("");
  const [wasteType, setWasteType] = useState<(typeof WASTE_TYPES)[number]>("Organik");
  const [notes, setNotes] = useState("");

  // Photo + GPS + Stamped Canvas
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [rawImage, setRawImage] = useState<HTMLImageElement | null>(null);
  const [capturedAt, setCapturedAt] = useState<Date | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number; source: "GPS Perangkat" | "Koordinat TPS" } | null>(null);
  const [stampedPreview, setStampedPreview] = useState<string | null>(null);
  const [stampedBlob, setStampedBlob] = useState<Blob | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formResult, setFormResult] = useState<{ ok: boolean; msg: string } | null>(null);

  // Deposit history
  const [deposits, setDeposits] = useState<DepositRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyPage, setHistoryPage] = useState(1);
  const [previewPhotoUrl, setPreviewPhotoUrl] = useState<string | null>(null);
  const photoDialogRef = useRef<HTMLDialogElement | null>(null);

  const activeTps = useMemo(
    () => tpsList.find((t) => t.code === tpsCode) ?? tpsList[0],
    [tpsList, tpsCode]
  );

  const fetchHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const res = await fetch("/api/deposits", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setDeposits(Array.isArray(json.deposits) ? json.deposits : []);
      }
    } catch {
      // ignore network error on initial load
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Acquire browser GPS when component mounts or user picks photo
  const refreshGps = useCallback(() => {
    if (!activeTps) return;
    if (typeof navigator !== "undefined" && "geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setGpsCoords({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            source: "GPS Perangkat",
          });
        },
        () => {
          setGpsCoords({
            lat: activeTps.lat,
            lng: activeTps.lng,
            source: "Koordinat TPS",
          });
        },
        { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
      );
    } else {
      setGpsCoords({
        lat: activeTps.lat,
        lng: activeTps.lng,
        source: "Koordinat TPS",
      });
    }
  }, [activeTps]);

  useEffect(() => {
    refreshGps();
  }, [refreshGps]);

  // Re-stamp canvas whenever rawImage or metadata changes
  useEffect(() => {
    if (!rawImage || !activeTps || !capturedAt) return;
    let cancelled = false;
    const lat = gpsCoords?.lat ?? activeTps.lat;
    const lng = gpsCoords?.lng ?? activeTps.lng;
    const gpsSource = gpsCoords?.source ?? "Koordinat TPS";

    stampDatasheetOnImage({
      sourceImage: rawImage,
      tpsCode: activeTps.code,
      tpsName: activeTps.name,
      kecamatan: activeTps.kecamatan,
      lat,
      lng,
      gpsSource,
      dateStr: date,
      capturedAt,
      volumeKg,
      wasteType,
      officerName,
    })
      .then(({ dataUrl, blob }) => {
        if (!cancelled) {
          setStampedPreview(dataUrl);
          setStampedBlob(blob);
        }
      })
      .catch(() => {
        if (!cancelled) setPhotoError("Gagal memproses stempel datasheet pada foto.");
      });

    return () => {
      cancelled = true;
    };
  }, [rawImage, activeTps, gpsCoords, date, capturedAt, volumeKg, wasteType, officerName]);

  const handlePhotoSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError(null);
    refreshGps();

    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        setRawImage(img);
        setCapturedAt(new Date());
      };
      img.onerror = () => {
        setPhotoError("File gambar tidak valid atau rusak.");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    setRawImage(null);
    setCapturedAt(null);
    setStampedPreview(null);
    setStampedBlob(null);
    setPhotoError(null);
  };

  const handleSingleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormResult(null);

    if (!stampedBlob) {
      setPhotoError("Wajib mengambil atau memilih foto bukti lapangan terlebih dahulu.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("tpsCode", tpsCode);
      fd.append("date", date);
      fd.append("volumeKg", volumeKg);
      fd.append("wasteType", wasteType);
      if (notes.trim()) fd.append("notes", notes.trim());
      const lat = gpsCoords?.lat ?? activeTps?.lat;
      const lng = gpsCoords?.lng ?? activeTps?.lng;
      if (lat !== undefined) fd.append("photoLat", String(lat));
      if (lng !== undefined) fd.append("photoLng", String(lng));
      fd.append("photo", new File([stampedBlob], `bukti-${tpsCode}-${Date.now()}.jpg`, { type: "image/jpeg" }));

      const res = await fetch("/api/deposits", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        setFormResult({ ok: false, msg: json.error || "Gagal menyimpan setoran." });
      } else {
        setFormResult({
          ok: true,
          msg: `Setoran ${volumeKg} kg (${wasteType}) + foto bukti datasheet untuk ${tpsCode} berhasil disimpan.`,
        });
        setVolumeKg("");
        setNotes("");
        clearPhoto();
        await fetchHistory();
      }
    } catch {
      setFormResult({ ok: false, msg: "Terjadi kesalahan jaringan." });
    } finally {
      setSubmitting(false);
    }
  };

  const exportHistoryPdf = async () => {
    const { default: jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text("GeoSirkul Bandung Raya — Riwayat Setoran & Bukti TPS", 14, 15);
    doc.setFontSize(9);
    doc.text(
      `Dicetak: ${new Date().toLocaleString("id-ID")} · Total Catatan: ${deposits.length}`,
      14,
      21
    );

    autoTable(doc, {
      startY: 26,
      head: [["Tanggal Setor", "Waktu Input", "TPS", "Jenis", "Berat (kg)", "Koordinat Foto", "Petugas", "Catatan"]],
      body: deposits.map((d) => [
        new Date(d.date).toLocaleDateString("id-ID"),
        new Date(d.createdAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
        `${d.tps.code} — ${d.tps.name}`,
        d.wasteType,
        String(d.volumeKg),
        d.photoLat && d.photoLng ? `${d.photoLat.toFixed(5)}, ${d.photoLng.toFixed(5)}` : "-",
        d.createdBy?.name || "-",
        d.notes || "-",
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [29, 92, 83] },
    });

    doc.save(`riwayat-setoran-${tpsCode}-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const summary = useMemo(() => {
    const totalKg = deposits.reduce((s, d) => s + d.volumeKg, 0);
    const recyclableKg = deposits
      .filter((d) => RECYCLABLE.has(d.wasteType))
      .reduce((s, d) => s + d.volumeKg, 0);
    const pct = totalKg > 0 ? Math.round((recyclableKg / totalKg) * 100) : 0;
    return { count: deposits.length, totalKg, pct };
  }, [deposits]);

  const historyTotalPages = Math.max(1, Math.ceil(deposits.length / DEFAULT_PAGE_SIZE));
  const safeHistoryPage = Math.min(historyPage, historyTotalPages);
  const pagedDeposits = useMemo(
    () =>
      deposits.slice(
        (safeHistoryPage - 1) * DEFAULT_PAGE_SIZE,
        safeHistoryPage * DEFAULT_PAGE_SIZE
      ),
    [deposits, safeHistoryPage]
  );

  const activeCap = useMemo(
    () => (activeTps ? getCapacityInfo(activeTps.currentVolumeKg, activeTps.maxCapacityKg) : null),
    [activeTps]
  );
  const redirectAlternatives = activeTps ? safeRedirectsByTpsCode[activeTps.code] ?? [] : [];

  const openPhotoModal = (url: string) => {
    setPreviewPhotoUrl(url);
    photoDialogRef.current?.showModal();
  };

  return (
    <div className="space-y-6">
      {activeTps && activeCap && activeCap.status !== "AMAN" && (
        <div
          role="alert"
          className={`rounded-xl border p-5 ${
            activeCap.status === "KRITIS"
              ? "border-[#B91C1C]/40 bg-[#FEE2E2]/70"
              : "border-[#D97706]/40 bg-[#FEF3C7]/75"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <AlertTriangle
                  className={`h-5 w-5 shrink-0 ${
                    activeCap.status === "KRITIS" ? "text-[#B91C1C]" : "text-[#B45309]"
                  }`}
                  aria-hidden="true"
                />
                <p
                  className={`text-sm font-extrabold ${
                    activeCap.status === "KRITIS" ? "text-[#B91C1C]" : "text-[#B45309]"
                  }`}
                >
                  {activeCap.status === "KRITIS"
                    ? `Peringatan Kapasitas Kritis (${activeCap.percent}%) — Bak ${activeTps.name} Hampir Penuh!`
                    : `Peringatan Waspada (${activeCap.percent}%) — Kapasitas ${activeTps.name} Mendekati Penuh`}
                </p>
              </div>
              <p className="text-xs leading-relaxed text-[#1B2A28]">
                Sistem menyarankan pengalihan setoran baru ke TPS berstatus Aman (&lt;70%) terdekat
                dan segera ajukan penjemputan armada ke TPA Sarimukti.
              </p>
              {redirectAlternatives.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {redirectAlternatives.map((alt) => (
                    <span
                      key={alt.id}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#1D5C53]/25 bg-white px-2.5 py-1 text-xs font-semibold text-[#1B2A28]"
                    >
                      <MapPin className="h-3.5 w-3.5 text-[#1D5C53]" aria-hidden="true" />
                      <span>
                        <strong>{alt.code}</strong> {alt.name} ({alt.distanceKm} km · sisa{" "}
                        {alt.remainingKg.toLocaleString("id-ID")} kg)
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/cctv"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3.5 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Cek CCTV AI</span>
              </Link>
              <Link
                href="/peta?tab=truk"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#D97706] px-3.5 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
              >
                <Truck className="h-4 w-4" aria-hidden="true" />
                <span>Peringatan Jemput TPA</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Form Setoran TPS */}
        <form
          onSubmit={handleSingleSubmit}
          className="min-w-0 space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:p-6"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
              <PlusCircle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-[#1B2A28]">Form Setoran Harian</h2>
              <p className="text-xs text-[#4B5E5B]">
                Catat volume masuk harian khusus untuk lokasi TPS Anda.
              </p>
            </div>
          </div>

          <div>
            <label htmlFor="deposit-tps" className="mb-1 block text-xs font-bold text-[#1B2A28]">
              Lokasi TPS <span className="text-[#B91C1C]">*</span>
            </label>
            {lockedTpsCode && activeTps ? (
              <div className="rounded-lg border border-[#1D5C53]/30 bg-[#E6F2EF]/60 px-3.5 py-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1B2A28]">
                    {activeTps.code} — {activeTps.name}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#4B5E5B]">
                  {activeTps.address} ({activeTps.kecamatan})
                </p>
              </div>
            ) : (
              <select
                id="deposit-tps"
                value={tpsCode}
                onChange={(e) => setTpsCode(e.target.value)}
                required
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3 text-sm text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
              >
                {tpsList.map((t) => (
                  <option key={t.id} value={t.code}>
                    {t.code} — {t.name} ({t.kecamatan})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="deposit-date" className="mb-1 block text-xs font-bold text-[#1B2A28]">
                Tanggal Setoran <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="deposit-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="deposit-volume" className="mb-1 block text-xs font-bold text-[#1B2A28]">
                Volume Sampah (kg) <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="deposit-volume"
                type="number"
                min={1}
                max={100000}
                step="0.1"
                required
                placeholder="Contoh: 450"
                value={volumeKg}
                onChange={(e) => setVolumeKg(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm tabular-nums text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#1B2A28]">Jenis Sampah</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {WASTE_TYPES.map((wt) => (
                <label
                  key={wt}
                  className={`flex min-h-[44px] min-w-0 cursor-pointer items-center gap-2 rounded-lg border px-2.5 text-xs font-semibold transition-colors sm:px-3 ${
                    wasteType === wt
                      ? "border-[#1D5C53] bg-[#E6F2EF] text-[#1D5C53]"
                      : "border-[#D1DDD9] bg-white text-[#4B5E5B]"
                  }`}
                >
                  <input
                    type="radio"
                    name="wasteType"
                    value={wt}
                    checked={wasteType === wt}
                    onChange={() => setWasteType(wt)}
                    className="accent-[#1D5C53]"
                  />
                  {wt}
                </label>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="deposit-notes" className="mb-1 block text-xs font-bold text-[#1B2A28]">
              Catatan Operasional (Opsional)
            </label>
            <input
              id="deposit-notes"
              type="text"
              maxLength={300}
              placeholder="Misal: Setoran gerobak RW 02, kondisi kering"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
            />
          </div>

          {formResult && (
            <div
              className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs ${
                formResult.ok
                  ? "border-[#15803D]/30 bg-[#DCFCE7] text-[#15803D]"
                  : "border-[#B91C1C]/30 bg-[#FEE2E2] text-[#B91C1C]"
              }`}
            >
              {formResult.ok ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <span>{formResult.msg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-4 text-sm font-bold text-white transition-colors hover:bg-[#B45309] disabled:opacity-60"
          >
            {submitting ? "Menyimpan Setoran & Bukti..." : "Simpan Setoran & Foto Bukti"}
          </button>
        </form>

        {/* Bukti Foto Kamera / Galeri + Stempel Datasheet Otomatis */}
        <div className="min-w-0 space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FEF3C7] text-[#B45309]">
                <Camera className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-[#1B2A28]">
                  Bukti Foto &amp; Datasheet Otomatis
                </h2>
                <p className="text-xs text-[#4B5E5B]">
                  Sistem otomatis menempelkan koordinat, waktu WIB, berat, &amp; petugas pada foto.
                </p>
              </div>
            </div>
          </div>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handlePhotoSelected}
            className="hidden"
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handlePhotoSelected}
            className="hidden"
          />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#1D5C53] px-4 text-sm font-bold text-white transition-colors hover:bg-[#15453E]"
            >
              <Camera className="h-4 w-4" />
              Ambil dari Kamera
            </button>
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-[#D1DDD9] bg-white px-4 text-sm font-bold text-[#1B2A28] transition-colors hover:bg-[#F3F6F4]"
            >
              <ImageIcon className="h-4 w-4 text-[#1D5C53]" />
              Pilih dari Galeri
            </button>
          </div>

          {/* Info Koordinat Aktif */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 text-[#1B2A28]">
              <MapPin className="h-4 w-4 shrink-0 text-[#D97706]" />
              <span>
                Koordinat:{" "}
                <strong className="font-mono tabular-nums">
                  {(gpsCoords?.lat ?? activeTps?.lat ?? 0).toFixed(6)},{" "}
                  {(gpsCoords?.lng ?? activeTps?.lng ?? 0).toFixed(6)}
                </strong>{" "}
                <span className="text-[#4B5E5B]">
                  ({gpsCoords?.source ?? "Koordinat TPS"})
                </span>
              </span>
            </div>
            <button
              type="button"
              onClick={refreshGps}
              className="inline-flex items-center gap-1 font-semibold text-[#1D5C53] hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Perbarui GPS
            </button>
          </div>

          {photoError && (
            <div className="flex items-start gap-2 rounded-lg border border-[#B91C1C]/30 bg-[#FEE2E2] px-3 py-2 text-xs text-[#B91C1C]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{photoError}</span>
            </div>
          )}

          {stampedPreview ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#0E2B26]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stampedPreview}
                  alt="Preview Foto Bukti Berstempel Datasheet"
                  className="max-h-72 w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#15803D]">
                  Stempel datasheet foto siap dikirim.
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={stampedPreview}
                    download={`bukti-${tpsCode}-${date}.jpg`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#D1DDD9] px-3 font-semibold text-[#1B2A28] hover:bg-[#F3F6F4]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Unduh Foto
                  </a>
                  <button
                    type="button"
                    onClick={clearPhoto}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#B91C1C]/30 px-3 font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D1DDD9] bg-[#F9FBF9] p-6 text-center">
              <Camera className="h-8 w-8 text-[#4B5E5B]" />
              <p className="mt-2 text-sm font-bold text-[#1B2A28]">
                Belum ada foto bukti dipilih
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#4B5E5B]">
                Ambil foto tumpukan/timbangan sampah lewat kamera atau pilih dari galeri. Stempel koordinat &amp; waktu ditambahkan otomatis.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Riwayat Setoran Lengkap */}
      <div className="min-w-0 space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#1B2A28]">Riwayat Setoran TPS</h2>
            <p className="text-xs text-[#4B5E5B]">
              Rekaman setoran harian lengkap beserta koordinat, petugas, dan bukti foto berstempel.
            </p>
          </div>
          <button
            type="button"
            onClick={exportHistoryPdf}
            disabled={deposits.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1D5C53] px-4 text-xs font-bold text-white transition-colors hover:bg-[#15453E] disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>Ekspor PDF</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">Total Catatan</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
              {summary.count} <span className="text-xs font-medium text-[#4B5E5B]">setoran</span>
            </p>
          </div>
          <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">Total Berat Masuk</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-[#1B2A28]">
              {summary.totalKg.toLocaleString("id-ID")} <span className="text-xs font-medium text-[#4B5E5B]">kg</span>
            </p>
          </div>
          <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-4 py-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">Potensi Terpilah</p>
            <p className="mt-1 text-xl font-extrabold tabular-nums text-[#1D5C53]">
              {summary.pct}%
            </p>
          </div>
        </div>

        {loadingHistory ? (
          <div className="py-8 text-center text-sm text-[#4B5E5B]">Memuat riwayat setoran...</div>
        ) : deposits.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[#D1DDD9] bg-[#F9FBF9] py-8 text-center text-sm text-[#4B5E5B]">
            Belum ada riwayat setoran tercatat untuk TPS ini.
          </div>
        ) : (
          <div
            className="table-wrapper"
            tabIndex={0}
            role="region"
            aria-label="Riwayat setoran TPS"
          >
            <table className="responsive-table">
              <thead className="border-b border-[#D1DDD9] bg-[#F9FBF9] text-[11px] font-bold uppercase tracking-wider text-[#4B5E5B]">
                <tr>
                  <th scope="col" className="px-4 py-3">Tanggal &amp; Jam</th>
                  <th scope="col" className="px-4 py-3">TPS</th>
                  <th scope="col" className="px-4 py-3">Jenis &amp; Berat</th>
                  <th scope="col" className="px-4 py-3">Koordinat</th>
                  <th scope="col" className="px-4 py-3">Petugas &amp; Catatan</th>
                  <th scope="col" className="px-4 py-3">Bukti Foto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D1DDD9]">
                {pagedDeposits.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F9FBF9]">
                    <th scope="row" className="px-4 py-3 text-left font-normal sm:whitespace-nowrap">
                      <div className="font-semibold text-[#1B2A28]">
                        {new Date(d.date).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </div>
                      <div className="font-mono text-[11px] text-[#4B5E5B]">
                        {new Date(d.createdAt).toLocaleTimeString("id-ID", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}{" "}
                        WIB
                      </div>
                    </th>
                    <td data-label="TPS" className="px-4 py-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1B2A28]">
                          {d.tps.code} — {d.tps.name}
                        </div>
                        <div className="text-xs text-[#4B5E5B]">{d.tps.kecamatan}</div>
                      </div>
                    </td>
                    <td data-label="Muatan" className="px-4 py-3 sm:whitespace-nowrap">
                      <div className="min-w-0">
                        <span className="inline-block rounded bg-[#E6F2EF] px-2 py-0.5 text-xs font-bold text-[#1D5C53]">
                          {d.wasteType}
                        </span>
                        <div className="mt-1 font-mono text-sm font-bold tabular-nums text-[#1B2A28]">
                          {d.volumeKg.toLocaleString("id-ID")} kg
                        </div>
                      </div>
                    </td>
                    <td data-label="Koordinat" className="px-4 py-3 font-mono text-xs tabular-nums text-[#4B5E5B]">
                      {d.photoLat !== null && d.photoLng !== null
                        ? `${d.photoLat.toFixed(5)}, ${d.photoLng.toFixed(5)}`
                        : "Belum tercatat"}
                    </td>
                    <td data-label="Petugas" className="px-4 py-3 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold text-[#1B2A28]">
                          {d.createdBy?.name || "Petugas TPS"}
                        </div>
                        <div className="text-[#4B5E5B]">{d.notes || "—"}</div>
                      </div>
                    </td>
                    <td data-label="Bukti Foto" className="px-4 py-3">
                      {d.photoUrl ? (
                        <button
                          type="button"
                          onClick={() => openPhotoModal(d.photoUrl!)}
                          className="group relative h-12 w-16 shrink-0 overflow-hidden rounded-md border border-[#D1DDD9]"
                          title="Klik untuk perbesar foto datasheet"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={d.photoUrl}
                            alt={`Bukti ${d.tps.code}`}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                        </button>
                      ) : (
                        <span className="text-xs text-[#4B5E5B]">Tanpa foto</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <PaginationBar
          page={safeHistoryPage}
          totalItems={deposits.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setHistoryPage}
          itemLabel="setoran"
        />
      </div>

      {/* Modal Preview Foto Bukti Full */}
      <dialog
        ref={photoDialogRef}
        className="m-auto w-[min(768px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-[#D1DDD9] bg-white p-0 shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-[#D1DDD9] px-4 py-3">
          <h3 className="text-sm font-bold text-[#1B2A28]">Bukti Foto Datasheet Setoran</h3>
          <button
            type="button"
            onClick={() => photoDialogRef.current?.close()}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#4B5E5B] hover:bg-[#F3F6F4]"
            aria-label="Tutup pratinjau"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {previewPhotoUrl && (
          <div className="bg-[#0E2B26] p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewPhotoUrl}
              alt="Foto Bukti Setoran Berstempel"
              className="max-h-[75vh] w-full object-contain"
            />
          </div>
        )}
      </dialog>
    </div>
  );
}
