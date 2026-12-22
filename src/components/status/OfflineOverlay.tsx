"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, RefreshCw, WifiOff } from "lucide-react";

export function OfflineOverlay() {
  const [isOffline, setIsOffline] = useState(false);
  const [justReconnected, setJustReconnected] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true);
    }
    let reconnectTimer: number | null = null;

    const handleOffline = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      setJustReconnected(false);
      setIsOffline(true);
    };

    const handleOnline = () => {
      setIsOffline(false);
      setJustReconnected(true);
      reconnectTimer = window.setTimeout(() => {
        setJustReconnected(false);
        reconnectTimer = null;
      }, 3500);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
    };
  }, []);

  const handleRetryConnection = useCallback(async () => {
    setIsChecking(true);
    try {
      const res = await fetch(`/api/health?ping=${Date.now()}`, { cache: "no-store" });
      if (res.ok) {
        setIsOffline(false);
        setJustReconnected(true);
        window.setTimeout(() => setJustReconnected(false), 3500);
      }
    } catch {
      // Masih offline
    } finally {
      setIsChecking(false);
    }
  }, []);

  if (!isOffline && !justReconnected) return null;

  if (justReconnected && !isOffline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed top-4 left-1/2 z-[9999] flex -translate-x-1/2 items-center gap-2 rounded-lg bg-[#1D5C53] px-4 py-2.5 text-xs font-bold text-white shadow-lg sm:text-sm"
      >
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#86EFAC]" aria-hidden="true" />
        <span>Koneksi Internet Kembali Tersambung</span>
      </div>
    );
  }

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Koneksi Internet Terputus"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#1B2A28]/70 p-4"
    >
      <div className="w-full max-w-md space-y-5 rounded-xl border border-[#D1DDD9] bg-white p-6 text-center shadow-xl sm:p-7">
        <div className="flex justify-center" aria-hidden="true">
          <div className="flex h-20 w-20 items-center justify-center rounded-xl border border-[#FDE68A] bg-[#FEF3C7]">
            <WifiOff className="h-9 w-9 text-[#B45309]" />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-[#1B2A28]">Koneksi Internet Terputus</h2>
          <p className="text-xs leading-relaxed font-medium text-[#4B5E5B] sm:text-sm">
            Periksa jaringan Wi-Fi atau seluler Anda. Halaman GeoSirkul akan otomatis tersambung
            kembali begitu koneksi aktif. (Offline lebih dari 5 menit akan menutup sesi demi
            keamanan akun).
          </p>
        </div>

        <button
          type="button"
          onClick={handleRetryConnection}
          disabled={isChecking}
          className="btn-tactile flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-5 py-3 text-sm font-extrabold text-[#1B2A28] hover:bg-[#C76C06] disabled:opacity-70"
        >
          <RefreshCw className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`} aria-hidden="true" />
          <span>{isChecking ? "Memeriksa Koneksi..." : "Coba Hubungkan Ulang"}</span>
        </button>
      </div>
    </div>
  );
}
