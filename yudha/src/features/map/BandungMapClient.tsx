"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import type maplibregl from "maplibre-gl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Role, TpaCondition, TicketStatus } from "@prisma/client";
import {
  MapPin,
  Navigation,
  Truck,
  AlertTriangle,
  ExternalLink,
  CalendarClock,
  Eye,
  EyeOff,
  X,
  Clock,
  CheckCircle2,
  Pause,
  Play,
  QrCode,
} from "lucide-react";
import { formatKg, getSlopeCategory } from "@/lib/geo/bandung-math";
import { getJakartaDateIso, TRUCK_TIME_SLOTS } from "@/lib/constants";
import { SkeletonMapPanel } from "@/components/ui/Skeleton";
import { EASE_STANDARD, SharedPill } from "@/components/motion/Primitives";

function createRadiusRingGeoJson(
  lng: number,
  lat: number,
  radiusKm = 0.55,
  color = "#165249"
): GeoJSON.FeatureCollection {
  const points = 48;
  const coords: [number, number][] = [];
  const latDeg = radiusKm / 111.32;
  const lngDeg = radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180));
  for (let i = 0; i <= points; i++) {
    const theta = (i / points) * Math.PI * 2;
    coords.push([lng + lngDeg * Math.cos(theta), lat + latDeg * Math.sin(theta)]);
  }
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: { color },
        geometry: { type: "Polygon", coordinates: [coords] },
      },
    ],
  };
}

function computeBearingDeg(from: [number, number], to: [number, number]): number {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  return (Math.atan2(dx, dy) * 180) / Math.PI;
}

const TICKET_STAGE_META: Record<
  TicketStatus,
  { label: string; pct: number; isMoving: boolean; isCompleted: boolean }
> = {
  BOOKED: { label: "Dijadwalkan", pct: 25, isMoving: false, isCompleted: false },
  ON_THE_WAY: { label: "Dalam Pengiriman", pct: 60, isMoving: true, isCompleted: false },
  AT_TPA: { label: "Mengantre di TPA", pct: 84, isMoving: false, isCompleted: false },
  COMPLETED: { label: "Sudah Sampai di Lokasi Tujuan", pct: 100, isMoving: false, isCompleted: true },
  CANCELLED: { label: "Dibatalkan", pct: 0, isMoving: false, isCompleted: false },
};

type MapTab = "tps" | "liar" | "truk";

interface EnrichedTps {
  id: string;
  code: string;
  name: string;
  address: string;
  kecamatan: string;
  kelurahan: string;
  kabupatenKode: string;
  lat: number;
  lng: number;
  elevationM: number | null;
  slopePct: number | null;
  maxCapacityKg: number;
  currentVolumeKg: number;
  recycledTotalKg: number;
  acceptedTypes: string[];
  trustScore: number;
  capacity: {
    percent: number;
    status: "AMAN" | "WASPADA" | "KRITIS";
    label: string;
    color: string;
    badgeClass: string;
    remainingKg: number;
  };
  forecast: {
    avgDailyInKg: number;
    netGrowthPerDay: number;
    projected30dKg: number;
    willOverflow30d: boolean;
    daysToFull: number;
    estFullDateIso: string;
  };
  diversion: {
    id: string;
    code: string;
    name: string;
    distanceKm: number;
    remainingKg: number;
    slopePct: number;
  } | null;
}

interface EnrichedKelurahan {
  kode: string;
  name: string;
  kecamatanName: string;
  kabupatenKode: string;
  kabupatenName: string;
  lat: number;
  lng: number;
  dailyVolumeKg: number;
  status: { level: "HIJAU" | "KUNING" | "MERAH"; label: string; color: string };
  recommendedTps: {
    code: string;
    name: string;
    lat: number;
    lng: number;
    distanceKm: number;
    remainingKg: number;
    slopePct: number;
  } | null;
  recommendationText: string;
}

interface IllegalDumpItem {
  id: string;
  title: string;
  description: string;
  locationName: string;
  riverOrArea: string;
  lat: number;
  lng: number;
  photoUrl: string | null;
  status: "BARU" | "DIPROSES" | "SELESAI";
  reporterName?: string | null;
  createdAt: string;
}

interface TpaStatusItem {
  id: string;
  tpaName: string;
  lat: number;
  lng: number;
  condition: TpaCondition;
  maxTrucksPerSlot: number;
  note: string | null;
}

interface TruckTicketItem {
  id: string;
  ticketCode: string;
  tpsId: string;
  tps: { code: string; name: string; lat: number; lng: number };
  plateNumber: string;
  driverName: string;
  slotDate: string;
  slotWindow: string;
  status: TicketStatus;
  estimatedKg: number;
  currentLat: number | null;
  currentLng: number | null;
}

interface RouteResult {
  provider: string;
  recommended: {
    distanceKm: number;
    durationMin: number;
    estimatedSlopePct: number;
    slopeLabel: string;
    geometry: { type: "LineString"; coordinates: [number, number][] };
  };
  googleMapsUrl: string;
  label: string;
}

const TPA_SARIMUKTI = {
  lat: -6.8012,
  lng: 107.3504,
  name: "TPA Regional Sarimukti",
  slopePct: 12.5,
};

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

