"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, MapPin, CheckCircle2, AlertCircle, Upload } from "lucide-react";
import { MorphButton } from "@/components/motion/Primitives";
import { PhotoLightboxModal, type PhotoLightboxData } from "@/components/ui/PhotoLightboxModal";

const AREA_PRESETS = [
  { label: "Sungai Cikapundung", lat: -6.8858, lng: 107.6085 },
  { label: "Sungai Citepus", lat: -6.9224, lng: 107.5892 },
  { label: "Sungai Citarum (Dayeuhkolot)", lat: -6.9882, lng: 107.6264 },
  { label: "Sungai Cidurian", lat: -6.9295, lng: 107.6481 },
  { label: "Pinggir Jalan / Lahan Kosong", lat: -6.9175, lng: 107.6191 },
];

interface MyReportRow {
  id: string;
  title: string;
  locationName: string;
  status: "BARU" | "DIPROSES" | "SELESAI";
  processProofUrl?: string | null;
  processNote?: string | null;
  processedAt?: string | null;
  resolvedProofUrl?: string | null;
  resolvedNote?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
  handledBy?: { name: string } | null;
}

export function LaporSampahClient({
  defaultReporterName = "",
  initialUserNumber = null,
}: {
  defaultReporterName?: string;
  initialUserNumber?: number | null;
}) {
  const [title, setTitle] = useState("");
  const [riverOrArea, setRiverOrArea] = useState(AREA_PRESETS[0].label);
  const [locationName, setLocationName] = useState("");
  const [lat, setLat] = useState(String(AREA_PRESETS[0].lat));
  const [lng, setLng] = useState(String(AREA_PRESETS[0].lng));
  const [description, setDescription] = useState("");
  const [reporterName, setReporterName] = useState(defaultReporterName);
  const [reporterPhone, setReporterPhone] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [myReports, setMyReports] = useState<MyReportRow[]>([]);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoLightboxData | null>(null);
  const [userNumber, setUserNumber] = useState<number | null>(initialUserNumber);
  const [isNewUser, setIsNewUser] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [dailyLimit, setDailyLimit] = useState(5);
  const [hasPendingPreviousDay, setHasPendingPreviousDay] = useState(false);

  async function loadMyReports() {
    try {
      const res = await fetch("/api/illegal-dumps?mine=1", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setMyReports(data.reports || []);
      if (typeof data.userNumber === "number") setUserNumber(data.userNumber);
      setIsNewUser(Boolean(data.isNewUser));
      setTodayCount(Number(data.todayCount ?? 0));
      setDailyLimit(Number(data.dailyLimit ?? 5));
      setHasPendingPreviousDay(Boolean(data.hasPendingPreviousDay));
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    void loadMyReports();
  }, []);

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
      setGpsStatus("Browser tidak mendukung GPS. Silakan pilih area atau isi alamat lengkap.");
      return;
    }
    setGpsStatus("Mengambil titik koordinat...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(5));
        setLng(pos.coords.longitude.toFixed(5));
        setGpsStatus("Koordinat GPS berhasil diambil.");
      },
      (err) => {
        setGpsStatus(
          err.code === 1
            ? "Izin lokasi ditolak. Pilih area di atas atau tulis alamat lengkap."
            : "Gagal membaca lokasi GPS. Gunakan preset area atau tulis manual."
        );
      },
      { timeout: 10000 }
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!photo) {
      setResult({ ok: false, text: "Bukti foto wajib dilampirkan (ambil dari kamera atau galeri)." });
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
        text: "Terima kasih! Laporanmu sudah masuk ke antrean verifikasi Admin TPS & Pemerintah serta tampil di Peta Sampah Liar.",
      });
      setTitle("");
      setLocationName("");
      setDescription("");
      setReporterName(defaultReporterName);
      setReporterPhone("");
      handlePhotoSelect(null);
      await loadMyReports();
    } catch (err) {
      setResult({ ok: false, text: err instanceof Error ? err.message : "Terjadi kesalahan." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-white">
        <div className="h-2 w-full bg-[#1D5C53]" />
        <div className="space-y-3 p-4 sm:p-6">
          <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
            Formulir Pelaporan Titik Sampah
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5E5B]">
            Laporkan tumpukan sampah liar atau sampah di aliran sungai Bandung Raya. Maksimal{" "}
            <strong className="text-[#1B2A28]">{dailyLimit} laporan/hari</strong> per akun (reset
            harian 00:00 UTC) dan wajib ditangani petugas dalam 2×24 jam.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-[#B91C1C]">* Wajib diisi</span>
          </div>
          {hasPendingPreviousDay && (
            <p className="rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]">
              Laporan Anda dari hari sebelumnya masih berstatus BARU (belum ditanggapi petugas). Anda dapat mengirim laporan baru setelah petugas memprosesnya.
            </p>
          )}
        </div>
      </div>

      {result && (
        <div
          role={result.ok ? "status" : "alert"}
          className={
            result.ok
              ? "flex items-start gap-2.5 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-4 text-sm font-medium text-[#1D5C53]"
              : "flex items-start gap-2.5 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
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
              <Link href="/peta?tab=liar" className="mt-1 inline-block font-bold underline">
                Lihat titik di Peta Sampah Liar →
              </Link>
            )}
          </div>
        </div>
      )}

      {/* 1. Bukti Foto (Wajib) */}
      <section className="space-y-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 sm:p-6">
        <label className="block text-sm font-bold text-[#1B2A28]">
          1. Bukti Foto Lokasi <span className="text-[#B91C1C]">*</span>
        </label>
        <p className="text-xs text-[#4B5E5B]">Ambil langsung lewat kamera HP atau unggah dari galeri (JPG/PNG/WebP, maks 5 MB).</p>

        <div className="flex flex-wrap gap-2.5">
          <label className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1D5C53] px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#15453E] sm:w-auto">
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

          <label className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF] sm:w-auto">
            <Upload className="h-4 w-4" aria-hidden="true" />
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
          <div className="pt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Pratinjau bukti foto laporan"
              className="h-52 w-full max-w-md rounded-xl border border-[#D1DDD9] object-cover"
            />
            <p className="mt-1.5 text-xs font-medium text-[#1D5C53]">Foto terpilih: {photo?.name}</p>
          </div>
        )}
      </section>

      {/* 2. Judul & Deskripsi */}
      <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 sm:p-6">
        <div>
          <label htmlFor="report-title" className="mb-1.5 block text-sm font-bold text-[#1B2A28]">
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
            className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3.5 text-base text-[#1B2A28] focus:border-[#1D5C53]"
          />
        </div>

        <div>
          <label htmlFor="report-desc" className="mb-1.5 block text-sm font-bold text-[#1B2A28]">
            3. Deskripsi Detail Masalah / Jenis Tumpukan <span className="text-[#B91C1C]">*</span>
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
            className="w-full rounded-lg border border-[#D1DDD9] p-3.5 text-base text-[#1B2A28] focus:border-[#1D5C53]"
          />
        </div>
      </section>

      {/* 3. Lokasi */}
      <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#1B2A28]">
            4. Lokasi Kejadian <span className="text-[#B91C1C]">*</span>
          </h2>
          <button
            type="button"
            onClick={useGps}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#1D5C53] px-3 text-xs font-bold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Ambil Koordinat GPS</span>
          </button>
        </div>

        {gpsStatus && <p role="status" className="text-xs font-medium text-[#1D5C53]">{gpsStatus}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="river-select" className="mb-1 block text-xs font-medium text-[#4B5E5B]">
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
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm text-[#1B2A28]"
            >
              {AREA_PRESETS.map((p) => (
                <option key={p.label} value={p.label}>{p.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location-name" className="mb-1 block text-xs font-medium text-[#4B5E5B]">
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
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm text-[#1B2A28]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          <div>
            <label htmlFor="lat" className="mb-1 block text-xs font-medium text-[#4B5E5B]">Latitude</label>
            <input
              id="lat"
              type="number"
              step="any"
              required
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="lng" className="mb-1 block text-xs font-medium text-[#4B5E5B]">Longitude</label>
            <input
              id="lng"
              type="number"
              step="any"
              required
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm tabular-nums"
            />
          </div>
        </div>
      </section>

      {/* 4. Data Pelapor */}
      <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 sm:p-6">
        <h2 className="text-sm font-bold text-[#1B2A28]">
          5. Data Pelapor <span className="text-[#B91C1C]">*</span>
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reporter-name" className="mb-1 block text-xs font-medium text-[#4B5E5B]">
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
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm text-[#1B2A28]"
            />
          </div>
          <div>
            <label htmlFor="reporter-phone" className="mb-1 block text-xs font-medium text-[#4B5E5B]">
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
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm tabular-nums text-[#1B2A28]"
            />
          </div>
        </div>
      </section>

      <MorphButton
        type="submit"
        disabled={hasPendingPreviousDay || todayCount >= dailyLimit}
        state={submitting ? "loading" : "idle"}
        idleLabel="Kirim Laporan Sekarang"
        loadingLabel="Mengirim Laporan..."
        className="w-full"
      />

      {/* Riwayat & Status Tindak Lanjut Laporan User */}
      <section className="space-y-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#1B2A28]">Riwayat &amp; Status Laporan Saya</h2>
          <span className="text-xs text-[#4B5E5B] tabular-nums">{myReports.length} laporan</span>
        </div>
        {myReports.length === 0 ? (
          <p className="text-sm text-[#4B5E5B]">Belum ada laporan yang Anda kirim.</p>
        ) : (
          <div className="divide-y divide-[#D1DDD9]">
            {myReports.map((item) => (
              <div key={item.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#1B2A28]">{item.title}</p>
                    <p className="truncate text-xs text-[#4B5E5B]">
                      {item.locationName} · {new Date(item.createdAt).toLocaleDateString("id-ID")}
                      {item.handledBy?.name ? ` · Ditangani: ${item.handledBy.name}` : ""}
                    </p>
                  </div>
                  <span
                    className={
                      item.status === "SELESAI"
                        ? "rounded-md bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-bold text-[#1D5C53]"
                        : item.status === "DIPROSES"
                          ? "rounded-md bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-bold text-[#B45309]"
                          : "rounded-md bg-[#FEF2F2] px-2.5 py-0.5 text-xs font-bold text-[#B91C1C]"
                    }
                  >
                    {item.status === "BARU" ? "Menunggu (SLA 48j)" : item.status}
                  </span>
                </div>
                {(item.processProofUrl || item.resolvedProofUrl) && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {item.processProofUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxPhoto({
                            src: item.processProofUrl!,
                            title: item.title,
                            badge: "Bukti Diproses",
                            badgeTone: "process",
                            meta: item.processedAt
                              ? new Date(item.processedAt).toLocaleString("id-ID")
                              : undefined,
                            note: item.processNote,
                          })
                        }
                        className="flex w-full cursor-zoom-in items-start gap-2.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2 text-left transition-opacity hover:opacity-90"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.processProofUrl}
                          alt={`Bukti diproses ${item.title}`}
                          className="h-14 w-16 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0 text-[11px]">
                          <p className="font-bold text-[#B45309]">Bukti Diproses</p>
                          {item.processNote && (
                            <p className="line-clamp-2 text-[#1B2A28]">{item.processNote}</p>
                          )}
                          {item.processedAt && (
                            <p className="text-[10px] text-[#4B5E5B]">
                              {new Date(item.processedAt).toLocaleString("id-ID")}
                            </p>
                          )}
                        </div>
                      </button>
                    )}
                    {item.resolvedProofUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxPhoto({
                            src: item.resolvedProofUrl!,
                            title: item.title,
                            badge: "Bukti Selesai",
                            badgeTone: "done",
                            meta: item.resolvedAt
                              ? new Date(item.resolvedAt).toLocaleString("id-ID")
                              : undefined,
                            note: item.resolvedNote,
                          })
                        }
                        className="flex w-full cursor-zoom-in items-start gap-2.5 rounded-lg border border-[#1D5C53]/25 bg-[#E6F2EF] p-2 text-left transition-opacity hover:opacity-90"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.resolvedProofUrl}
                          alt={`Bukti selesai ${item.title}`}
                          className="h-14 w-16 shrink-0 rounded object-cover"
                        />
                        <div className="min-w-0 text-[11px]">
                          <p className="font-bold text-[#1D5C53]">Bukti Selesai</p>
                          {item.resolvedNote && (
                            <p className="line-clamp-2 text-[#1B2A28]">{item.resolvedNote}</p>
                          )}
                          {item.resolvedAt && (
                            <p className="text-[10px] text-[#4B5E5B]">
                              {new Date(item.resolvedAt).toLocaleString("id-ID")}
                            </p>
                          )}
                        </div>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
      <PhotoLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </form>
  );
}
