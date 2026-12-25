"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type maplibregl from "maplibre-gl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronRight, Compass, MapPin, Minus, Plus } from "lucide-react";
import { EASE_STANDARD } from "@/components/motion/Primitives";

export interface ShowcaseTpsItem {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  statusLabel: "Aman" | "Waspada" | "Kritis";
  color: string;
}

interface ApiTpsRow {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  capacity?: {
    status: "AMAN" | "WASPADA" | "KRITIS";
  };
}

const BANDUNG_CENTER: { center: [number, number]; zoom: number } = {
  center: [107.615, -6.925],
  zoom: 11.4,
};

const STATUS_COLOR = {
  Aman: "#1D5C53",
  Waspada: "#B45309",
  Kritis: "#B91C1C",
} as const;

function normalizeStatus(status?: string): "Aman" | "Waspada" | "Kritis" {
  if (status === "KRITIS" || status === "Kritis") return "Kritis";
  if (status === "WASPADA" || status === "Waspada") return "Waspada";
  return "Aman";
}

export function LandingGisShowcase({
  initialTps,
}: {
  initialTps: ShowcaseTpsItem[];
}) {
  const prefersReduced = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);

  const [tpsList, setTpsList] = useState<ShowcaseTpsItem[]>(initialTps);
  const [selectedId, setSelectedId] = useState<string | null>(initialTps[0]?.id ?? null);
  const [popupPos, setPopupPos] = useState<{ x: number; y: number } | null>(null);
  const [inView, setInView] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);

  // Hydrate live TPS markers from existing GET /api/tps (zero backend change)
  useEffect(() => {
    let active = true;
    fetch("/api/tps")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: { tps?: ApiTpsRow[] } | null) => {
        if (!active || !json?.tps?.length) return;
        const mapped: ShowcaseTpsItem[] = json.tps
          .filter((row) => Number.isFinite(row.lat) && Number.isFinite(row.lng))
          .slice(0, 36)
          .map((row) => {
            const st = normalizeStatus(row.capacity?.status);
            return {
              id: row.id,
              code: row.code,
              name: row.name,
              kecamatan: row.kecamatan,
              lat: row.lat,
              lng: row.lng,
              statusLabel: st,
              color: STATUS_COLOR[st],
            };
          });
        if (mapped.length > 0) {
          setTpsList(mapped);
          setSelectedId((prev) => (prev && mapped.some((t) => t.id === prev) ? prev : mapped[0].id));
        }
      })
      .catch(() => {
        // Pertahankan initialTps saat offline
      });
    return () => {
      active = false;
    };
  }, []);

  // Lazy-mount MapLibre when section approaches viewport
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "260px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [inView]);

  const activeTps = useMemo(
    () => tpsList.find((t) => t.id === selectedId) ?? null,
    [tpsList, selectedId]
  );

  const updatePopupAnchor = useCallback(() => {
    const map = mapRef.current;
    const box = mapBoxRef.current;
    if (!map || !box || !activeTps) {
      setPopupPos(null);
      return;
    }
    const pt = map.project([activeTps.lng, activeTps.lat]);
    const padX = 112;
    const clampedX = Math.max(padX, Math.min(box.clientWidth - padX, pt.x));
    const clampedY = Math.max(82, Math.min(box.clientHeight - 24, pt.y));
    setPopupPos({ x: clampedX, y: clampedY });
  }, [activeTps]);

  // Boot live MapLibre GL JS with OSM tiles + official Kota/Kab Bandung GeoJSON
  useEffect(() => {
    if (!inView || !canvasRef.current || mapRef.current || mapFailed) return;
    let cancelled = false;

    async function initMap() {
      try {
        const ml = (await import("maplibre-gl")).default;
        if (cancelled || !canvasRef.current) return;

        const map = new ml.Map({
          container: canvasRef.current,
          center: BANDUNG_CENTER.center,
          zoom: BANDUNG_CENTER.zoom,
          minZoom: 9.2,
          maxZoom: 16.5,
          scrollZoom: false,
          dragRotate: false,
          attributionControl: false,
          style: {
            version: 8,
            transition: { duration: 200, delay: 0 },
            sources: {
              osm: {
                type: "raster",
                tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
                tileSize: 256,
                attribution: "© OpenStreetMap",
              },
            },
            layers: [
              {
                id: "osm-bandung-editorial",
                type: "raster",
                source: "osm",
                paint: {
                  "raster-saturation": -0.45,
                  "raster-brightness-min": 0.14,
                  "raster-contrast": 0.02,
                },
              },
            ],
          },
        });

        map.on("load", async () => {
          if (cancelled) return;
          try {
            const res = await fetch("/geo/real/kab-bandung-raya.geojson");
            if (res.ok) {
              const geo = await res.json();
              if (!cancelled) {
                map.addSource("showcase-bandung-bounds", { type: "geojson", data: geo });
                map.addLayer({
                  id: "showcase-kota-fill",
                  type: "fill",
                  source: "showcase-bandung-bounds",
                  filter: ["==", ["get", "kode"], "32.73"],
                  paint: { "fill-color": "#1D5C53", "fill-opacity": 0.06 },
                });
                map.addLayer({
                  id: "showcase-kota-line",
                  type: "line",
                  source: "showcase-bandung-bounds",
                  filter: ["==", ["get", "kode"], "32.73"],
                  paint: { "line-color": "#1D5C53", "line-width": 2.4 },
                });
                map.addLayer({
                  id: "showcase-kab-fill",
                  type: "fill",
                  source: "showcase-bandung-bounds",
                  filter: ["==", ["get", "kode"], "32.04"],
                  paint: { "fill-color": "#2E6F8E", "fill-opacity": 0.05 },
                });
                map.addLayer({
                  id: "showcase-kab-line",
                  type: "line",
                  source: "showcase-bandung-bounds",
                  filter: ["==", ["get", "kode"], "32.04"],
                  paint: {
                    "line-color": "#2E6F8E",
                    "line-width": 2,
                    "line-dasharray": [4, 2],
                  },
                });
              }
            }
          } catch {
            // Optional boundary overlay
          }

          mapRef.current = map;
          setMapReady(true);
        });
      } catch {
        if (!cancelled) setMapFailed(true);
      }
    }

    initMap();
    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, [inView, mapFailed]);

  // Keep speech-bubble popup anchored right above the selected pin during pan/zoom
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    updatePopupAnchor();
    map.on("move", updatePopupAnchor);
    map.on("zoom", updatePopupAnchor);
    map.on("resize", updatePopupAnchor);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedId(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      map.off("move", updatePopupAnchor);
      map.off("zoom", updatePopupAnchor);
      map.off("resize", updatePopupAnchor);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mapReady, updatePopupAnchor]);

  // Render colored teardrop GIS status pins
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    let cancelled = false;

    async function syncMarkers() {
      const ml = (await import("maplibre-gl")).default;
      if (cancelled || !mapRef.current) return;

      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];

      for (const tps of tpsList) {
        const isSelected = tps.id === selectedId;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", `${tps.name} — Status ${tps.statusLabel}`);
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.style.cssText = [
          "display:flex",
          "align-items:center",
          "justify-content:center",
          "width:34px",
          "height:34px",
          "border:none",
          "background:transparent",
          "cursor:pointer",
          `z-index:${isSelected ? "12" : "3"}`,
          `transform:${isSelected ? "scale(1.2)" : "scale(1)"}`,
          "transition:transform 160ms cubic-bezier(0.22,1,0.36,1)",
        ].join(";");

        btn.innerHTML = `<svg aria-hidden="true" width="26" height="32" viewBox="0 0 26 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M13 1C6.37 1 1 6.37 1 13C1 21.25 13 31 13 31C13 31 25 21.25 25 13C25 6.37 19.63 1 13 1Z" fill="${tps.color}" stroke="#FFFFFF" stroke-width="${isSelected ? "2.4" : "1.8"}"/>
          <circle cx="13" cy="12.5" r="4" fill="#FFFFFF"/>
        </svg>`;

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          setSelectedId(tps.id);
        });

        const marker = new ml.Marker({ element: btn, anchor: "bottom" })
          .setLngLat([tps.lng, tps.lat])
          .addTo(mapRef.current);
        markersRef.current.push(marker);
      }
    }

    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [tpsList, selectedId, mapReady]);

  // Smooth camera glide when activeTps changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !activeTps) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      map.jumpTo({ center: [activeTps.lng, activeTps.lat], zoom: 12.2 });
    } else {
      map.easeTo({ center: [activeTps.lng, activeTps.lat], zoom: 12.2, duration: 420 });
    }
  }, [activeTps, mapReady]);

  function handleZoomIn() {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ zoom: Math.min(16, map.getZoom() + 1.1), duration: prefersReduced ? 0 : 220 });
  }

  function handleZoomOut() {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({ zoom: Math.max(9.5, map.getZoom() - 1.1), duration: prefersReduced ? 0 : 220 });
  }

  function handleReset() {
    const map = mapRef.current;
    if (!map) return;
    if (prefersReduced) map.jumpTo(BANDUNG_CENTER);
    else map.easeTo({ ...BANDUNG_CENTER, duration: 420 });
  }

  return (
    <div
      ref={wrapperRef}
      className="relative overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#EDF3F1] shadow-xs"
    >
      <div className="grid lg:grid-cols-12 lg:items-stretch">
        {/* Panel Editorial Kiri Ringkas (Tanpa Daftar TPS & Tanpa Dash Oranye — Tinggi Menyesuaikan Isi) */}
        <div className="relative z-10 flex flex-col justify-center gap-4 bg-[#EDF3F1] p-6 sm:p-8 lg:col-span-4 lg:py-9 lg:pr-12 lg:[clip-path:polygon(0_0,88%_0,100%_50%,88%_100%,0_100%)]">
          <h2 id="peta-showcase-heading" className="section-title text-[#1B2A28]">
            Peta Interaktif TPS &amp; Wilayah
          </h2>
          <p className="max-w-[34ch] text-sm leading-relaxed text-[#4B5E5B]">
            Lihat kondisi setiap TPS di Bandung Raya dengan indikasi yang jelas sesuai lokasi.
          </p>
          <div className="pt-1">
            <Link
              href={activeTps ? `/peta?tab=tps&tps=${encodeURIComponent(activeTps.code)}` : "/peta"}
              className="btn-tactile group inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#1D5C53] px-6 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              <span>Buka Peta</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {/* Kanvas Peta Live MapLibre GL JS (Tinggi Mengikuti Panel Kiri di Desktop) */}
        <div
          ref={mapBoxRef}
          className="relative min-h-[300px] bg-[#E6F2EF] sm:min-h-[320px] lg:col-span-8 lg:-ml-10 lg:min-h-[270px]"
        >
          {(!mapReady || mapFailed) && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-[#E6F2EF] p-6 text-center"
            >
              <MapPin className="h-5 w-5 text-[#1D5C53]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#1D5C53]">
                {mapFailed
                  ? "Peta interaktif tersedia penuh di halaman Peta Geospasial."
                  : "Memuat peta interaktif Bandung Raya…"}
              </span>
            </div>
          )}

          {!mapFailed && (
            <div
              ref={canvasRef}
              aria-label="Peta interaktif TPS Kota dan Kabupaten Bandung"
              className={`absolute inset-0 h-full w-full transition-opacity duration-300 ${
                mapReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Speech-Bubble Popup Putih Tepat di Atas Pin Lokasi (Persis High-Fidelity Wireframe) */}
          <AnimatePresence>
            {activeTps && popupPos && mapReady && (
              <motion.div
                key={activeTps.id}
                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                transition={{ duration: prefersReduced ? 0.08 : 0.16, ease: EASE_STANDARD }}
                style={{
                  left: `${popupPos.x}px`,
                  top: `${popupPos.y - 38}px`,
                }}
                className="pointer-events-auto absolute z-20 -translate-x-1/2 -translate-y-full"
              >
                <Link
                  href={`/peta?tab=tps&tps=${encodeURIComponent(activeTps.code)}`}
                  aria-label={`Buka detail ${activeTps.name} (${activeTps.statusLabel}) di peta`}
                  className="group relative flex min-w-[150px] max-w-[min(210px,calc(100vw-3rem))] items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-white px-3.5 py-2.5 shadow-md transition-colors duration-150 hover:border-[#1D5C53] sm:min-w-[168px] sm:max-w-[230px] sm:gap-4 sm:px-4"
                >
                  <div className="min-w-0">
                    <span className="block truncate text-sm font-bold text-[#1B2A28]">
                      {activeTps.name}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B5E5B]">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: activeTps.color }}
                        aria-hidden="true"
                      />
                      <span>{activeTps.statusLabel}</span>
                    </span>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[#4B5E5B] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#1D5C53]"
                    aria-hidden="true"
                  />

                  {/* Ekor Segitiga Speech-Bubble Bawah */}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-r border-b border-[#D1DDD9] bg-white"
                  />
                </Link>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Kontrol Zoom & Reset (Kiri Bawah Peta) */}
          {mapReady && !mapFailed && (
            <div
              role="group"
              aria-label="Kontrol tampilan peta"
              className="absolute bottom-4 left-4 z-20 flex flex-col overflow-hidden rounded-lg border border-[#D1DDD9] bg-white shadow-sm lg:left-14"
            >
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Perbesar peta"
                className="flex h-10 w-10 items-center justify-center border-b border-[#D1DDD9] text-[#1B2A28] transition-colors duration-150 hover:bg-[#E6F2EF] hover:text-[#1D5C53] sm:h-8 sm:w-8"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Perkecil peta"
                className="flex h-10 w-10 items-center justify-center border-b border-[#D1DDD9] text-[#1B2A28] transition-colors duration-150 hover:bg-[#E6F2EF] hover:text-[#1D5C53] sm:h-8 sm:w-8"
              >
                <Minus className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset posisi peta ke seluruh Bandung Raya"
                className="flex h-10 w-10 items-center justify-center text-[#1D5C53] transition-colors duration-150 hover:bg-[#E6F2EF] sm:h-8 sm:w-8"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Kartu Legenda Putih Mengambang (Kanan Peta — Titik Bulat Bersih Persis Referensi) */}
          <div
            aria-label="Legenda status peta TPS dan batas wilayah"
            className="absolute right-3 bottom-3 z-20 max-w-[calc(100%-5rem)] rounded-xl border border-[#D1DDD9] bg-white/95 px-2.5 py-2 text-[11px] shadow-sm sm:top-1/2 sm:right-4 sm:bottom-auto sm:max-w-none sm:-translate-y-1/2 sm:px-3.5 sm:py-3 sm:text-xs"
          >
            <ul className="flex flex-wrap gap-x-2.5 gap-y-1 font-semibold text-[#1B2A28] sm:block sm:space-y-2">
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#1D5C53]" aria-hidden="true" />
                <span>Aman</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B45309]" aria-hidden="true" />
                <span>Waspada</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#B91C1C]" aria-hidden="true" />
                <span>Kritis</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#15453E]" aria-hidden="true" />
                <span>Kota</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2E6F8E]" aria-hidden="true" />
                <span>Kabupaten</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