export function BandungMapClient({
  userRole,
  assignedTpsId = null,
  initialTab = "tps",
  initialTpsCode = null,
  initialReportId = null,
}: {
  userRole: Role | null;
  assignedTpsId?: string | null;
  initialTab?: MapTab;
  initialTpsCode?: string | null;
  initialReportId?: string | null;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const truckMarkerRef = useRef<maplibregl.Marker | null>(null);
  const rawKelGeoRef = useRef<GeoJSON.Feature[] | null>(null);
  const kelMapRef = useRef<Map<string, EnrichedKelurahan>>(new Map());
  const listenersAttachedRef = useRef(false);
  const deepLinkAppliedRef = useRef(false);
  const prefersReduced = useReducedMotion();
  const [truckSimPlaying, setTruckSimPlaying] = useState(true);

  const [activeTab, setActiveTab] = useState<MapTab>(initialTab);
  const [showAllData, setShowAllData] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [mapError, setMapError] = useState<string | null>(null);

  const [tpsList, setTpsList] = useState<EnrichedTps[]>([]);
  const [kelList, setKelList] = useState<EnrichedKelurahan[]>([]);
  const [dumps, setDumps] = useState<IllegalDumpItem[]>([]);
  const [tpaStatus, setTpaStatus] = useState<TpaStatusItem | null>(null);
  const [tickets, setTickets] = useState<TruckTicketItem[]>([]);
  const [isFallbackDate, setIsFallbackDate] = useState(false);

  const [selectedTps, setSelectedTps] = useState<EnrichedTps | null>(null);
  const [selectedKel, setSelectedKel] = useState<EnrichedKelurahan | null>(null);
  const [selectedDump, setSelectedDump] = useState<IllegalDumpItem | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeRoute, setActiveRoute] = useState<RouteResult | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);

  // Booking truk state
  const [slotDate, setSlotDate] = useState(() => getJakartaDateIso());
  const [bookTpsId, setBookTpsId] = useState(assignedTpsId || "");
  const [plateNumber, setPlateNumber] = useState("D 8820 XY");
  const [driverName, setDriverName] = useState("");
  const [slotWindow, setSlotWindow] = useState<string>(TRUCK_TIME_SLOTS[2]);
  const [estimatedKg, setEstimatedKg] = useState("4500");
  const [truckNotice, setTruckNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const canManageTpa = userRole === Role.PEMANTAU || userRole === Role.SUPER_ADMIN;
  const canBookTruck = userRole === Role.ADMIN_TPS || userRole === Role.SUPER_ADMIN;
  const lockBookingTps = userRole === Role.ADMIN_TPS && Boolean(assignedTpsId);

  const tpsByCode = useMemo(() => {
    const map = new Map<string, EnrichedTps>();
    for (const t of tpsList) map.set(t.code, t);
    return map;
  }, [tpsList]);

  // Count how many kelurahan belong to each TPS (One-to-Many)
  const kelCountByTpsCode = useMemo(() => {
    const map = new Map<string, number>();
    for (const k of kelList) {
      const code = k.recommendedTps?.code;
      if (code) map.set(code, (map.get(code) ?? 0) + 1);
    }
    return map;
  }, [kelList]);

  const loadTickets = useCallback(async (dateStr: string) => {
    const ticketRes = await fetch(`/api/truck-tickets?date=${encodeURIComponent(dateStr)}`)
      .then((r) => r.json())
      .catch(() => ({ tickets: [], tpaStatus: null, isFallbackDate: false }));
    setTickets(ticketRes.tickets || []);
    setIsFallbackDate(Boolean(ticketRes.isFallbackDate));
    if (ticketRes.tpaStatus) setTpaStatus(ticketRes.tpaStatus);
  }, []);

  useEffect(() => {
    let active = true;
    async function loadCore() {
      setDataLoading(true);
      try {
        const [tpsRes, kelRes, dumpRes] = await Promise.all([
          fetch("/api/tps").then((r) => r.json()).catch(() => ({ tps: [] })),
          fetch("/api/kelurahan").then((r) => r.json()).catch(() => ({ kelurahan: [] })),
          fetch("/api/illegal-dumps").then((r) => r.json()).catch(() => ({ reports: [] })),
        ]);
        if (!active) return;

        const nextTps: EnrichedTps[] = tpsRes.tps || [];
        setTpsList(nextTps);
        setBookTpsId((prev) => prev || assignedTpsId || nextTps[0]?.id || "");

        const nextKel: EnrichedKelurahan[] = kelRes.kelurahan || [];
        kelMapRef.current = new Map(nextKel.map((k) => [k.kode, k]));
        setKelList(nextKel);
        setDumps(dumpRes.reports || []);
      } finally {
        if (active) setDataLoading(false);
      }
    }
    loadCore();
    return () => {
      active = false;
    };
  }, [assignedTpsId]);

  useEffect(() => {
    loadTickets(slotDate);
  }, [slotDate, loadTickets]);

  // Open side drawer automatically for non-TPS tabs
  useEffect(() => {
    if (activeTab === "liar" || activeTab === "truk") {
      setDrawerOpen(true);
    }
  }, [activeTab]);

  // Deep-link auto-focus (?tps=CODE or ?report=ID) once map and backend data are ready
  useEffect(() => {
    if (deepLinkAppliedRef.current || !mapReady || dataLoading) return;
    if (!initialTpsCode && !initialReportId) return;

    const map = mapRef.current;
    if (!map) return;

    const moveCamera = (center: [number, number], zoom: number) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) map.jumpTo({ center, zoom });
      else map.easeTo({ center, zoom, duration: 450 });
    };

    if (initialTpsCode && tpsList.length > 0) {
      const targetCode = initialTpsCode.trim().toUpperCase();
      const match = tpsList.find(
        (t) => t.code.toUpperCase() === targetCode || t.id === initialTpsCode
      );
      if (match) {
        deepLinkAppliedRef.current = true;
        setActiveTab("tps");
        setSelectedTps(match);
        setSelectedKel(null);
        setDrawerOpen(true);
        moveCamera([match.lng, match.lat], 12.6);
        return;
      }
    }

    if (initialReportId && dumps.length > 0) {
      const match = dumps.find((d) => d.id === initialReportId);
      if (match) {
        deepLinkAppliedRef.current = true;
        setActiveTab("liar");
        setSelectedDump(match);
        setDrawerOpen(true);
        moveCamera([match.lng, match.lat], 14);
      }
    }
  }, [mapReady, dataLoading, initialTpsCode, initialReportId, tpsList, dumps]);

  // Init MapLibre GL JS (clean, full-screen, pure administrative boundaries)
  useEffect(() => {
    let cancelled = false;
    async function initMap() {
      if (!containerRef.current || mapRef.current) return;
      const ml = (await import("maplibre-gl")).default;
      const mlcontour = (await import("maplibre-contour")).default;
      if (cancelled || !containerRef.current) return;

      const demSource = new mlcontour.DemSource({
        url: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
        encoding: "terrarium",
        maxzoom: 13,
        worker: false,
      });
      demSource.setupMaplibre(ml);

      const map = new ml.Map({
        container: containerRef.current,
        center: [107.6191, -6.935],
        zoom: 10.4,
        maxZoom: 19,
        minZoom: 5,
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
            contours: {
              type: "vector",
              tiles: [
                demSource.contourProtocolUrl({
                  multiplier: 1,
                  thresholds: { 10: [50, 200], 12: [25, 100], 14: [10, 50] },
                  elevationKey: "ele",
                  levelKey: "level",
                  contourLayer: "contours",
                }),
              ],
              maxzoom: 15,
            },
          },
          layers: [
            {
              id: "osm-base",
              type: "raster",
              source: "osm",
              paint: {
                "raster-saturation": -0.45,
                "raster-brightness-min": 0.12,
              },
            },
            {
              id: "contour-lines",
              type: "line",
              source: "contours",
              "source-layer": "contours",
              paint: {
                "line-color": "#1D5C53",
                "line-opacity": 0.2,
                "line-width": ["match", ["get", "level"], 1, 1.2, 0.55],
              },
            },
          ],
        },
      });

      map.addControl(new ml.NavigationControl(), "top-right");
      map.addControl(new ml.ScaleControl({ maxWidth: 130, unit: "metric" }), "bottom-left");

      map.on("load", async () => {
        if (cancelled) return;

        // Batas administrasi murni Kota Bandung (32.73) & Kabupaten Bandung (32.04)
        try {
          const kabRes = await fetch("/geo/real/kab-bandung-raya.geojson");
          if (kabRes.ok) {
            const kabGeo = await kabRes.json();
            map.addSource("kab-bandung-raya", { type: "geojson", data: kabGeo });
            map.addLayer({
              id: "kota-bandung-line",
              type: "line",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.73"],
              paint: { "line-color": "#1D5C53", "line-width": 2.6 },
            });
            map.addLayer({
              id: "kab-bandung-line",
              type: "line",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.04"],
              paint: { "line-color": "#2E6F8E", "line-width": 2.2, "line-dasharray": [4, 2] },
            });

            // Label murni Kota Bandung & Kabupaten Bandung
            map.addSource("region-labels", {
              type: "geojson",
              data: {
                type: "FeatureCollection",
                features: [
                  {
                    type: "Feature",
                    properties: { title: "Kota Bandung" },
                    geometry: { type: "Point", coordinates: [107.6191, -6.9175] },
                  },
                  {
                    type: "Feature",
                    properties: { title: "Kabupaten Bandung" },
                    geometry: { type: "Point", coordinates: [107.615, -7.065] },
                  },
                ],
              },
            });
            map.addLayer({
              id: "region-labels-layer",
              type: "symbol",
              source: "region-labels",
              layout: {
                "text-field": ["get", "title"],
                "text-size": 14,
                "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
                "text-allow-overlap": true,
              },
              paint: {
                "text-color": "#1B2A28",
                "text-halo-color": "#FFFFFF",
                "text-halo-width": 2.2,
              },
            });
          }
        } catch {
          setMapError("Sebagian batas wilayah gagal dimuat.");
        }

        // Source cincin radius dampak sekitar TPS (fade-in 200ms saat TPS dipilih)
        map.addSource("tps-impact-radius", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "tps-impact-radius-fill",
          type: "fill",
          source: "tps-impact-radius",
          paint: {
            "fill-color": ["coalesce", ["get", "color"], "#165249"],
            "fill-opacity": 0,
          },
        });
        map.addLayer({
          id: "tps-impact-radius-line",
          type: "line",
          source: "tps-impact-radius",
          paint: {
            "line-color": ["coalesce", ["get", "color"], "#165249"],
            "line-width": 1.75,
            "line-dasharray": [3, 2],
            "line-opacity": 0,
          },
        });

        // Source rute aktif OSRM + lereng
        map.addSource("active-route", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "active-route-line",
          type: "line",
          source: "active-route",
          paint: { "line-color": "#D97706", "line-width": 5, "line-opacity": 0.94 },
          layout: { "line-cap": "round", "line-join": "round" },
        });

        mapRef.current = map;
        setMapReady(true);
      });
    }
    initMap();
    return () => {
      cancelled = true;
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      truckMarkerRef.current?.remove();
      truckMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Load kelurahan polygons ONCE lazily when needed (user clicks TPS OR toggles "Lihat Semua Data")
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || kelList.length === 0 || tpsList.length === 0) return;

    const activeTpsCode = showAllData ? "__ALL__" : selectedTps?.code ?? null;
    let cancelled = false;

    async function syncKelurahanPolygons() {
      const m = mapRef.current;
      if (!m) return;

      // State awal: jika tidak ada TPS dipilih & "Lihat Semua Data" OFF -> sembunyikan warna poligon
      if (!activeTpsCode) {
        if (m.getLayer("kel-status-fill")) m.setLayoutProperty("kel-status-fill", "visibility", "none");
        if (m.getLayer("kel-status-line")) m.setLayoutProperty("kel-status-line", "visibility", "none");
        return;
      }

      if (!rawKelGeoRef.current) {
        try {
          const [kotaRes, kabRes] = await Promise.all([
            fetch("/geo/real/kel-kota-bandung.geojson"),
            fetch("/geo/real/kel-kab-bandung.geojson"),
          ]);
          if (!kotaRes.ok || !kabRes.ok) {
            setMapError("Gagal memuat poligon kelurahan.");
            return;
          }
          const [kotaGeo, kabGeo] = await Promise.all([kotaRes.json(), kabRes.json()]);
          if (cancelled) return;
          rawKelGeoRef.current = [...kotaGeo.features, ...kabGeo.features];
        } catch {
          setMapError("Gagal memuat poligon kelurahan.");
          return;
        }
      }

      // Relasi One-to-Many: warna kelurahan mengikuti STATUS TPS yang menaunginya
      const features = rawKelGeoRef.current.map((f: GeoJSON.Feature) => {
        const kode = String(f.properties?.kode ?? "");
        const kel = kelMapRef.current.get(kode);
        const ownerCode = kel?.recommendedTps?.code ?? "";
        const ownerTps = ownerCode ? tpsByCode.get(ownerCode) : undefined;
        const pct = ownerTps?.capacity.percent ?? 50;
        const color = ownerTps?.capacity.color ?? "#16A34A";
        const statusLabel = ownerTps?.capacity.label ?? "Aman";

        return {
          ...f,
          properties: {
            ...f.properties,
            ownerTpsCode: ownerCode,
            ownerPercent: pct,
            statusColor: color,
            statusLabel,
          },
        };
      });

      const collection: GeoJSON.FeatureCollection = { type: "FeatureCollection", features };
      const existing = m.getSource("kelurahan-status") as maplibregl.GeoJSONSource | undefined;

      if (!existing) {
        m.addSource("kelurahan-status", { type: "geojson", data: collection });
        m.addLayer(
          {
            id: "kel-status-fill",
            type: "fill",
            source: "kelurahan-status",
            paint: {
              "fill-color": ["get", "statusColor"],
              "fill-opacity": 0.42,
            },
          },
          "kota-bandung-line"
        );
        m.addLayer(
          {
            id: "kel-status-line",
            type: "line",
            source: "kelurahan-status",
            paint: { "line-color": "#1B2A28", "line-width": 0.65, "line-opacity": 0.5 },
          },
          "kota-bandung-line"
        );

        if (!listenersAttachedRef.current) {
          listenersAttachedRef.current = true;
          m.on("click", "kel-status-fill", (ev) => {
            const kode = ev.features?.[0]?.properties?.kode;
            if (!kode) return;
            const found = kelMapRef.current.get(String(kode));
            if (found) {
              setSelectedKel(found);
              setDrawerOpen(true);
            }
          });
          m.on("mouseenter", "kel-status-fill", () => {
            m.getCanvas().style.cursor = "pointer";
          });
          m.on("mouseleave", "kel-status-fill", () => {
            m.getCanvas().style.cursor = "";
          });
        }
      } else {
        existing.setData(collection);
        m.setLayoutProperty("kel-status-fill", "visibility", "visible");
        m.setLayoutProperty("kel-status-line", "visibility", "visible");
      }

      const filterExpr =
        activeTpsCode === "__ALL__"
          ? null
          : (["==", ["get", "ownerTpsCode"], activeTpsCode] as maplibregl.FilterSpecification);
      m.setFilter("kel-status-fill", filterExpr);
      m.setFilter("kel-status-line", filterExpr);
    }

    syncKelurahanPolygons();
    return () => {
      cancelled = true;
    };
  }, [mapReady, kelList, tpsList, tpsByCode, selectedTps, showAllData]);

  // Markers per tab (TPS + TPA always visible on tps tab; warning icons on liar; truck markers on truk)
  useEffect(() => {
    let cancelled = false;
    async function syncMarkers() {
      const map = mapRef.current;
      if (!map || !mapReady) return;
      const ml = (await import("maplibre-gl")).default;
      if (cancelled) return;

      markersRef.current.forEach((mk) => mk.remove());
      markersRef.current = [];

      const moveCamera = (center: [number, number], zoom: number) => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) map.jumpTo({ center, zoom });
        else map.easeTo({ center, zoom, duration: 450 });
      };

      // Always render TPA Sarimukti marker on TPS & Truk tabs
      if (activeTab === "tps" || activeTab === "truk") {
        const tpaEl = document.createElement("div");
        tpaEl.style.cssText =
          "padding:4px 9px;border-radius:8px;background:#1B2A28;color:#fff;font-size:11px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);white-space:nowrap;";
        tpaEl.textContent = "TPA Sarimukti";
        markersRef.current.push(
          new ml.Marker({ element: tpaEl }).setLngLat([TPA_SARIMUKTI.lng, TPA_SARIMUKTI.lat]).addTo(map)
        );
      }

      if (activeTab === "tps") {
        for (const tps of tpsList) {
          const isSelected = selectedTps?.code === tps.code;
          const el = document.createElement("button");
          el.type = "button";
          el.setAttribute("aria-label", `${tps.name} — ${tps.capacity.percent}% (${tps.capacity.label})`);
          el.style.cssText = `min-width:44px;height:28px;padding:0 7px;border-radius:999px;background:${tps.capacity.color};border:${isSelected ? "3px solid #1B2A28" : "2px solid #FFFFFF"};box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800;font-variant-numeric:tabular-nums;transform:${isSelected ? "scale(1.12)" : "scale(1)"};`;
          el.textContent = `${tps.capacity.percent}%`;
          el.addEventListener("click", () => {
            setSelectedTps(tps);
            setSelectedKel(null);
            setDrawerOpen(true);
            moveCamera([tps.lng, tps.lat], Math.max(map.getZoom(), 12.2));
          });
          markersRef.current.push(new ml.Marker({ element: el }).setLngLat([tps.lng, tps.lat]).addTo(map));
        }
      }

      if (activeTab === "liar") {
        for (const dump of dumps) {
          const color = dump.status === "SELESAI" ? "#1D5C53" : dump.status === "DIPROSES" ? "#D97706" : "#B91C1C";
          const el = document.createElement("button");
          el.type = "button";
          el.setAttribute("aria-label", `Peringatan: ${dump.title}`);
          el.style.cssText = `width:32px;height:32px;border-radius:8px;background:${color};border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,.35);cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;`;
          el.innerHTML = `<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`;
          el.addEventListener("click", () => {
            setSelectedDump(dump);
            setDrawerOpen(true);
            moveCamera([dump.lng, dump.lat], 14);
          });
          markersRef.current.push(new ml.Marker({ element: el }).setLngLat([dump.lng, dump.lat]).addTo(map));
        }
      }

      if (activeTab === "truk") {
        for (const tk of tickets) {
          if (tk.currentLat == null || tk.currentLng == null) continue;
          const el = document.createElement("div");
          el.style.cssText =
            "padding:3px 8px;border-radius:999px;background:#D97706;color:#fff;font-size:10px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);white-space:nowrap;";
          el.textContent = tk.plateNumber;
          markersRef.current.push(new ml.Marker({ element: el }).setLngLat([tk.currentLng, tk.currentLat]).addTo(map));
        }
      }
    }
    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [activeTab, mapReady, tpsList, dumps, tickets, selectedTps]);

  // Sync TPS surrounding impact radius ring (fade-in 200ms)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource("tps-impact-radius") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    if (activeTab === "tps" && selectedTps) {
      src.setData(
        createRadiusRingGeoJson(selectedTps.lng, selectedTps.lat, 0.55, selectedTps.capacity.color)
      );
      map.setPaintProperty("tps-impact-radius-fill", "fill-opacity", 0.14);
      map.setPaintProperty("tps-impact-radius-line", "line-opacity", 0.72);
    } else {
      map.setPaintProperty("tps-impact-radius-fill", "fill-opacity", 0);
      map.setPaintProperty("tps-impact-radius-line", "line-opacity", 0);
      src.setData({ type: "FeatureCollection", features: [] });
    }
  }, [activeTab, selectedTps, mapReady]);

  // Sync active route line + Smooth SVG Truck Marker Interpolation & Bearing Rotation
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource("active-route") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;

    truckMarkerRef.current?.remove();
    truckMarkerRef.current = null;

    if (!activeRoute || activeRoute.recommended.geometry.coordinates.length < 2) {
      src.setData({ type: "FeatureCollection", features: [] });
      return;
    }

    const coords = activeRoute.recommended.geometry.coordinates;
    src.setData({
      type: "FeatureCollection",
      features: [{ type: "Feature", properties: {}, geometry: activeRoute.recommended.geometry }],
    });

    let rafId = 0;
    let cancelled = false;

    async function startTruckInterpolation() {
      const m = mapRef.current;
      if (!m || cancelled) return;
      const ml = (await import("maplibre-gl")).default;
      if (cancelled) return;

      const wrapper = document.createElement("div");
      wrapper.setAttribute("aria-label", "Posisi armada truk menuju TPA Sarimukti");
      wrapper.style.cssText =
        "width:34px;height:34px;border-radius:999px;background:#D97706;border:2.5px solid #FFFFFF;box-shadow:0 3px 10px rgba(20,34,32,0.35);display:flex;align-items:center;justify-content:center;color:#FFFFFF;will-change:transform;";
      const iconWrap = document.createElement("div");
      iconWrap.style.cssText =
        "display:flex;align-items:center;justify-content:center;transition:transform 160ms linear;";
      iconWrap.innerHTML = `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L19 21l-7-4-7 4 7-19z"/></svg>`;
      wrapper.appendChild(iconWrap);

      const initialBearing = computeBearingDeg(coords[0], coords[1]);
      iconWrap.style.transform = `rotate(${Math.round(initialBearing)}deg)`;

      const marker = new ml.Marker({ element: wrapper }).setLngLat(coords[0]).addTo(m);
      truckMarkerRef.current = marker;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce || !truckSimPlaying) return;

      // Precompute cumulative segment distances for uniform-speed interpolation
      const cumDist: number[] = [0];
      for (let i = 1; i < coords.length; i++) {
        const dx = coords[i][0] - coords[i - 1][0];
        const dy = coords[i][1] - coords[i - 1][1];
        cumDist.push(cumDist[i - 1] + Math.hypot(dx, dy));
      }
      const totalDist = cumDist[cumDist.length - 1] || 1;
      const loopDurationMs = 14000;
      const startTime = performance.now();

      const animate = (now: number) => {
        if (cancelled) return;
        const progress = ((now - startTime) % loopDurationMs) / loopDurationMs;
        const targetDist = progress * totalDist;
        let segIdx = 0;
        while (segIdx < cumDist.length - 2 && cumDist[segIdx + 1] < targetDist) {
          segIdx++;
        }
        const segLen = Math.max(cumDist[segIdx + 1] - cumDist[segIdx], 1e-9);
        const localT = (targetDist - cumDist[segIdx]) / segLen;
        const p0 = coords[segIdx];
        const p1 = coords[segIdx + 1];
        const lng = p0[0] + (p1[0] - p0[0]) * localT;
        const lat = p0[1] + (p1[1] - p0[1]) * localT;
        const bearing = computeBearingDeg(p0, p1);

        marker.setLngLat([lng, lat]);
        iconWrap.style.transform = `rotate(${Math.round(bearing)}deg)`;
        rafId = requestAnimationFrame(animate);
      };

      rafId = requestAnimationFrame(animate);
    }

    startTruckInterpolation();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      truckMarkerRef.current?.remove();
      truckMarkerRef.current = null;
    };
  }, [activeRoute, mapReady, truckSimPlaying]);

  async function calculateRoute(
    from: { lat: number; lng: number; slopePct?: number | null },
    to: { lat: number; lng: number; slopePct?: number | null },
    label: string
  ) {
    setRouteLoading(true);
    try {
      const qs = new URLSearchParams({
        fromLat: String(from.lat),
        fromLng: String(from.lng),
        toLat: String(to.lat),
        toLng: String(to.lng),
        fromSlopePct: String(from.slopePct ?? 4),
        toSlopePct: String(to.slopePct ?? 6),
      });
      const res = await fetch(`/api/routing?${qs.toString()}`);
      const data = await res.json();
      if (res.ok) {
        const accurateGoogleUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${from.lat},${from.lng}`)}&destination=${encodeURIComponent(`${to.lat},${to.lng}`)}&travelmode=driving`;
        setActiveRoute({ ...data, googleMapsUrl: accurateGoogleUrl, label });
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const center: [number, number] = [(from.lng + to.lng) / 2, (from.lat + to.lat) / 2];
        if (reduce) mapRef.current?.jumpTo({ center, zoom: 11.8 });
        else mapRef.current?.easeTo({ center, zoom: 11.8, duration: 450 });
      }
    } finally {
      setRouteLoading(false);
    }
  }

  async function updateTpaCondition(condition: TpaCondition) {
    setTruckNotice(null);
    const res = await fetch("/api/tpa-status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ condition }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setTruckNotice({ type: "err", text: data.error || "Gagal memperbarui status TPA." });
      return;
    }
    setTpaStatus(data.status);
    setTruckNotice({
      type: "ok",
      text: `Status TPA diperbarui menjadi ${condition} (kuota ${data.status.maxTrucksPerSlot} truk/slot).`,
    });
  }

  async function handleBookTruck(e: React.FormEvent) {
    e.preventDefault();
    setTruckNotice(null);
    const res = await fetch("/api/truck-tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tpsId: bookTpsId,
        plateNumber,
        driverName,
        slotDate,
        slotWindow,
        estimatedKg: Number(estimatedKg),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setTruckNotice({ type: "err", text: data.error || "Gagal memesan slot." });
      return;
    }
    setTruckNotice({
      type: "ok",
      text: `Tiket ${data.ticket.ticketCode} berhasil dipesan untuk slot ${slotWindow}.`,
    });
    setDriverName("");
    loadTickets(slotDate);
  }

  async function advanceTruckStatus(id: string, status: TicketStatus) {
    const res = await fetch("/api/truck-tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      loadTickets(slotDate);
    } else {
      const data = await res.json().catch(() => ({}));
      setTruckNotice({ type: "err", text: data.error || "Gagal memperbarui status tiket." });
    }
  }

  const slotCounts = new Map<string, number>();
  for (const tk of tickets) {
    if (tk.slotDate === slotDate && tk.status !== TicketStatus.CANCELLED) {
      slotCounts.set(tk.slotWindow, (slotCounts.get(tk.slotWindow) ?? 0) + 1);
    }
  }
  const maxPerSlot = tpaStatus?.maxTrucksPerSlot ?? 4;

  function canAdvanceTicket(tk: TruckTicketItem): boolean {
    if (userRole === Role.PEMANTAU || userRole === Role.SUPER_ADMIN) return true;
    if (userRole === Role.ADMIN_TPS) {
      return !assignedTpsId || tk.tpsId === assignedTpsId;
    }
    return false;
  }

  const activeTpsKelCount = selectedTps ? kelCountByTpsCode.get(selectedTps.code) ?? 0 : 0;

  return (
    <div className="relative h-[calc(100dvh-64px)] w-full overflow-hidden bg-[#E6F1EE]">
      {/* Full-Screen MapLibre Canvas */}
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Peta interaktif Kota Bandung dan Kabupaten Bandung"
      />

      {!mapReady && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#F6F8F6]/90 p-6"
        >
          <div className="skeleton-shimmer h-10 w-56 rounded-md bg-[#E6F1EE]" />
          <span className="text-xs font-semibold text-[#165249]">Memuat peta Bandung Raya…</span>
        </div>
      )}

      {/* Floating Minimal Control Bar (Top Left, 320px-safe) */}
      <div className="absolute top-3 right-14 left-3 z-10 flex flex-wrap items-center gap-2">
        <div
          role="tablist"
          aria-label="Layer peta"
          className="flex flex-wrap gap-1 rounded-xl border border-[#CBD7D3] bg-white/95 p-1 shadow-md backdrop-blur-sm"
        >
          {[
            { id: "tps" as const, label: "TPS & Wilayah", icon: MapPin },
            { id: "liar" as const, label: "Sampah Liar", icon: AlertTriangle },
            { id: "truk" as const, label: "Tracking Truk", icon: Truck },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={
                  active
                    ? "relative inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-white"
                    : "relative inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold text-[#165249] transition-colors duration-150 hover:bg-[#E6F1EE]"
                }
              >
                {active && <SharedPill layoutId="map-tab-pill" className="bg-[#165249]" />}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "tps" && (
          <button
            type="button"
            aria-pressed={showAllData}
            onClick={() => setShowAllData((v) => !v)}
            className={
              showAllData
                ? "inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#165249] px-3.5 py-2 text-xs font-semibold text-white shadow-md transition-colors duration-150 hover:bg-[#0F3E37]"
                : "inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#165249] shadow-md backdrop-blur-sm transition-colors duration-150 hover:bg-[#E6F1EE]"
            }
          >
            {showAllData ? (
              <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{showAllData ? "Sembunyikan Warna Wilayah" : "Lihat Semua Data"}</span>
          </button>
        )}
      </div>

      {/* Context Drawer Slide-Over (220ms: Kanan di Desktop, Bottom Sheet di HP) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.aside
            key="map-context-drawer"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 24, y: 16 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 20, y: 12 }}
            transition={{ duration: prefersReduced ? 0.08 : 0.22, ease: EASE_STANDARD }}
            className="fixed inset-x-0 bottom-0 z-30 max-h-[72dvh] overflow-y-auto overscroll-contain rounded-t-2xl border border-[#CBD7D3] bg-white/98 p-4 shadow-2xl backdrop-blur-sm md:absolute md:inset-x-auto md:top-16 md:right-3 md:bottom-16 md:z-20 md:max-h-none md:w-full md:max-w-sm md:rounded-xl"
          >
            {/* Mobile Bottom Sheet Grab Handle */}
            <div className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-[#CBD7D3] md:hidden" aria-hidden="true" />
            <div className="split-bar mb-3 border-b border-[#CBD7D3] pb-2.5">
              <span className="truncate text-xs font-bold text-[#165249]">
                {activeTab === "tps"
                  ? selectedKel
                    ? "Detail Kelurahan"
                    : "Detail TPS"
                  : activeTab === "liar"
                    ? "Laporan Sampah Liar & Sungai"
                    : "Tracking Truk & TPA Sarimukti"}
              </span>
              <button
                type="button"
                aria-label="Tutup panel detail"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-md text-[#485B57] transition-colors duration-150 hover:bg-[#E6F1EE] hover:text-[#165249]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {mapError && (
              <div
                role="alert"
                className="mb-3 rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#B91C1C]"
              >
                {mapError}
              </div>
            )}

            {dataLoading && <SkeletonMapPanel />}

            {/* DETAIL KELURAHAN */}
            {!dataLoading && activeTab === "tps" && selectedKel && (
              <div className="space-y-3 text-xs">
                <div>
                  <h2 className="text-base font-bold text-[#142220]">{selectedKel.name}</h2>
                  <p className="text-[#485B57]">
                    Kec. {selectedKel.kecamatanName}, {selectedKel.kabupatenName}
                  </p>
                </div>
                {selectedKel.recommendedTps && (
                  <dl className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
                    <div className="split-bar py-2">
                      <dt className="text-[#485B57]">TPS Pengampu</dt>
                      <dd className="text-right font-semibold text-[#142220]">
                        {selectedKel.recommendedTps.name}
                      </dd>
                    </div>
                    <div className="split-bar py-2">
                      <dt className="text-[#485B57]">Kapasitas TPS</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#165249]">
                        {tpsByCode.get(selectedKel.recommendedTps.code)?.capacity.percent ?? 0}% (
                        {tpsByCode.get(selectedKel.recommendedTps.code)?.capacity.label ?? "Aman"})
                      </dd>
                    </div>
                    <div className="split-bar py-2">
                      <dt className="text-[#485B57]">Jarak &amp; Sisa</dt>
                      <dd className="font-mono text-[#485B57]">
                        {selectedKel.recommendedTps.distanceKm} km /{" "}
                        {formatKg(selectedKel.recommendedTps.remainingKg)}
                      </dd>
                    </div>
                  </dl>
                )}
                {selectedTps && (
                  <button
                    type="button"
                    onClick={() => setSelectedKel(null)}
                    className="inline-flex min-h-[40px] items-center rounded-md text-xs font-semibold text-[#165249] hover:underline"
                  >
                    Kembali ke detail {selectedTps.name}
                  </button>
                )}
              </div>
            )}

            {/* DETAIL TPS */}
            {!dataLoading && activeTab === "tps" && selectedTps && !selectedKel && (
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#485B57]">
                    {selectedTps.code}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-semibold tabular-nums ${selectedTps.capacity.badgeClass}`}
                  >
                    {selectedTps.capacity.label} {selectedTps.capacity.percent}%
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-[#142220]">{selectedTps.name}</h2>
                  <p className="text-xs text-[#485B57]">{selectedTps.address}</p>
                </div>

                <dl className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3] text-xs">
                  <div className="split-bar py-2">
                    <dt className="text-[#485B57]">Volume / Kapasitas</dt>
                    <dd className="font-mono font-semibold tabular-nums text-[#142220]">
                      {formatKg(selectedTps.currentVolumeKg)} / {formatKg(selectedTps.maxCapacityKg)}
                    </dd>
                  </div>
                  <div className="split-bar py-2">
                    <dt className="text-[#485B57]">Wilayah Dinaungi</dt>
                    <dd className="font-mono font-semibold tabular-nums text-[#165249]">
                      {activeTpsKelCount} kelurahan/desa
                    </dd>
                  </div>
                  <div className="split-bar py-2">
                    <dt className="text-[#485B57]">Kemiringan Lereng</dt>
                    <dd className="font-mono font-semibold tabular-nums text-[#142220]">
                      {selectedTps.slopePct ?? 4}% ({getSlopeCategory(selectedTps.slopePct).label})
                    </dd>
                  </div>
                  <div className="split-bar py-2">
                    <dt className="text-[#485B57]">Prediksi Penuh</dt>
                    <dd
                      className={`font-mono font-semibold tabular-nums ${selectedTps.forecast.daysToFull <= 14 ? "text-[#B91C1C]" : "text-[#165249]"
                        }`}
                    >
                      {selectedTps.forecast.daysToFull} hari lagi
                    </dd>
                  </div>
                  <div className="split-bar py-2">
                    <dt className="text-[#485B57]">Radius Sekitar &amp; Bau</dt>
                    <dd className="text-right font-medium text-[#142220]">
                      ~550 m · Risiko{" "}
                      <span
                        className={
                          selectedTps.capacity.percent >= 85
                            ? "font-semibold text-[#B91C1C]"
                            : selectedTps.capacity.percent >= 70
                              ? "font-semibold text-[#B45309]"
                              : "font-semibold text-[#165249]"
                        }
                      >
                        {selectedTps.capacity.percent >= 85
                          ? "Tinggi"
                          : selectedTps.capacity.percent >= 70
                            ? "Sedang"
                            : "Rendah"}
                      </span>
                    </dd>
                  </div>
                </dl>

                {selectedTps.diversion && (
                  <div className="space-y-2 rounded-md border border-[#B45309]/35 bg-[#FEF3C7]/70 p-3 text-xs">
                    <div className="split-bar">
                      <span className="font-bold text-[#92400E]">Rekomendasi Pengalihan</span>
                      <span className="font-mono font-semibold tabular-nums text-[#92400E]">
                        {selectedTps.diversion.distanceKm} km
                      </span>
                    </div>
                    <p className="text-[#142220]">
                      Alihkan muatan ke{" "}
                      <strong className="font-semibold">{selectedTps.diversion.name}</strong>{" "}
                      <span className="font-mono text-[11px] text-[#485B57]">
                        ({selectedTps.diversion.code})
                      </span>{" "}
                      — sisa kapasitas{" "}
                      <strong className="font-mono tabular-nums text-[#165249]">
                        {formatKg(selectedTps.diversion.remainingKg)}
                      </strong>
                      , lereng {selectedTps.diversion.slopePct}%.
                    </p>
                    {(() => {
                      const targetTps = tpsByCode.get(selectedTps.diversion.code);
                      if (!targetTps) return null;
                      return (
                        <button
                          type="button"
                          disabled={routeLoading}
                          onClick={() =>
                            calculateRoute(
                              selectedTps,
                              targetTps,
                              `Pengalihan: ${selectedTps.name} ke ${targetTps.name}`
                            )
                          }
                          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md bg-[#B45309] px-3 py-1.5 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98] disabled:opacity-60"
                        >
                          <Navigation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Hitung Rute Pengalihan ke {targetTps.code}</span>
                        </button>
                      );
                    })()}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={routeLoading}
                    onClick={() =>
                      calculateRoute(selectedTps, TPA_SARIMUKTI, `${selectedTps.name} ke TPA Sarimukti`)
                    }
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-md bg-[#165249] px-3 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98] disabled:opacity-60"
                  >
                    <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{routeLoading ? "Menghitung…" : "Rute Landai ke TPA"}</span>
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${selectedTps.lat},${selectedTps.lng}`)}&destination=${encodeURIComponent(`${TPA_SARIMUKTI.lat},${TPA_SARIMUKTI.lng}`)}&travelmode=driving`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-md border border-[#CBD7D3] bg-white px-3 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
                  >
                    <span>Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                {activeRoute && (
                  <div className="space-y-2 rounded-md border border-[#165249]/30 bg-[#E6F1EE] p-3 text-xs">
                    <div className="split-bar">
                      <span className="truncate font-semibold text-[#165249]">{activeRoute.label}</span>
                      <button
                        type="button"
                        onClick={() => setTruckSimPlaying((p) => !p)}
                        aria-label={truckSimPlaying ? "Jeda animasi truk di rute" : "Putar animasi truk di rute"}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-md border border-[#165249]/30 bg-white px-2 text-[11px] font-semibold text-[#165249]"
                      >
                        {truckSimPlaying ? (
                          <Pause className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <Play className="h-3 w-3" aria-hidden="true" />
                        )}
                        <span>{truckSimPlaying ? "Jeda" : "Putar"}</span>
                      </button>
                    </div>
                    <div className="font-mono text-[#142220] tabular-nums">
                      {activeRoute.recommended.distanceKm} km, {activeRoute.recommended.durationMin} mnt, lereng{" "}
                      {activeRoute.recommended.estimatedSlopePct}% ({activeRoute.recommended.slopeLabel})
                    </div>
                    <a
                      href={activeRoute.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#B45309] underline underline-offset-2 hover:text-[#92400E]"
                    >
                      <span>Buka rute ini di Google Maps</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* TAB SAMPAH LIAR / SUNGAI — Hairline List + Active Detail */}
            {!dataLoading && activeTab === "liar" && (
              <div className="space-y-3 text-xs">
                <div className="split-bar">
                  <span className="font-semibold text-[#142220] tabular-nums">
                    {dumps.length} titik laporan
                  </span>
                  <Link
                    href="/pelaporan"
                    className="inline-flex min-h-[40px] items-center rounded-md bg-[#B45309] px-3 py-1.5 font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
                  >
                    Buat Laporan
                  </Link>
                </div>

                {selectedDump && (
                  <article className="space-y-2 border-y border-[#CBD7D3] py-3">
                    {selectedDump.photoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={selectedDump.photoUrl}
                        alt={`Foto laporan ${selectedDump.title}`}
                        className="h-36 w-full rounded-md border border-[#CBD7D3] object-cover"
                      />
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#485B57]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatTimestamp(selectedDump.createdAt)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${selectedDump.status === "SELESAI"
                            ? "bg-[#E6F1EE] text-[#165249]"
                            : "bg-[#FEE2E2] text-[#991B1B]"
                          }`}
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        {selectedDump.status === "SELESAI" ? "Sudah ditangani" : "Belum ditangani"}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#142220]">{selectedDump.title}</h3>
                    <p className="text-[#485B57]">
                      {selectedDump.riverOrArea} — {selectedDump.locationName}
                    </p>
                    <p className="leading-relaxed text-[#142220]">{selectedDump.description}</p>
                  </article>
                )}

                <ul className="divide-y divide-[#CBD7D3] border-b border-[#CBD7D3]">
                  {dumps.map((d) => {
                    const isActive = selectedDump?.id === d.id;
                    return (
                      <li key={d.id}>
                        <button
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => {
                            setSelectedDump(d);
                            mapRef.current?.flyTo({ center: [d.lng, d.lat], zoom: 14 });
                          }}
                          className={`w-full border-l-3 px-2.5 py-2.5 text-left transition-colors duration-150 ${isActive
                              ? "border-l-[#165249] bg-[#E6F1EE]/60"
                              : "border-l-transparent hover:bg-[#F6F8F6]"
                            }`}
                        >
                          <div className="split-bar">
                            <span className="truncate font-semibold text-[#142220]">{d.title}</span>
                            <span className="shrink-0 rounded-md bg-[#E6F1EE] px-1.5 py-0.5 text-[10px] font-semibold text-[#165249]">
                              {d.status === "SELESAI" ? "Selesai" : "Aktif"}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[#485B57]">{d.riverOrArea}</div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* TAB TRACKING TRUK & TPA SARIMUKTI */}
            {!dataLoading && activeTab === "truk" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-2 border-b border-[#CBD7D3] pb-3">
                  <div className="split-bar">
                    <span className="font-bold text-[#142220]">TPA Sarimukti</span>
                    <span className="rounded-md bg-[#E6F1EE] px-2 py-0.5 font-mono font-semibold text-[#165249]">
                      Maks {maxPerSlot} truk/slot
                    </span>
                  </div>
                  <p className="text-[#485B57]">{tpaStatus?.note}</p>
                  {canManageTpa && (
                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                      {(
                        [
                          { cond: TpaCondition.NORMAL, label: "Normal (4 truk/slot)" },
                          { cond: TpaCondition.JALUR_BECEK_HUJAN, label: "Jalur Becek / Hujan (2 truk/slot)" },
                          { cond: TpaCondition.ALAT_BERAT_TERBATAS, label: "Alat Berat Terbatas (1 truk/slot)" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.cond}
                          type="button"
                          onClick={() => updateTpaCondition(opt.cond)}
                          className={
                            tpaStatus?.condition === opt.cond
                              ? "min-h-[40px] rounded-md bg-[#B45309] px-3 py-1.5 text-left font-semibold text-white"
                              : "min-h-[40px] rounded-md border border-[#CBD7D3] bg-white px-3 py-1.5 text-left font-medium text-[#142220] hover:border-[#165249] hover:bg-[#E6F1EE]"
                          }
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {truckNotice && (
                  <div
                    role={truckNotice.type === "err" ? "alert" : "status"}
                    className={
                      truckNotice.type === "ok"
                        ? "rounded-md border border-[#165249] bg-[#E6F1EE] p-2.5 font-semibold text-[#165249]"
                        : "rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-2.5 font-semibold text-[#B91C1C]"
                    }
                  >
                    {truckNotice.text}
                  </div>
                )}

                {canBookTruck ? (
                  <form
                    onSubmit={handleBookTruck}
                    className="space-y-2 border-b border-[#CBD7D3] pb-4"
                  >
                    <div className="flex items-center gap-1.5 font-bold text-[#142220]">
                      <CalendarClock className="h-4 w-4 text-[#165249]" />
                      <span>Booking Slot Pengangkutan</span>
                    </div>
                    <select
                      aria-label="TPS Asal"
                      disabled={lockBookingTps}
                      value={bookTpsId}
                      onChange={(e) => setBookTpsId(e.target.value)}
                      className="min-h-[42px] w-full rounded-md border border-[#CBD7D3] bg-white px-2.5 disabled:bg-[#F6F8F6]"
                    >
                      {(lockBookingTps
                        ? tpsList.filter((t) => t.id === assignedTpsId)
                        : tpsList
                      ).map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.code} — {t.name}
                        </option>
                      ))}
                    </select>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        aria-label="Tanggal Slot"
                        value={slotDate}
                        onChange={(e) => setSlotDate(e.target.value)}
                        className="min-h-[42px] rounded-md border border-[#CBD7D3] px-2"
                      />
                      <select
                        aria-label="Pilih Slot Waktu"
                        value={slotWindow}
                        onChange={(e) => setSlotWindow(e.target.value)}
                        className="min-h-[42px] rounded-md border border-[#CBD7D3] bg-white px-2"
                      >
                        {TRUCK_TIME_SLOTS.map((s) => {
                          const used = slotCounts.get(s) ?? 0;
                          return (
                            <option key={s} value={s} disabled={used >= maxPerSlot}>
                              {s} ({used}/{maxPerSlot})
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="No. Polisi"
                        value={plateNumber}
                        onChange={(e) => setPlateNumber(e.target.value)}
                        className="min-h-[42px] rounded-md border border-[#CBD7D3] px-2.5"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Nama Sopir"
                        value={driverName}
                        onChange={(e) => setDriverName(e.target.value)}
                        className="min-h-[42px] rounded-md border border-[#CBD7D3] px-2.5"
                      />
                    </div>
                    <input
                      type="number"
                      min="500"
                      max="25000"
                      required
                      placeholder="Muatan (kg)"
                      value={estimatedKg}
                      onChange={(e) => setEstimatedKg(e.target.value)}
                      className="min-h-[42px] w-full rounded-md border border-[#CBD7D3] px-2.5 tabular-nums"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] w-full rounded-md bg-[#B45309] px-3 py-2 font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
                    >
                      Pesan Tiket Slot TPA
                    </button>
                  </form>
                ) : (
                  <p className="rounded-md bg-[#F6F8F6] p-2.5 text-[#485B57]">
                    Masuk sebagai <strong>Admin TPS</strong> untuk memesan slot pengangkutan truk.
                  </p>
                )}

                <div className="space-y-2">
                  <div className="split-bar">
                    <span className="font-bold text-[#142220]">Armada ({tickets.length})</span>
                    {isFallbackDate && (
                      <span className="rounded-md bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#92400E]">
                        Riwayat Terbaru
                      </span>
                    )}
                  </div>
                  <ul className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
                    {tickets.map((tk) => {
                      const meta = TICKET_STAGE_META[tk.status];
                      return (
                        <li key={tk.id} className="space-y-2 py-3">
                          <div className="split-bar">
                            <span className="font-mono font-semibold tabular-nums text-[#142220]">
                              {tk.plateNumber} ({tk.slotWindow})
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[10px] font-semibold ${meta.isMoving
                                  ? "bg-[#FEF3C7] text-[#92400E]"
                                  : "bg-[#E6F1EE] text-[#165249]"
                                }`}
                            >
                              <span
                                className="relative flex h-1.5 w-1.5 items-center justify-center"
                                aria-hidden="true"
                              >
                                {meta.isMoving && (
                                  <span className="live-pulse-ring absolute inset-0 rounded-full bg-[#D97706]" />
                                )}
                                <span
                                  className="relative h-1.5 w-1.5 rounded-full"
                                  style={{
                                    backgroundColor: meta.isMoving ? "#D97706" : "#165249",
                                  }}
                                />
                              </span>
                              <span>{meta.label}</span>
                            </span>
                          </div>

                          <div className="text-[#485B57]">
                            {tk.tps.name} — {tk.driverName}, {formatKg(tk.estimatedKg)}
                          </div>

                          {/* Smooth 300ms Stepper Progress Fill */}
                          {tk.status !== TicketStatus.CANCELLED && (
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EDF2EE]">
                              <div
                                className="h-full rounded-full transition-[width,background-color] duration-300 ease-out"
                                style={{
                                  width: `${meta.pct}%`,
                                  backgroundColor: meta.isMoving ? "#D97706" : "#165249",
                                }}
                              />
                            </div>
                          )}

                          {/* Arrival Proof Card Reveal saat status = COMPLETED */}
                          <AnimatePresence initial={false}>
                            {meta.isCompleted && (
                              <motion.div
                                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0, y: 8 }}
                                animate={{ opacity: 1, height: "auto", y: 0 }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: prefersReduced ? 0.08 : 0.24, ease: EASE_STANDARD }}
                                className="overflow-hidden"
                              >
                                <div className="flex items-center justify-between gap-2 rounded-md border border-[#165249]/25 bg-[#E6F1EE] px-2.5 py-2 text-[11px] text-[#165249]">
                                  <div className="min-w-0">
                                    <span className="inline-flex items-center gap-1.5 font-semibold">
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                      <span>Tiba di TPA · {tk.ticketCode}</span>
                                    </span>
                                    <span className="block font-mono text-[10px] text-[#485B57] tabular-nums">
                                      {tk.slotDate} · Slot {tk.slotWindow}
                                    </span>
                                  </div>
                                  <QrCode className="h-4 w-4 shrink-0" aria-hidden="true" />
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                calculateRoute(tk.tps, TPA_SARIMUKTI, `${tk.tps.name} ke TPA Sarimukti`)
                              }
                              className="min-h-[34px] rounded-md border border-[#165249] px-2.5 py-1 text-[11px] font-semibold text-[#165249] transition-[transform,background-color] duration-100 hover:bg-[#E6F1EE] active:scale-[0.98]"
                            >
                              Rute Landai
                            </button>
                            <a
                              href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${tk.tps.lat},${tk.tps.lng}`)}&destination=${encodeURIComponent(`${TPA_SARIMUKTI.lat},${TPA_SARIMUKTI.lng}`)}&travelmode=driving`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-md border border-[#CBD7D3] px-2.5 py-1 text-[11px] font-semibold text-[#485B57] hover:border-[#165249]"
                            >
                              Maps <ExternalLink className="h-3 w-3" aria-hidden="true" />
                            </a>
                            {canAdvanceTicket(tk) && tk.status === TicketStatus.BOOKED && (
                              <button
                                type="button"
                                onClick={() => advanceTruckStatus(tk.id, TicketStatus.ON_THE_WAY)}
                                className="min-h-[34px] rounded-md bg-[#165249] px-2.5 py-1 text-[11px] font-semibold text-white transition-transform duration-100 active:scale-[0.98]"
                              >
                                Berangkat
                              </button>
                            )}
                            {canAdvanceTicket(tk) && tk.status === TicketStatus.ON_THE_WAY && (
                              <button
                                type="button"
                                onClick={() => advanceTruckStatus(tk.id, TicketStatus.AT_TPA)}
                                className="min-h-[34px] rounded-md bg-[#B45309] px-2.5 py-1 text-[11px] font-semibold text-white transition-transform duration-100 active:scale-[0.98]"
                              >
                                Tiba
                              </button>
                            )}
                            {canAdvanceTicket(tk) && tk.status === TicketStatus.AT_TPA && (
                              <button
                                type="button"
                                onClick={() => advanceTruckStatus(tk.id, TicketStatus.COMPLETED)}
                                className="min-h-[34px] rounded-md bg-[#165249] px-2.5 py-1 text-[11px] font-semibold text-white transition-transform duration-100 active:scale-[0.98]"
                              >
                                Selesai
                              </button>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Legenda Peta di Bagian Bawah */}
      <div className="pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex justify-center">
        <div className="pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-[#CBD7D3] bg-white/95 px-4 py-2 text-xs font-medium text-[#142220] shadow-md backdrop-blur-sm">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#16A34A]" /> Aman (&lt;70%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#EAB308]" /> Waspada (70–89%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#DC2626]" /> Kritis (&ge;90%)
          </span>
          <span className="hidden h-3.5 w-px bg-[#CBD7D3] sm:inline-block" aria-hidden="true" />
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm bg-[#142220]" /> TPA Sarimukti
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-[#165249]" /> Kota Bandung
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-[#1E5C7A]" /> Kab. Bandung
          </span>
        </div>
      </div>
    </div>
  );
}
