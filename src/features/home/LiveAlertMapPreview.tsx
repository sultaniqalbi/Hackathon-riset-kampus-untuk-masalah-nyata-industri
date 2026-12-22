"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Compass, MapPin, MousePointerClick, X } from "lucide-react";

interface ApiTps {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  currentVolumeKg: number;
  maxCapacityKg: number;
  capacity?: {
    percent: number;
    color: string;
    label: string;
  };
}

type NodeKind = "tps" | "tpa" | "truk" | "alert";

interface MapPinNode {
  id: string;
  kind: NodeKind;
  title: string;
  subtitle: string;
  description: string;
  percent?: number;
  statusLabel: string;
  color: string;
  xPct: number;
  yPct: number;
  icon: string;
  image: string;
  href: string;
}

const ICONS: Record<NodeKind, string> = {
  tpa: "/images/icon-tpa.jpg",
  tps: "/images/icon-tps.jpg",
  truk: "/images/icon-truk.jpg",
  alert: "/images/icon-sampah.jpg",
};

// Slot koordinat visual di atas ilustrasi peta 3D Bandung Raya (terkunci)
const TPS_SLOTS: Array<{ xPct: number; yPct: number }> = [
  { xPct: 33, yPct: 48 },
  { xPct: 47, yPct: 62 },
  { xPct: 71, yPct: 45 },
  { xPct: 78, yPct: 66 },
  { xPct: 40, yPct: 75 },
];

const STATIC_NODES: MapPinNode[] = [
  {
    id: "tpa-sarimukti",
    kind: "tpa",
    title: "TPA REGIONAL SARIMUKTI",
    subtitle: "Kec. Cipatat, Kab. Bandung Barat",
    description:
      "Luas ±25–43 Ha · beban ±1.500–2.000 ton/hari (overcapacity). Diperpanjang hingga 2027–2028 sebelum transisi ke TPPAS Legok Nangka (2029).",
    statusLabel: "Data Resmi · Aktif",
    color: "#1B2A28",
    xPct: 21,
    yPct: 25,
    icon: ICONS.tpa,
    image: "/images/hero-bandung-waste.jpg",
    href: "/peta?tab=truk",
  },
  {
    id: "truk-bandung-01",
    kind: "truk",
    title: "ARMADA PENGANGKUT MENUJU TPA",
    subtitle: "Kota & Kab. Bandung → TPA Sarimukti",
    description:
      "Pantau jadwal ritase dan rute landai armada pengangkut langsung dari tab Tracking Truk di menu Peta.",
    statusLabel: "Rute Resmi · Landai",
    color: "#D97706",
    xPct: 29,
    yPct: 37,
    icon: ICONS.truk,
    image: "/images/about-tps3r-sorting.jpg",
    href: "/peta?tab=truk",
  },
  {
    id: "alert-cikapundung",
    kind: "alert",
    title: "PEMANTAUAN SAMPAH LIAR & SUNGAI",
    subtitle: "DAS Cikapundung & Titik Rawan Bandung Raya",
    description:
      "Titik laporan aktif ditampilkan langsung dari laporan warga terverifikasi. Klik untuk melihat peta laporan.",
    statusLabel: "Pantau Laporan Warga",
    color: "#B91C1C",
    xPct: 58,
    yPct: 53,
    icon: ICONS.alert,
    image: "/images/hero-bandung-waste.jpg",
    href: "/peta?tab=liar",
  },
];

