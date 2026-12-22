"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, MapPin, CheckCircle2, AlertCircle, Upload, Trash2, ArrowUpRight } from "lucide-react";
import { MorphButton } from "@/components/motion/Primitives";

const AREA_PRESETS = [
  { label: "Sungai Cikapundung", lat: -6.8858, lng: 107.6085 },
  { label: "Sungai Citepus", lat: -6.9224, lng: 107.5892 },
  { label: "Sungai Citarum (Dayeuhkolot)", lat: -6.9882, lng: 107.6264 },
  { label: "Sungai Cidurian", lat: -6.9295, lng: 107.6481 },
  { label: "Pinggir Jalan / Lahan Kosong", lat: -6.9175, lng: 107.6191 },
];

const FIELD_CLASS =
  "min-h-[48px] w-full rounded-md border border-[#CBD7D3] bg-white px-3.5 text-base text-[#142220] placeholder:text-[#485B57]/70 transition-colors duration-150 hover:border-[#9CB0A9] focus:border-[#165249]";

export function LaporSampahClient() {
  const [title, setTitle] = useState("");
  const [riverOrArea, setRiverOrArea] = useState(AREA_PRESETS[0].label);
  const [locationName, setLocationName] = useState("");
  const [lat, setLat] = useState(String(AREA_PRESETS[0].lat));
  const [lng, setLng] = useState(String(AREA_PRESETS[0].lng));
  const [description, setDescription] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterPhone, setReporterPhone] = useState("");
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

  function handlePhotoSelect(file: File | null) {
    setPhoto(file);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
  }

  function useGps() {
    setGpsStatus(null);
    if (!navigator.geolocation) {
      setGpsStatus("Browser tidak mendukung GPS. Pilih area terdekat atau tulis alamat lengkap.");
      return;
    }
    setGpsStatus("Mengambil titik koordinat...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLng(pos.coords.longitude.toFixed(5));
        setGpsStatus("Koordinat GPS berhasil diperbarui.");
      },
      (err) => {
        setGpsStatus(
          err.code === 1
            ? "Izin lokasi ditolak. Pilih preset area di bawah atau tulis alamat lengkap."
            : "Gagal membaca lokasi GPS. Gunakan preset area atau tulis manual."
        );
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) {
      setResult({
        ok: false,
        text: "Bukti foto wajib dilampirkan (ambil dari kamera atau pilih dari galeri).",
      });
      return;
    }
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
      fd.append("reporterName", reporterName);
      fd.append("reporterPhone", reporterPhone);
      fd.append("photo", photo);

      const res = await fetch("/api/illegal-dumps", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Gagal mengirim laporan.");

      setResult({
        ok: true,
        text: "Laporan berhasil dicatat ke antrean verifikasi Admin TPS & Pemerintah serta tampil di Peta Sampah Liar.",
      });
      setTitle("");
      setLocationName("");
      setDescription("");
      setReporterName("");
      setReporterPhone("");
      handlePhotoSelect(null);
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : "Terjadi kesalahan." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Terbuka Tanpa Kartu */}
      <header className="border-b border-[#CBD7D3] pb-5">
        <h1 className="section-title text-balance text-[#142220]">
          Formulir pelaporan titik sampah
        </h1>
        <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-[#485B57]">
          Laporkan tumpukan sampah liar atau sampah di aliran sungai Bandung Raya tanpa perlu
          login. Laporan diteruskan langsung ke petugas TPS dan pemerintah.
        </p>
        <p className="mt-2 text-xs font-medium text-[#B91C1C]">Kolom bertanda * wajib diisi</p>
      </header>

      {result && (
        <div
          role={result.ok ? "status" : "alert"}
          className={
            result.ok
              ? "flex items-start gap-2.5 rounded-md border border-[#165249] bg-[#E6F1EE] p-4 text-sm font-medium text-[#165249]"
              : "flex items-start gap-2.5 rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
          }
        >
          {result.ok ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <div>
            <p>{result.text}</p>
            {result.ok && (
              <Link
                href="/peta?tab=liar"
                className="mt-1.5 inline-flex items-center gap-1 font-semibold underline underline-offset-4"
              >
                <span>Buka titik di Peta Sampah Liar</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Satu Lembar Formulir Berpemisah Garis Tipis (Menggantikan 5 Kartu Terpisah) */}
      <form
        onSubmit={handleSubmit}
        className="divide-y divide-[#CBD7D3] overflow-hidden rounded-xl border border-[#CBD7D3] bg-white"
      >
        {/* 1. Bukti Foto */}
        <section className="space-y-3 p-5 sm:p-6">
          <div>
            <h2 className="text-sm font-bold text-[#142220]">
              1. Bukti Foto Lokasi <span className="text-[#B91C1C]">*</span>
            </h2>
            <p className="mt-0.5 text-xs text-[#485B57]">
              Ambil langsung lewat kamera HP atau unggah dari galeri (JPG/PNG/WebP, maks 5 MB).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md bg-[#165249] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#0F3E37]">
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Ambil dari Kamera</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                capture="environment"
                onChange={(e) => handlePhotoSelect(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>

            <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border border-[#CBD7D3] bg-white px-4 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]">
              <Upload className="h-4 w-4 text-[#165249]" aria-hidden="true" />
              <span>Pilih dari Galeri</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handlePhotoSelect(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          </div>

          {previewUrl && (
            <div className="flex flex-col gap-3 rounded-md border border-[#CBD7D3] bg-[#F6F8F6] p-3 sm:flex-row sm:items-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Pratinjau bukti foto laporan"
                className="h-32 w-full rounded-md border border-[#CBD7D3] object-cover sm:h-24 sm:w-36 sm:shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#165249]">
                  Terpilih: {photo?.name}
                </p>
                <p className="mt-0.5 text-xs text-[#485B57]">
                  Foto akan dilampirkan pada peta laporan warga untuk verifikasi petugas.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePhotoSelect(null)}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3 text-xs font-semibold text-[#485B57] hover:border-[#B91C1C] hover:text-[#B91C1C]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hapus</span>
              </button>
            </div>
          )}
        </section>

        {/* 2. Judul & Deskripsi */}
        <section className="space-y-4 p-5 sm:p-6">
          <div>
            <label htmlFor="report-title" className="mb-1.5 block text-sm font-semibold text-[#142220]">
              2. Judul Pelaporan <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="report-title"
              name="title"
              type="text"
              required
              minLength={4}
              maxLength={120}
              placeholder="Contoh: Tumpukan sampah plastik di bantaran Sungai Cikapundung"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={FIELD_CLASS}
            />
          </div>

          <div>
            <label htmlFor="report-desc" className="mb-1.5 block text-sm font-semibold text-[#142220]">
              3. Detail Masalah &amp; Jenis Tumpukan <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="report-desc"
              name="description"
              rows={3}
              required
              minLength={8}
              maxLength={800}
              placeholder="Jelaskan jenis sampah (plastik, rumah tangga, puing), perkiraan volume, dan akses kendaraan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-md border border-[#CBD7D3] bg-white p-3.5 text-base text-[#142220] placeholder:text-[#485B57]/70 hover:border-[#9CB0A9] focus:border-[#165249]"
            />
          </div>
        </section>

        {/* 3. Lokasi */}
        <section className="space-y-4 p-5 sm:p-6">
          <div className="split-bar">
            <h2 className="text-sm font-bold text-[#142220]">
              4. Lokasi Kejadian <span className="text-[#B91C1C]">*</span>
            </h2>
            <button
              type="button"
              onClick={useGps}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3 text-xs font-semibold text-[#165249] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ambil GPS</span>
            </button>
          </div>

          {gpsStatus && (
            <p role="status" className="text-xs font-medium text-[#165249]">
              {gpsStatus}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="river-select" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Area / Sungai Terdekat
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
                className={FIELD_CLASS}
              >
                {AREA_PRESETS.map((p) => (
                  <option key={p.label} value={p.label}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="location-name" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Alamat Lengkap / Patokan <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="location-name"
                name="locationName"
                type="text"
                required
                placeholder="Misal: Dekat Jembatan Babakan Siliwangi"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                className={FIELD_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="lat" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Latitude
              </label>
              <input
                id="lat"
                type="number"
                step="any"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className={`${FIELD_CLASS} font-mono text-sm tabular-nums`}
              />
            </div>
            <div>
              <label htmlFor="lng" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Longitude
              </label>
              <input
                id="lng"
                type="number"
                step="any"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className={`${FIELD_CLASS} font-mono text-sm tabular-nums`}
              />
            </div>
          </div>
        </section>

        {/* 4. Data Pelapor + Submit */}
        <section className="space-y-5 p-5 sm:p-6">
          <h2 className="text-sm font-bold text-[#142220]">
            5. Data Pelapor <span className="text-[#B91C1C]">*</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="reporter-name" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Nama Lengkap <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="reporter-name"
                name="reporterName"
                type="text"
                required
                minLength={2}
                maxLength={100}
                placeholder="Nama Anda"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className={FIELD_CLASS}
              />
            </div>
            <div>
              <label htmlFor="reporter-phone" className="mb-1.5 block text-xs font-medium text-[#485B57]">
                Nomor HP / WhatsApp Aktif <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="reporter-phone"
                name="reporterPhone"
                type="tel"
                required
                pattern="[0-9+\-\s]{9,20}"
                placeholder="0812xxxxxxxx"
                value={reporterPhone}
                onChange={(e) => setReporterPhone(e.target.value)}
                className={`${FIELD_CLASS} font-mono text-sm tabular-nums`}
              />
            </div>
          </div>

          <MorphButton
            type="submit"
            state={submitting ? "loading" : "idle"}
            idleLabel="Kirim Laporan Sekarang"
            loadingLabel="Mengirim Laporan..."
            className="w-full"
          />
        </section>
      </form>
    </div>
  );
}
