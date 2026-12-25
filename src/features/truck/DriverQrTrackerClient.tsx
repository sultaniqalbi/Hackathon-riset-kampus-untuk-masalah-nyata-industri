"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, CheckCircle2, AlertTriangle, RefreshCw, Truck } from "lucide-react";

const MAX_RADIUS_METERS = 500;

function calcDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

type GpsPhase =
  | { status: "checking" }
  | { status: "error"; message: string }
  | { status: "out_of_range"; distanceMeters: number }
  | { status: "valid"; lat: number; lng: number; distanceMeters: number }
  | { status: "recorded" };

export function DriverQrTrackerClient({
  qrToken,
  locationType,
  locationCode,
  locationName,
  locationAddress,
  targetLat,
  targetLng,
}: {
  qrToken: string;
  locationType: "TPS" | "TPA";
  locationCode: string;
  locationName: string;
  locationAddress: string;
  targetLat: number;
  targetLng: number;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [phase, setPhase] = useState<GpsPhase>({ status: "checking" });
  // Selalu kosong tiap scan — tidak pernah disimpan ke localStorage (antisipasi ganti sopir/kenek)
  const [driverName, setDriverName] = useState("");
  const [plateNumber, setPlateNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const checkLocation = useCallback(() => {
    setSubmitError(null);
    setPhase({ status: "checking" });

    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setPhase({
        status: "error",
        message: "Perangkat ini tidak mendukung GPS. Aktifkan lokasi di browser HP Anda.",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const dist = calcDistanceMeters(lat, lng, targetLat, targetLng);
        if (dist > MAX_RADIUS_METERS) {
          setPhase({ status: "out_of_range", distanceMeters: dist });
        } else {
          setPhase({ status: "valid", lat, lng, distanceMeters: dist });
        }
      },
      (err) => {
        if (err.code === 1) {
          setPhase({
            status: "error",
            message:
              "Izin lokasi GPS ditolak. Izinkan akses lokasi pada browser agar sistem dapat memverifikasi posisi Anda di lokasi.",
          });
        } else {
          setPhase({
            status: "error",
            message:
              "Sinyal GPS belum terbaca. Pastikan GPS HP aktif lalu tekan Cek Ulang Lokasi.",
          });
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [targetLat, targetLng]);

  useEffect(() => {
    checkLocation();
  }, [checkLocation]);

  // Buka pop-up <dialog> otomatis HANYA saat GPS valid <= 500m
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (phase.status === "valid") {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [phase.status]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (phase.status !== "valid") return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/truck-scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrToken,
          driverName: driverName.trim(),
          plateNumber: plateNumber.trim().toUpperCase(),
          driverLat: phase.lat,
          driverLng: phase.lng,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 403 && data.error === "Melebihi batas lokasi") {
        setPhase({
          status: "out_of_range",
          distanceMeters: Number(data.distanceMeters ?? MAX_RADIUS_METERS + 1),
        });
        return;
      }
      if (!res.ok) {
        setSubmitError(data.error || "Gagal mencatat absensi truk.");
        return;
      }

      setDriverName("");
      setPlateNumber("");
      setPhase({ status: "recorded" });
    } catch {
      setSubmitError("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  // Setelah submit sukses: tampilkan CUMA "Absensi tercatat", selesai
  if (phase.status === "recorded") {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center bg-[#F9FBF9] px-4 py-12">
        <div
          role="status"
          className="rounded-xl border border-[#1D5C53] bg-white p-8 text-center"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#E6F2EF] text-[#1D5C53]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-[#1B2A28]">Absensi tercatat</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-center bg-[#F9FBF9] px-4 py-10">
      <div className="space-y-5 rounded-xl border border-[#D1DDD9] bg-white p-6">
        <div className="flex items-start justify-between gap-3 border-b border-[#D1DDD9] pb-4">
          <div className="min-w-0">
            <span className="inline-flex rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2 py-0.5 font-mono text-[11px] font-bold text-[#1D5C53]">
              QR {locationType} · {locationCode}
            </span>
            <h1 className="mt-2 text-xl font-extrabold text-[#1B2A28]">{locationName}</h1>
            <p className="mt-1 text-xs text-[#4B5E5B]">{locationAddress}</p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>

        {phase.status === "checking" && (
          <div role="status" className="space-y-3 py-4 text-center">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-3 border-[#1D5C53] border-t-transparent motion-reduce:animate-none" />
            <p className="text-sm font-bold text-[#1B2A28]">Memeriksa lokasi GPS Anda...</p>
            <p className="text-xs text-[#4B5E5B]">
              Sistem memverifikasi posisi dalam radius maksimal {MAX_RADIUS_METERS} meter dari
              lokasi {locationType}.
            </p>
          </div>
        )}

        {phase.status === "out_of_range" && (
          <div role="alert" className="space-y-4">
            <div className="rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-center">
              <AlertTriangle
                className="mx-auto h-8 w-8 text-[#B91C1C]"
                aria-hidden="true"
              />
              <h2 className="mt-2 text-lg font-extrabold text-[#B91C1C]">
                Melebihi batas lokasi
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[#1B2A28]">
                Posisi Anda saat ini berjarak{" "}
                <strong className="font-mono tabular-nums">
                  {phase.distanceMeters.toLocaleString("id-ID")} meter
                </strong>{" "}
                dari {locationName} (batas maksimal{" "}
                <strong className="font-mono">{MAX_RADIUS_METERS} meter</strong>). Mendekatlah ke
                area {locationType} lalu cek ulang lokasi.
              </p>
            </div>
            <button
              type="button"
              onClick={checkLocation}
              className="btn-tactile flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-white px-4 text-sm font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Cek Ulang Lokasi GPS</span>
            </button>
          </div>
        )}

        {phase.status === "error" && (
          <div role="alert" className="space-y-4">
            <div className="rounded-xl border border-[#B45309] bg-[#FEF3C7] p-4 text-sm text-[#1B2A28]">
              <p className="font-bold text-[#B45309]">Izin GPS Diperlukan</p>
              <p className="mt-1 text-xs leading-relaxed">{phase.message}</p>
            </div>
            <button
              type="button"
              onClick={checkLocation}
              className="btn-tactile flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-4 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Izinkan &amp; Cek Lokasi GPS</span>
            </button>
          </div>
        )}

        {phase.status === "valid" && (
          <div className="space-y-3 text-center">
            <p className="rounded-lg border border-[#1D5C53]/25 bg-[#E6F2EF] px-3 py-2 text-xs font-semibold text-[#1D5C53] tabular-nums">
              GPS terverifikasi · jarak {phase.distanceMeters} meter dari lokasi.
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              className="btn-tactile flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D97706] px-4 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              Buka Form Absensi Sopir
            </button>
          </div>
        )}
      </div>

      {/* Pop-up <dialog> Form Sopir — HANYA dirender saat GPS valid <= 500m */}
      {phase.status === "valid" && (
        <dialog
          ref={dialogRef}
          aria-labelledby="driver-checkin-title"
          className="m-auto w-[calc(100%-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-[#D1DDD9] bg-white p-0 text-[#1B2A28] shadow-xl"
        >
          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4 p-6">
            <div className="border-b border-[#D1DDD9] pb-3">
              <p className="font-mono text-[11px] font-bold text-[#1D5C53]">
                {locationType} · {locationName}
              </p>
              <h2 id="driver-checkin-title" className="mt-1 text-lg font-extrabold text-[#1B2A28]">
                Isi Data Absensi Truk
              </h2>
              <p className="mt-0.5 text-xs text-[#4B5E5B]">
                GPS terverifikasi dalam radius {phase.distanceMeters}m. Isi nama sopir yang bertugas
                saat ini dan nomor plat kendaraan.
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-3 text-xs font-semibold text-[#B91C1C]"
              >
                {submitError}
              </div>
            )}

            <div>
              <label
                htmlFor="driver-name-input"
                className="mb-1.5 block text-sm font-bold text-[#1B2A28]"
              >
                Nama Sopir <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="driver-name-input"
                name="driver_name_oneshot"
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="off"
                placeholder="Contoh: Hendra Kusuma"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3.5 text-base text-[#1B2A28]"
              />
            </div>

            <div>
              <label
                htmlFor="plate-number-input"
                className="mb-1.5 block text-sm font-bold text-[#1B2A28]"
              >
                Nomor Plat Kendaraan <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                id="plate-number-input"
                name="plate_number_oneshot"
                type="text"
                required
                minLength={4}
                maxLength={20}
                autoComplete="off"
                placeholder="Contoh: D 8820 XY"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3.5 font-mono text-base uppercase text-[#1B2A28]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-tactile flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06] disabled:opacity-60"
            >
              {submitting ? "Menyimpan..." : "Catat Absensi"}
            </button>
          </form>
        </dialog>
      )}
    </div>
  );
}
