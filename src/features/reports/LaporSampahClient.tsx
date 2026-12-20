"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { MorphButton } from "@/components/motion/Primitives";

const AREA_PRESETS = [
  { label: "Sungai Cikapundung", lat: -6.8858, lng: 107.6085 },
  { label: "Sungai Citepus", lat: -6.9224, lng: 107.5892 },
  { label: "Sungai Citarum (Dayeuhkolot)", lat: -6.9882, lng: 107.6264 },
  { label: "Sungai Cidurian", lat: -6.9295, lng: 107.6481 },
  { label: "Pinggir Jalan / Lahan Kosong", lat: -6.9175, lng: 107.6191 },
];

export function LaporSampahClient() {
  const [title, setTitle] = useState("");
  const [riverOrArea, setRiverOrArea] = useState(AREA_PRESETS[0].label);
  const [locationName, setLocationName] = useState("");
  const [lat, setLat] = useState(String(AREA_PRESETS[0].lat));
  const [lng, setLng] = useState(String(AREA_PRESETS[0].lng));
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function useGps() {
    setGpsStatus(null);
    if (!navigator.geolocation) {
      setGpsStatus("Browser ini tidak mendukung akses GPS.");
      return;
    }
    setGpsStatus("Mencari koordinat GPS...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLng(pos.coords.longitude.toFixed(5));
        setGpsStatus("Koordinat GPS berhasil diambil.");
      },
      (err) => {
        setGpsStatus(
          err.code === 1
            ? "Izin lokasi ditolak. Aktifkan izin lokasi browser atau isi koordinat manual."
            : "Gagal membaca lokasi GPS. Gunakan preset area atau isi manual."
        );
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("riverOrArea", riverOrArea);
      fd.append("locationName", locationName);
      fd.append("lat", lat);
      fd.append("lng", lng);
      fd.append("description", description);
      if (photo) fd.append("photo", photo);

      const res = await fetch("/api/illegal-dumps", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengirim laporan.");

      setResult({
        ok: true,
        text: "Laporan titik sampah liar berhasil dikirim dan langsung muncul di Peta Titik Sampah Liar & daftar Terima Laporan.",
      });
      setTitle("");
      setLocationName("");
      setDescription("");
      setPhoto(null);
      setPreviewUrl(null);
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : "Terjadi kesalahan." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 sm:p-8">
      {result && (
        <div
          role={result.ok ? "status" : "alert"}
          className={
            result.ok
              ? "flex items-start gap-2 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-4 text-sm font-medium text-[#1D5C53]"
              : "flex items-start gap-2 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
          }
        >
          {result.ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />}
          <div>
            <p>{result.text}</p>
            {result.ok && (
              <Link href="/peta" className="mt-1 inline-block font-bold underline">
                Lihat di Peta Titik Sampah Liar →
              </Link>
            )}
          </div>
        </div>
      )}

      <div>
        <label htmlFor="report-title" className="mb-1 block text-sm font-medium text-[#1B2A28]">
          Judul Laporan <span aria-hidden="true" className="text-[#B91C1C]">*</span>
        </label>
        <input
          id="report-title"
          name="title"
          type="text"
          required
          minLength={4}
          maxLength={120}
          placeholder="Contoh: Tumpukan plastik di bantaran Sungai Cikapundung"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3.5 text-base text-[#1B2A28]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="river-select" className="mb-1 block text-sm font-medium text-[#1B2A28]">
            Area / Sungai Terdampak
          </label>
          <select
            id="river-select"
            value={riverOrArea}
            onChange={(e) => {
              const chosen = AREA_PRESETS.find((p) => p.label === e.target.value);
              setRiverOrArea(e.target.value);
              if (chosen) {
                setLat(String(chosen.lat));
                setLng(String(chosen.lng));
              }
            }}
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base text-[#1B2A28]"
          >
            {AREA_PRESETS.map((p) => (
              <option key={p.label} value={p.label}>{p.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="location-name" className="mb-1 block text-sm font-medium text-[#1B2A28]">
            Patokan Lokasi / Jalan <span aria-hidden="true" className="text-[#B91C1C]">*</span>
          </label>
          <input
            id="location-name"
            name="locationName"
            type="text"
            required
            placeholder="Misal: Dekat Jembatan Babakan Siliwangi"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3.5 text-base text-[#1B2A28]"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 items-end">
        <div>
          <label htmlFor="lat" className="mb-1 block text-sm font-medium text-[#1B2A28]">Latitude</label>
          <input
            id="lat"
            type="number"
            step="any"
            required
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base tabular-nums"
          />
        </div>
        <div>
          <label htmlFor="lng" className="mb-1 block text-sm font-medium text-[#1B2A28]">Longitude</label>
          <input
            id="lng"
            type="number"
            step="any"
            required
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-base tabular-nums"
          />
        </div>
        <button
          type="button"
          onClick={useGps}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border border-[#1D5C53] px-3 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          <span>Pakai GPS Saya</span>
        </button>
      </div>
      {gpsStatus && (
        <p role="status" className="text-xs font-medium text-[#4B5E5B]">
          {gpsStatus}
        </p>
      )}

      <div>
        <label htmlFor="report-desc" className="mb-1 block text-sm font-medium text-[#1B2A28]">
          Deskripsi Kondisi Lapangan <span aria-hidden="true" className="text-[#B91C1C]">*</span>
        </label>
        <textarea
          id="report-desc"
          name="description"
          rows={3}
          required
          minLength={8}
          placeholder="Jelaskan perkiraan jenis sampah, akses jalan gerobak/truk, dan kondisi sekitar..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full rounded-lg border border-[#D1DDD9] p-3.5 text-base text-[#1B2A28]"
        />
      </div>

      <div>
        <label htmlFor="report-photo" className="mb-1 flex items-center gap-1.5 text-sm font-medium text-[#1B2A28]">
          <Camera className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
          <span>Unggah Bukti Foto (JPG/PNG/WebP, maks 5 MB)</span>
        </label>
        <input
          id="report-photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            setPhoto(f);
            setPreviewUrl((prev) => {
              if (prev) URL.revokeObjectURL(prev);
              return f ? URL.createObjectURL(f) : null;
            });
          }}
          className="min-h-[48px] w-full rounded-lg border border-dashed border-[#1D5C53] bg-[#F9FBF9] p-3 text-sm"
        />
        {previewUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewUrl}
            alt="Pratinjau foto bukti laporan sampah"
            className="mt-3 h-44 w-full max-w-sm rounded-lg border border-[#D1DDD9] object-cover"
          />
        )}
      </div>

      <MorphButton
        type="submit"
        state={submitting ? "loading" : "idle"}
        idleLabel="Kirim Laporan Titik Sampah"
        loadingLabel="Mengirim Laporan..."
        className="w-full"
      />
    </form>
  );
}