export function LiveAlertMapPreview() {
  const [tpsList, setTpsList] = useState<ApiTps[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filterKind, setFilterKind] = useState<NodeKind | "all">("all");

  useEffect(() => {
    let active = true;
    fetch("/api/tps")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { tps?: ApiTps[] } | null) => {
        if (active && data?.tps?.length) {
          setTpsList(data.tps.slice(0, TPS_SLOTS.length));
        }
      })
      .catch(() => {
        // Abaikan error jaringan pada preview beranda
      });
    return () => {
      active = false;
    };
  }, []);

  // Munculkan pop-up indikasi sampah otomatis setelah masuk
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSelectedId((prev) => prev ?? "alert-cikapundung");
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const pins = useMemo<MapPinNode[]>(() => {
    const tpsNodes: MapPinNode[] = tpsList.map((tps, idx) => {
      const slot = TPS_SLOTS[idx % TPS_SLOTS.length];
      const pct = tps.capacity?.percent ?? 0;
      const color = tps.capacity?.color || "#1D5C53";
      const label = tps.capacity?.label || "Aman";
      return {
        id: tps.id,
        kind: "tps",
        title: tps.name.toUpperCase(),
        subtitle: `Kec. ${tps.kecamatan} · ${tps.code}`,
        description: `Terisi ${Math.round(tps.currentVolumeKg).toLocaleString("id-ID")} dari ${Math.round(tps.maxCapacityKg).toLocaleString("id-ID")} kg kapasitas harian.`,
        percent: pct,
        statusLabel: `${pct}% · ${label}`,
        color,
        xPct: slot.xPct,
        yPct: slot.yPct,
        icon: ICONS.tps,
        image: "/images/about-tps3r-sorting.jpg",
        href: "/peta",
      };
    });
    return [...STATIC_NODES, ...tpsNodes];
  }, [tpsList]);

  const visiblePins = useMemo(
    () => (filterKind === "all" ? pins : pins.filter((p) => p.kind === filterKind)),
    [pins, filterKind]
  );

  const activePin = useMemo(
    () => pins.find((p) => p.id === selectedId) ?? null,
    [pins, selectedId]
  );

  // Posisi kartu info di atas peta (desktop/tablet)
  const cardPositionClass = useMemo(() => {
    if (!activePin) return "";
    const onRightHalf = activePin.xPct > 52;
    const onBottomHalf = activePin.yPct > 58;
    return [
      onRightHalf ? "sm:left-5 sm:right-auto" : "sm:right-5 sm:left-auto",
      onBottomHalf ? "sm:top-14 sm:bottom-auto" : "sm:bottom-16 sm:top-auto",
    ].join(" ");
  }, [activePin]);

  function handleLegendClick(kind: NodeKind) {
    const next = filterKind === kind ? "all" : kind;
    setFilterKind(next);
    const firstMatch = pins.find((p) => p.kind === kind);
    if (firstMatch && next !== "all") {
      setSelectedId(firstMatch.id);
    }
  }

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#E6F2EF] shadow-sm select-none">
      {/* Kanvas peta 3D diam & terkunci dengan rasio konsisten di semua ukuran layar */}
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-[16/9] lg:max-h-[560px]">
        <Image
          src="/images/bandung-3d-map.jpg"
          alt="Peta Ilustrasi 3D Bandung Raya dengan ikon TPA, TPS, Truk, dan Tumpukan Sampah"
          fill
          priority={false}
          sizes="(max-width: 1024px) 100vw, 80vw"
          className="pointer-events-none object-cover object-center"
        />

        {/* Vignette tipis agar pin 3D kontras dan bersih */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#134E4A]/25 via-transparent to-[#134E4A]/10" />

        {/* Label wilayah + petunjuk interaksi di bagian atas */}
        <div className="pointer-events-none absolute top-2.5 right-2.5 left-2.5 z-10 flex flex-wrap items-center justify-between gap-2 sm:top-3.5 sm:right-3.5 sm:left-3.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#134E4A] shadow-xs backdrop-blur-xs sm:px-2.5 sm:py-1 sm:text-[11px]">
              Kota Bandung
            </span>
            <span className="rounded-md bg-[#134E4A]/90 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-xs backdrop-blur-xs sm:px-2.5 sm:py-1 sm:text-[11px]">
              Kabupaten Bandung
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-[#D1DDD9] bg-white/95 px-3 py-1 text-[11px] font-semibold text-[#1B2A28] shadow-xs backdrop-blur-xs md:inline-flex">
              <MousePointerClick className="h-3.5 w-3.5 text-[#D97706]" aria-hidden="true" />
              <span>Klik ikon atau legenda untuk detail</span>
            </span>
            <Link
              href="/peta"
              className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#1D5C53] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm transition-colors hover:bg-[#15453E] sm:gap-1.5 sm:px-3 sm:text-[11px]"
            >
              <Compass className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              <span>Menu Peta</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Pin 3D timbul berikon Nano Banana */}
        {visiblePins.map((pin, idx) => {
          const isSelected = pin.id === selectedId;
          const isAlert = pin.kind === "alert";

          return (
            <motion.button
              key={pin.id}
              type="button"
              onClick={() => setSelectedId(isSelected ? null : pin.id)}
              aria-label={`${pin.title} (${pin.statusLabel})`}
              style={{
                left: `${pin.xPct}%`,
                top: `${pin.yPct}%`,
                transform: "translate(-50%, -100%)",
              }}
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{
                opacity: 1,
                scale: isSelected ? 1.12 : 1,
              }}
              whileHover={{ y: -2, scale: isSelected ? 1.14 : 1.07 }}
              whileTap={{ scale: 0.96 }}
              transition={{
                opacity: { duration: 0.25, delay: idx * 0.04 },
                scale: { duration: 0.16 },
              }}
              className="group absolute z-20 flex cursor-pointer flex-col items-center focus:outline-none"
            >
              {(isAlert || isSelected) && (
                <span
                  style={{ backgroundColor: pin.color }}
                  className="absolute top-0.5 h-7 w-7 animate-ping rounded-full opacity-35 sm:top-1 sm:h-9 sm:w-9"
                />
              )}

              {/* Badan pin: ikon Nano Banana + badge status/persen */}
              <div
                style={{ borderColor: pin.color }}
                className={`relative flex items-center gap-1 rounded-full border-2 bg-white p-0.5 pr-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.28)] transition-transform duration-150 sm:gap-1.5 sm:pr-2 ${
                  isSelected ? "ring-2 ring-[#1B2A28]" : ""
                }`}
              >
                <span className="relative h-5 w-5 shrink-0 overflow-hidden rounded-full border border-[#D1DDD9] bg-white sm:h-7 sm:w-7">
                  <Image
                    src={pin.icon}
                    alt={pin.kind}
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
                <span
                  style={{ backgroundColor: pin.color }}
                  className="rounded-full px-1.5 py-0.5 text-[9px] font-extrabold text-white tabular-nums sm:text-[10px]"
                >
                  {pin.kind === "tpa"
                    ? "TPA"
                    : pin.kind === "truk"
                      ? "TRUK"
                      : typeof pin.percent === "number"
                        ? `${pin.percent}%`
                        : "TPS"}
                </span>
              </div>

              {/* Tangkai & bayangan pin */}
              <span
                style={{ backgroundColor: pin.color }}
                className="h-2 w-0.5 rounded-b-full border-x border-white/80 sm:h-2.5 sm:w-1"
              />
              <span className="mt-0.5 h-1 w-3 rounded-full bg-black/30 blur-[1px] sm:h-1.5 sm:w-4" />
            </motion.button>
          );
        })}

        {/* Kartu info bergaya callout Polaroid di desktop/tablet */}
        <AnimatePresence mode="wait">
          {activePin && (
            <motion.div
              key={activePin.id}
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95, transition: { duration: 0.16 } }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={`hidden sm:block sm:absolute sm:z-30 sm:w-[272px] lg:w-[292px] ${cardPositionClass}`}
            >
              <div className="relative rounded-xl border-2 border-[#1B2A28] bg-[#FAF9F5] p-3 text-[#1B2A28] shadow-[0_14px_30px_rgba(19,78,74,0.28)]">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Tutup detail lokasi"
                  className="absolute top-2 right-2 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-[#1B2A28]/20 bg-white/95 text-[#1B2A28] transition-colors hover:bg-[#1B2A28] hover:text-white"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <div className="relative h-24 w-full overflow-hidden rounded-lg border border-[#1B2A28]/30 bg-[#E6F2EF]">
                  <Image
                    src={activePin.image}
                    alt={activePin.title}
                    fill
                    sizes="280px"
                    className="object-cover"
                  />
                  <span
                    style={{ backgroundColor: activePin.color }}
                    className="absolute bottom-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs"
                  >
                    {activePin.statusLabel}
                  </span>
                </div>

                <div className="mt-2.5 flex items-start gap-2">
                  <span className="relative mt-0.5 h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#D1DDD9] bg-white">
                    <Image
                      src={activePin.icon}
                      alt={activePin.kind}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-extrabold tracking-tight text-[#1B2A28] sm:text-sm">
                      {activePin.title}
                    </h3>
                    <p className="mt-0.5 flex items-start gap-1 text-[11px] font-semibold text-[#4B5E5B]">
                      <MapPin className="mt-0.5 h-3 w-3 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                      <span>{activePin.subtitle}</span>
                    </p>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2F423F]">
                  {activePin.description}
                </p>
                <Link
                  href={activePin.href}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1D5C53] underline decoration-[#1D5C53]/40 underline-offset-2 transition-colors hover:text-[#134E4A]"
                >
                  <span>Buka di Menu Peta</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Legenda mengambang di desktop/tablet */}
        <div className="pointer-events-auto hidden sm:flex sm:absolute sm:right-3 sm:bottom-3 sm:left-3 sm:z-20 sm:flex-wrap sm:items-end sm:justify-between sm:gap-2">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-[#1B2A28]/80 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-[#1B2A28] shadow-lg backdrop-blur-xs">
            <span className="mr-1 rounded-md bg-[#E6F2EF] px-2 py-0.5 text-[10px] font-black tracking-wider text-[#134E4A] uppercase">
              Legenda
            </span>
            {(
              [
                { kind: "tps", label: "TPS (%)" },
                { kind: "tpa", label: "TPA Sarimukti" },
                { kind: "truk", label: "Mobil Truk" },
                { kind: "alert", label: "Tumpukan Sampah" },
              ] as const
            ).map((item) => {
              const active = filterKind === item.kind;
              return (
                <button
                  key={item.kind}
                  type="button"
                  onClick={() => handleLegendClick(item.kind)}
                  title={`Filter / sorot ${item.label}`}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-0.5 transition-colors ${
                    active
                      ? "border-[#1D5C53] bg-[#E6F2EF] text-[#134E4A]"
                      : "border-transparent hover:border-[#D1DDD9] hover:bg-[#F9FBF9]"
                  }`}
                >
                  <span className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full border border-[#D1DDD9] bg-white">
                    <Image
                      src={ICONS[item.kind]}
                      alt={item.label}
                      fill
                      sizes="16px"
                      className="object-cover"
                    />
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
            <span className="hidden h-3.5 w-px bg-[#D1DDD9] lg:inline-block" aria-hidden="true" />
            <span className="hidden items-center gap-1 text-[10px] text-[#4B5E5B] lg:inline-flex">
              <span className="h-2 w-2 rounded-full bg-[#1D5C53]" /> Aman
              <span className="ml-1 h-2 w-2 rounded-full bg-[#D97706]" /> Waspada
              <span className="ml-1 h-2 w-2 rounded-full bg-[#B91C1C]" /> Krisis
            </span>
          </div>

          <Link
            href="/peta"
            className="inline-flex items-center gap-1 rounded-xl bg-[#1D5C53] px-3 py-2 text-[11px] font-bold text-white shadow-md transition-colors hover:bg-[#15453E]"
          >
            <span>Buka Peta Penuh</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Panel bawah khusus layar kecil (HP) agar tidak menutupi pin di peta */}
      <div className="space-y-2.5 border-t border-[#D1DDD9] bg-[#FAF9F5] p-3 sm:hidden">
        {activePin && (
          <div className="relative rounded-xl border border-[#1B2A28]/25 bg-white p-3 text-[#1B2A28] shadow-xs">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              aria-label="Tutup detail lokasi"
              className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full border border-[#D1DDD9] bg-[#F9FBF9] text-[#1B2A28]"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <div className="flex items-start gap-2.5 pr-7">
              <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#D1DDD9] bg-white">
                <Image src={activePin.icon} alt={activePin.kind} fill sizes="36px" className="object-cover" />
              </span>
              <div className="min-w-0 flex-1">
                <span
                  style={{ backgroundColor: activePin.color }}
                  className="inline-block rounded px-1.5 py-0.5 text-[10px] font-bold text-white"
                >
                  {activePin.statusLabel}
                </span>
                <h3 className="mt-1 text-xs font-extrabold text-[#1B2A28]">{activePin.title}</h3>
                <p className="text-[11px] text-[#4B5E5B]">{activePin.subtitle}</p>
              </div>
            </div>
            <p className="mt-1.5 text-xs text-[#2F423F]">{activePin.description}</p>
            <Link
              href={activePin.href}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1D5C53] underline"
            >
              <span>Buka di Menu Peta</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#1B2A28]">
          {(
            [
              { kind: "tps", label: "TPS (%)" },
              { kind: "tpa", label: "TPA" },
              { kind: "truk", label: "Truk" },
              { kind: "alert", label: "Sampah" },
            ] as const
          ).map((item) => {
            const active = filterKind === item.kind;
            return (
              <button
                key={item.kind}
                type="button"
                onClick={() => handleLegendClick(item.kind)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 ${
                  active
                    ? "border-[#1D5C53] bg-[#E6F2EF] text-[#134E4A]"
                    : "border-[#D1DDD9] bg-white"
                }`}
              >
                <span className="relative h-3.5 w-3.5 shrink-0 overflow-hidden rounded-full">
                  <Image src={ICONS[item.kind]} alt={item.label} fill sizes="14px" className="object-cover" />
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
          <Link
            href="/peta"
            className="ml-auto inline-flex items-center gap-1 rounded-lg bg-[#1D5C53] px-2.5 py-1 text-[11px] font-bold text-white"
          >
            <span>Peta Penuh</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
