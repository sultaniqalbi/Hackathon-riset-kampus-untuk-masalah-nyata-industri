"use client";

import { Fragment, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Home, Phone, RefreshCw } from "lucide-react";
import { RollingClockDigits } from "@/components/status/RollingDigit";
import { WasteSortMiniGame } from "@/components/status/WasteSortMiniGame";

interface MaintenanceConfig {
  enabled: boolean;
  title: string;
  message: string;
  start_time: string;
  end_time: string;
  contact_wa: string;
}

const DEFAULT_CONFIG: MaintenanceConfig = {
  enabled: false,
  title: "Pemeliharaan Terjadwal Sistem GeoSirkul",
  message:
    "Kami sedang melakukan pembaruan infrastruktur geospasial dan peningkatan keamanan layanan Kota & Kabupaten Bandung. Seluruh data TPS, laporan warga, dan jadwal armada tetap aman 100%.",
  start_time: "",
  end_time: "",
  contact_wa: "6281200001001",
};

function getWibClock(now: Date): { time: string; date: string } {
  try {
    const time = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
      .format(now)
      .replace(/\./g, ":");

    const date = new Intl.DateTimeFormat("id-ID", {
      timeZone: "Asia/Jakarta",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(now);

    return { time, date };
  } catch {
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      time: `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`,
      date: now.toDateString(),
    };
  }
}

function formatScheduleWindow(startIso: string, endIso: string): string | null {
  if (!startIso && !endIso) return null;
  const fmt = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return (
      new Intl.DateTimeFormat("id-ID", {
        timeZone: "Asia/Jakarta",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      })
        .format(d)
        .replace(/\./g, ":") + " WIB"
    );
  };
  const s = startIso ? fmt(startIso) : null;
  const e = endIso ? fmt(endIso) : null;
  if (s && e) return `${s} — ${e}`;
  return e ? `Estimasi selesai: ${e}` : s ? `Mulai: ${s}` : null;
}

export default function MaintenancePage() {
  const [config, setConfig] = useState<MaintenanceConfig>(DEFAULT_CONFIG);
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkNote, setCheckNote] = useState<string | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/status-pages/maintenance.json?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data && typeof data === "object") {
          const safeWa =
            typeof data.contact_wa === "string" && /^\d{8,15}$/.test(data.contact_wa)
              ? data.contact_wa
              : DEFAULT_CONFIG.contact_wa;
          setConfig({
            enabled: Boolean(data.enabled),
            title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : DEFAULT_CONFIG.title,
            message: typeof data.message === "string" && data.message.trim() ? data.message.trim() : DEFAULT_CONFIG.message,
            start_time: typeof data.start_time === "string" ? data.start_time.trim() : "",
            end_time: typeof data.end_time === "string" ? data.end_time.trim() : "",
            contact_wa: safeWa,
          });
        }
        setLoaded(true);
      })
      .catch(() => {
        if (active) setLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCheckStatus = useCallback(async () => {
    setIsChecking(true);
    setCheckNote(null);
    try {
      const [healthRes, cfgRes] = await Promise.all([
        fetch(`/api/health?t=${Date.now()}`, { cache: "no-store" }),
        fetch(`/status-pages/maintenance.json?t=${Date.now()}`, { cache: "no-store" }).catch(() => null),
      ]);
      const cfg = cfgRes && cfgRes.ok ? await cfgRes.json().catch(() => null) : null;
      const stillMaintenance =
        process.env.NEXT_PUBLIC_MAINTENANCE_MODE === "true" || Boolean(cfg?.enabled);

      if (healthRes.ok && !stillMaintenance) {
        window.location.href = "/";
        return;
      }
      setCheckNote(
        stillMaintenance
          ? "Sistem masih dalam jadwal pemeliharaan. Silakan coba beberapa saat lagi."
          : "Server GeoSirkul aktif dan normal! Klik 'Ke Beranda' untuk membuka layanan."
      );
    } catch {
      setCheckNote("Server sedang menyelesaikan proses pembaruan layanan.");
    } finally {
      setIsChecking(false);
    }
  }, []);

  const clock = now ? getWibClock(now) : { time: "--:--:--", date: "Waktu Indonesia Barat" };
  const scheduleLabel = formatScheduleWindow(config.start_time, config.end_time);

  let countdown: { hours: string; minutes: string; seconds: string; finished: boolean } | null = null;
  if (now && config.end_time) {
    const targetMs = new Date(config.end_time).getTime();
    if (!Number.isNaN(targetMs)) {
      const diffSec = Math.max(0, Math.floor((targetMs - now.getTime()) / 1000));
      const pad = (n: number) => String(n).padStart(2, "0");
      countdown = {
        hours: pad(Math.floor(diffSec / 3600)),
        minutes: pad(Math.floor((diffSec % 3600) / 60)),
        seconds: pad(diffSec % 60),
        finished: diffSec === 0,
      };
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:py-12">
      {/* Main Maintenance Card */}
      <div className="enter-soft overflow-hidden rounded-3xl border border-[#D1DDD9] bg-white shadow-[0_12px_36px_rgba(27,42,40,0.06)]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1D5C53] via-[#D97706] to-[#F59E0B]" />
        <div className="space-y-6 p-5 sm:p-7">
          {/* Top Hero: Brand Emblem + Heading */}
          <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#D1DDD9] bg-[#F9FBF9] p-3 shadow-xs sm:h-28 sm:w-28">
              <Image
                src="/images/geosirkul-icon.png"
                alt="Logo GeoSirkul"
                width={88}
                height={88}
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex-1 space-y-2">
              <h1 className="text-balance text-2xl leading-tight font-extrabold text-[#1B2A28] sm:text-3xl">
                {loaded ? config.title : "Memuat Informasi Pemeliharaan..."}
              </h1>
              <p className="text-sm leading-relaxed font-medium text-[#4B5E5B]">{config.message}</p>
            </div>
          </div>

          {/* Live WIB Rolling Clock & Operational Status / Countdown */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col justify-between rounded-2xl border border-[#D1DDD9] bg-[#F9FBF9] p-4 sm:p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-[#4B5E5B] uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#1D5C53]" aria-hidden="true" />
                  <span>Waktu Saat Ini (WIB)</span>
                </span>
                <span className="h-2 w-2 rounded-full bg-[#1D5C53]" />
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <RollingClockDigits
                  value={clock.time}
                  className="text-3xl font-extrabold tracking-tight text-[#1B2A28]"
                />
                <span className="text-xs font-extrabold text-[#D97706]">WIB</span>
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#4B5E5B]">{clock.date}</p>
            </div>

            <div className="surface-dark flex flex-col justify-between rounded-2xl bg-[#1D5C53] p-4 text-white sm:p-5">
              <div className="flex items-center justify-between text-[11px] font-extrabold tracking-wider text-[#86EFAC] uppercase">
                <span>{countdown ? "Estimasi Selesai" : "Status Data & Layanan"}</span>
                <span>Bandung Raya</span>
              </div>

              {countdown && !countdown.finished ? (
                <div className="mt-3 grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-1.5 sm:flex sm:gap-2">
                  {[
                    { val: countdown.hours, lbl: "Jam" },
                    { val: countdown.minutes, lbl: "Menit" },
                    { val: countdown.seconds, lbl: "Detik" },
                  ].map((unit, i) => (
                    <Fragment key={unit.lbl}>
                      {i > 0 && <span className="text-lg font-black text-[#FBBF24] sm:text-xl">:</span>}
                      <div className="min-w-0 rounded-xl bg-white/10 px-2 py-2 text-center sm:min-w-[60px] sm:px-3">
                        <RollingClockDigits
                          value={unit.val}
                          className="justify-center text-2xl font-extrabold text-white"
                        />
                        <p className="mt-1 text-[10px] font-bold tracking-wider text-[#E6F2EF] uppercase">
                          {unit.lbl}
                        </p>
                      </div>
                    </Fragment>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm leading-snug font-bold text-[#FEF3C7]">
                  Database GIS 431 Kelurahan, 157 TPS Resmi, &amp; laporan warga terenkripsi aman.
                </p>
              )}

              <p className="mt-2.5 text-xs font-semibold text-[#E6F2EF]/85">
                {scheduleLabel || "Pemantauan otomatis aktif · Posko GeoSirkul"}
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <button
              type="button"
              onClick={handleCheckStatus}
              disabled={isChecking}
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06] disabled:opacity-70"
            >
              <RefreshCw className={`h-4 w-4 ${isChecking ? "animate-spin" : ""}`} aria-hidden="true" />
              <span>{isChecking ? "Memeriksa Status..." : "Cek Status Sekarang"}</span>
            </button>

            <a
              href={`https://wa.me/${config.contact_wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#1D5C53]/30 bg-[#E6F2EF] px-5 py-3 text-sm font-bold text-[#1D5C53] hover:bg-[#D1DDD9]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Hubungi Admin via WhatsApp</span>
            </a>

            {!config.enabled && (
              <Link
                href="/"
                className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-5 py-3 text-sm font-bold text-[#1B2A28] hover:border-[#1D5C53]"
              >
                <Home className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
                <span>Ke Beranda</span>
              </Link>
            )}
          </div>

          {checkNote && (
            <p
              role="status"
              className="enter-soft rounded-xl border border-[#D1DDD9] bg-[#E6F2EF] px-4 py-3 text-xs font-bold text-[#1D5C53]"
            >
              {checkNote}
            </p>
          )}
        </div>
      </div>

      {/* Interactive 10-Round Waste Sorting Mini-Game */}
      <WasteSortMiniGame />
    </div>
  );
}
