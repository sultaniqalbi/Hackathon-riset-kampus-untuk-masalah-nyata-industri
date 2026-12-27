"use client";

import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import Link from "next/link";
import type maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { AnimatePresence, motion } from "framer-motion";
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
} from "lucide-react";
import { formatKg, getSlopeCategory, haversineKm } from "@/lib/geo/bandung-math";
import { getJakartaDateIso, TRUCK_TIME_SLOTS } from "@/lib/constants";
import { SkeletonMapPanel } from "@/components/ui/Skeleton";
import { REGIONAL_TPA_SPECS } from "@/lib/data/official-bandung-waste";
import { SharedPill } from "@/components/motion/Primitives";
import { PhotoLightboxModal, type PhotoLightboxData } from "@/components/ui/PhotoLightboxModal";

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
    hasDepositData?: boolean;
    isBalancedDaily?: boolean;
    calibrationSource?: string;
    seasonalFactor?: number;
    avgDailyInKg: number;
    netGrowthPerDay: number;
    projected30dKg: number;
    willOverflow30d: boolean;
    daysToFull: number | null;
    estFullDateIso: string | null;
  };
  volumeSource?: "LIVE_PETUGAS" | "BASELINE_DLH_OPEN_DATA";
  dlhOps?: {
    masukKgPerHari: number;
    diangkutKgPerHari: number;
    ritasi: string | null;
    jadwalPengangkutan: string | null;
    sumberSampah: string | null;
  } | null;
  galuraCalibration?: {
    seasonalFactor: number;
    latestMonthTons: number | null;
    periodLabel: string;
    liveFromApi: boolean;
  };
  diversion: {
    id: string;
    code: string;
    name: string;
    distanceKm: number;
    remainingKg: number;
    slopePct: number;
  } | null;
  admins?: Array<{ name: string }>;
  tickets?: Array<{ id: string; plateNumber: string; status: string }>;
  deposits?: Array<{ volumeKg: number; date: string; wasteType: string }>;
  sourceCitation?: string | null;
}

interface EnrichedKelurahan {
  kode: string;
  name: string;
  kecamatanName: string;
  kabupatenKode: string;
  kabupatenName: string;
  officialTpsAvailability?: { status: string; year: number } | null;
  lat: number;
  lng: number;
  dailyVolumeKg: number;
  status: { level: "HIJAU" | "KUNING" | "MERAH"; label: string; color: string };
  coverageSource?: "OFFICIAL_DLH" | "SPATIAL_HAVERSINE";
  recommendedTps: {
    code: string;
    name: string;
    lat: number;
    lng: number;
    distanceKm: number;
    remainingKg: number;
    slopePct: number;
    isOfficialDlhCoverage?: boolean;
    officialCoverageDetail?: string | null;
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
  processProofUrl?: string | null;
  processNote?: string | null;
  processedAt?: string | null;
  resolvedProofUrl?: string | null;
  resolvedNote?: string | null;
  resolvedAt?: string | null;
  handledBy?: { name: string } | null;
  assignedTpsId?: string | null;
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

const TPPAS_LEGOK_NANGKA = {
  lat: -7.0235,
  lng: 107.8825,
  name: "TPPAS Regional Legok Nangka (2029)",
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
  inDashboardShell = false,
}: {
  userRole: Role | null;
  assignedTpsId?: string | null;
  initialTab?: MapTab;
  inDashboardShell?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const markerSelectionRef = useRef<Map<string, { inner: HTMLElement; head: HTMLElement; tip: HTMLElement }>>(new Map());
  const rawKelGeoRef = useRef<GeoJSON.Feature[] | null>(null);
  const kelMapRef = useRef<Map<string, EnrichedKelurahan>>(new Map());
  const listenersAttachedRef = useRef(false);

  const [activeTab, setActiveTab] = useState<MapTab>(initialTab);
  const [showAllData, setShowAllData] = useState(false);
  const [showOtherTps, setShowOtherTps] = useState(false);
  const [wargaCoords, setWargaCoords] = useState<{ lat: number; lng: number }>({
    lat: -6.9175,
    lng: 107.6191,
  });
  const [wargaGpsActive, setWargaGpsActive] = useState(false);
  const initialAdminFocusDoneRef = useRef(false);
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
  const [selectedTpa, setSelectedTpa] = useState<"SARIMUKTI" | "LEGOK_NANGKA" | null>(null);
  const [selectedKel, setSelectedKel] = useState<EnrichedKelurahan | null>(null);
  const [selectedDump, setSelectedDump] = useState<IllegalDumpItem | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoLightboxData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(false);
  const [activeBarIdx, setActiveBarIdx] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      setLegendOpen(true);
    }
  }, []);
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

  const canViewTrucks =
    userRole === Role.ADMIN_TPS || userRole === Role.PEMANTAU || userRole === Role.SUPER_ADMIN;
  const canManageTpa = userRole === Role.PEMANTAU || userRole === Role.SUPER_ADMIN;
  const canBookTruck = userRole === Role.ADMIN_TPS || userRole === Role.SUPER_ADMIN;
  const lockBookingTps = userRole === Role.ADMIN_TPS && Boolean(assignedTpsId);
  const isScopedAdminTps = userRole === Role.ADMIN_TPS && Boolean(assignedTpsId);
  const isScopedWarga = userRole === Role.WARGA;
  const canCreateReport =
    !userRole || userRole === Role.WARGA || userRole === Role.SUPER_ADMIN;

  const refreshWargaGps = useCallback(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setWargaCoords(next);
        setWargaGpsActive(true);
        mapRef.current?.flyTo({ center: [next.lng, next.lat], zoom: 12.6, duration: 750 });
      },
      () => {
        // Keep Bandung center fallback
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  }, []);

  useEffect(() => {
    if (isScopedWarga) {
      refreshWargaGps();
    }
  }, [isScopedWarga, refreshWargaGps]);

  const visibleTpsList = useMemo(() => {
    if (isScopedAdminTps && !showOtherTps) {
      return tpsList.filter((t) => t.id === assignedTpsId);
    }
    if (isScopedWarga && !showOtherTps) {
      const sorted = [...tpsList]
        .map((t) => ({ t, dist: haversineKm(wargaCoords.lat, wargaCoords.lng, t.lat, t.lng) }))
        .sort((a, b) => a.dist - b.dist);
      const within8 = sorted.filter((x) => x.dist <= 8);
      return (within8.length > 0 ? within8 : sorted.slice(0, 3)).map((x) => x.t);
    }
    return tpsList;
  }, [isScopedAdminTps, isScopedWarga, showOtherTps, tpsList, assignedTpsId, wargaCoords]);

  const visibleDumps = useMemo(
    () =>
      isScopedAdminTps
        ? dumps.filter((d) => !d.assignedTpsId || d.assignedTpsId === assignedTpsId)
        : dumps,
    [isScopedAdminTps, dumps, assignedTpsId]
  );

  const visibleTickets = useMemo(
    () =>
      isScopedAdminTps
        ? tickets.filter((tk) => tk.tpsId === assignedTpsId)
        : tickets,
    [isScopedAdminTps, tickets, assignedTpsId]
  );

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
    if (!canViewTrucks) return;
    loadTickets(slotDate);
  }, [slotDate, loadTickets, canViewTrucks]);

  // Open side drawer automatically for non-TPS tabs
  useEffect(() => {
    if (activeTab === "liar" || activeTab === "truk") {
      setDrawerOpen(true);
    }
  }, [activeTab]);

  // Auto-focus & auto-open own TPS detail when Admin TPS opens /peta
  useEffect(() => {
    if (!mapReady || !isScopedAdminTps || initialAdminFocusDoneRef.current || tpsList.length === 0) {
      return;
    }
    const ownTps = tpsList.find((t) => t.id === assignedTpsId);
    if (!ownTps) return;
    initialAdminFocusDoneRef.current = true;
    setSelectedTps(ownTps);
    if (activeTab === "tps") {
      setDrawerOpen(true);
      mapRef.current?.flyTo({ center: [ownTps.lng, ownTps.lat], zoom: 13.2, duration: 750 });
    }
  }, [mapReady, isScopedAdminTps, tpsList, assignedTpsId, activeTab]);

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
              setSelectedTpa(null);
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
      markerSelectionRef.current.clear();

      const moveCamera = (center: [number, number], zoom: number) => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduce) map.jumpTo({ center, zoom });
        else map.flyTo({ center, zoom });
      };

      const buildPinElement = (opts: {
        tag: "button" | "div";
        ariaLabel?: string;
        size: number;
        pinColor: string;
        iconSrc: string;
        label?: string;
        labelBg?: string;
        badgeText?: string;
        badgeBg?: string;
        selected?: boolean;
      }) => {
        // Root element MUST NOT have CSS transform/transition or position:relative so MapLibre's absolute GPU translate3d never drifts or flows inline.
        const root = document.createElement(opts.tag);
        if (opts.tag === "button") {
          (root as HTMLButtonElement).type = "button";
        }
        if (opts.ariaLabel) root.setAttribute("aria-label", opts.ariaLabel);
        const h = Math.round(opts.size * 1.18);
        root.style.cssText = `width:${opts.size}px;height:${h}px;padding:0;margin:0;border:0;background:transparent;cursor:${opts.tag === "button" ? "pointer" : "default"};overflow:visible;`;

        const inner = document.createElement("div");
        inner.style.cssText = `position:absolute;left:0;bottom:0;width:${opts.size}px;height:${h}px;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;transform-origin:50% 100%;transform:${opts.selected ? "scale(1.14)" : "scale(1)"};transition:transform 0.15s ease;pointer-events:none;`;

        const circleSize = opts.size;
        const head = document.createElement("div");
        head.style.cssText = `position:relative;z-index:2;width:${circleSize}px;height:${circleSize}px;border-radius:999px;background:${opts.pinColor};border:${opts.selected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF"};box-shadow:0 4px 12px rgba(27,42,40,.35);display:flex;align-items:center;justify-content:center;padding:3px;box-sizing:border-box;`;

        const img = document.createElement("img");
        img.src = opts.iconSrc;
        img.alt = "";
        img.draggable = false;
        img.style.cssText = "width:100%;height:100%;border-radius:999px;object-fit:cover;background:#FFFFFF;display:block;";
        head.appendChild(img);

        if (opts.badgeText) {
          const badge = document.createElement("span");
          badge.textContent = opts.badgeText;
          badge.style.cssText = `position:absolute;top:-7px;right:-10px;padding:1px 5px;border-radius:999px;background:${opts.badgeBg || opts.pinColor};color:#FFFFFF;font-size:10px;font-weight:800;line-height:1.25;border:1.5px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,.28);font-variant-numeric:tabular-nums;white-space:nowrap;`;
          head.appendChild(badge);
        }

        const tipSize = Math.max(10, Math.round(opts.size * 0.28));
        const tip = document.createElement("div");
        tip.style.cssText = `position:relative;z-index:1;width:${tipSize}px;height:${tipSize}px;margin-top:${-Math.round(tipSize * 0.58)}px;background:${opts.pinColor};border-right:${opts.selected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF"};border-bottom:${opts.selected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF"};transform:rotate(45deg);box-shadow:3px 3px 6px rgba(27,42,40,.22);box-sizing:border-box;`;

        if (opts.label) {
          const pill = document.createElement("div");
          pill.textContent = opts.label;
          pill.style.cssText = `position:absolute;bottom:${h + 4}px;left:50%;transform:translateX(-50%);padding:2px 8px;border-radius:999px;background:${opts.labelBg || opts.pinColor};color:#FFFFFF;font-size:11px;font-weight:800;line-height:1.2;border:1.5px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,0,0,.3);white-space:nowrap;`;
          inner.appendChild(pill);
        }

        inner.appendChild(head);
        inner.appendChild(tip);
        root.appendChild(inner);
        return { root, inner, head, tip };
      };

      // Always render TPA Sarimukti & TPPAS Legok Nangka markers on TPS & Truk tabs (for Warga within 8km unless showOtherTps)
      if (activeTab === "tps" || activeTab === "truk") {
        const showSarimukti =
          !isScopedWarga ||
          showOtherTps ||
          haversineKm(wargaCoords.lat, wargaCoords.lng, TPA_SARIMUKTI.lat, TPA_SARIMUKTI.lng) <= 8;
        const showLegokNangka =
          !isScopedWarga ||
          showOtherTps ||
          haversineKm(wargaCoords.lat, wargaCoords.lng, TPPAS_LEGOK_NANGKA.lat, TPPAS_LEGOK_NANGKA.lng) <= 8;

        if (showSarimukti) {
          const tpaEl = buildPinElement({
            tag: "button",
            ariaLabel: "TPA Sarimukti",
            size: 44,
            pinColor: "#1B2A28",
            iconSrc: "/images/icon-tpa.jpg",
            label: "TPA Sarimukti",
            labelBg: "#1B2A28",
          }).root;
          tpaEl.addEventListener("click", () => {
            setSelectedTpa("SARIMUKTI");
            setSelectedTps(null);
            setSelectedKel(null);
            setDrawerOpen(true);
            moveCamera([TPA_SARIMUKTI.lng, TPA_SARIMUKTI.lat], 12.5);
          });
          markersRef.current.push(
            new ml.Marker({ element: tpaEl, anchor: "bottom" })
              .setLngLat([TPA_SARIMUKTI.lng, TPA_SARIMUKTI.lat])
              .addTo(map)
          );
        }

        if (showLegokNangka) {
          const legokEl = buildPinElement({
            tag: "button",
            ariaLabel: "TPPAS Regional Legok Nangka",
            size: 44,
            pinColor: "#134E4A",
            iconSrc: "/images/icon-tpa.jpg",
            label: "TPPAS Legok Nangka",
            labelBg: "#134E4A",
          }).root;
          legokEl.addEventListener("click", () => {
            setSelectedTpa("LEGOK_NANGKA");
            setSelectedTps(null);
            setSelectedKel(null);
            setDrawerOpen(true);
            moveCamera([TPPAS_LEGOK_NANGKA.lng, TPPAS_LEGOK_NANGKA.lat], 12.5);
          });
          markersRef.current.push(
            new ml.Marker({ element: legokEl, anchor: "bottom" })
              .setLngLat([TPPAS_LEGOK_NANGKA.lng, TPPAS_LEGOK_NANGKA.lat])
              .addTo(map)
          );
        }
      }

      if (activeTab === "tps") {
        for (const tps of visibleTpsList) {
          const pin = buildPinElement({
            tag: "button",
            ariaLabel: `${tps.name} — ${tps.capacity.percent}% (${tps.capacity.label})`,
            size: 40,
            pinColor: tps.capacity.color,
            iconSrc: "/images/icon-tps.jpg",
            badgeText: `${tps.capacity.percent}%`,
            badgeBg: tps.capacity.color,
            selected: false,
          });
          markerSelectionRef.current.set(`tps:${tps.code}`, { inner: pin.inner, head: pin.head, tip: pin.tip });
          pin.root.addEventListener("click", () => {
            setSelectedTpa(null);
            setSelectedTps(tps);
            setSelectedKel(null);
            setDrawerOpen(true);
            moveCamera([tps.lng, tps.lat], Math.max(map.getZoom(), 12.2));
          });
          markersRef.current.push(
            new ml.Marker({ element: pin.root, anchor: "bottom" })
              .setLngLat([tps.lng, tps.lat])
              .addTo(map)
          );
        }
      }

      if (activeTab === "liar") {
        for (const dump of visibleDumps) {
          const color = dump.status === "SELESAI" ? "#1D5C53" : dump.status === "DIPROSES" ? "#D97706" : "#B91C1C";
          const pin = buildPinElement({
            tag: "button",
            ariaLabel: `Peringatan: ${dump.title}`,
            size: 48,
            pinColor: color,
            iconSrc: "/images/icon-sampah.jpg",
            selected: false,
          });
          markerSelectionRef.current.set(`dump:${dump.id}`, { inner: pin.inner, head: pin.head, tip: pin.tip });
          pin.root.addEventListener("click", () => {
            setSelectedDump(dump);
            setDrawerOpen(true);
            moveCamera([dump.lng, dump.lat], 14);
          });
          markersRef.current.push(
            new ml.Marker({ element: pin.root, anchor: "bottom" })
              .setLngLat([dump.lng, dump.lat])
              .addTo(map)
          );
        }
      }

      if (activeTab === "truk") {
        for (const tk of visibleTickets) {
          if (tk.currentLat == null || tk.currentLng == null) continue;
          const el = buildPinElement({
            tag: "div",
            size: 40,
            pinColor: "#D97706",
            iconSrc: "/images/icon-truk.jpg",
            label: tk.plateNumber,
            labelBg: "#D97706",
          }).root;
          markersRef.current.push(
            new ml.Marker({ element: el, anchor: "bottom" })
              .setLngLat([tk.currentLng, tk.currentLat])
              .addTo(map)
          );
        }
      }
    }
    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [activeTab, mapReady, visibleTpsList, visibleDumps, visibleTickets, isScopedWarga, showOtherTps, wargaCoords]);

  // Lightweight O(n) style toggle for selected marker instead of rebuilding 157 DOM markers
  useEffect(() => {
    const activeKey =
      activeTab === "tps" && selectedTps
        ? `tps:${selectedTps.code}`
        : activeTab === "liar" && selectedDump
          ? `dump:${selectedDump.id}`
          : null;
    markerSelectionRef.current.forEach(({ inner, head, tip }, key) => {
      const isSelected = key === activeKey;
      inner.style.transform = isSelected ? "scale(1.14)" : "scale(1)";
      head.style.border = isSelected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF";
      tip.style.borderRight = isSelected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF";
      tip.style.borderBottom = isSelected ? "3px solid #1B2A28" : "2.5px solid #FFFFFF";
    });
  }, [activeTab, selectedTps, selectedDump, mapReady, visibleTpsList, visibleDumps]);

  // Sync active route line
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const src = map.getSource("active-route") as maplibregl.GeoJSONSource | undefined;
    if (!src) return;
    if (!activeRoute) {
      src.setData({ type: "FeatureCollection", features: [] });
      return;
    }
    src.setData({
      type: "FeatureCollection",
      features: [{ type: "Feature", properties: {}, geometry: activeRoute.recommended.geometry }],
    });
  }, [activeRoute, mapReady]);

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
        mapRef.current?.flyTo({
          center: [(from.lng + to.lng) / 2, (from.lat + to.lat) / 2],
          zoom: 11.8,
        });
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
      return Boolean(assignedTpsId) && tk.tpsId === assignedTpsId;
    }
    return false;
  }

  const activeTpsKelCount = selectedTps ? kelCountByTpsCode.get(selectedTps.code) ?? 0 : 0;

  return (
    <div
      className={
        inDashboardShell
          ? "relative h-[calc(100dvh-128px)] w-full overflow-hidden bg-[#E6F2EF] lg:h-[calc(100dvh-68px)]"
          : "relative h-[calc(100dvh-68px)] w-full overflow-hidden bg-[#E6F2EF]"
      }
    >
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
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-[#E6F2EF]/90"
        >
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#1D5C53] border-t-transparent motion-reduce:animate-none" />
          <span className="text-xs font-semibold text-[#1D5C53]">Memuat peta Bandung Raya...</span>
        </div>
      )}

      {/* Floating Minimal Control Bar (Top Left — horizontal scroll di mobile agar tidak menutup peta) */}
      <div className="absolute top-3 left-3 right-14 z-10 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:flex-wrap md:overflow-visible">
        <div
          role="tablist"
          aria-label="Layer peta"
          className="flex shrink-0 flex-nowrap gap-1 rounded-xl border border-[#D1DDD9] bg-white p-1 shadow-sm"
        >
          {[
            { id: "tps" as const, label: "TPS & Wilayah", icon: MapPin, show: true },
            { id: "liar" as const, label: "Sampah Liar", icon: AlertTriangle, show: true },
            { id: "truk" as const, label: "Tracking Truk", icon: Truck, show: canViewTrucks },
          ]
            .filter((t) => t.show)
            .map((tab) => {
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
                      ? "relative inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-white"
                      : "relative inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#1D5C53] transition-colors duration-150 hover:bg-[#E6F2EF]"
                  }
                >
                  {active && <SharedPill layoutId="map-tab-pill" className="bg-[#1D5C53]" />}
                  <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
        </div>

        {/* Toggle "Lihat Semua Data" untuk menyalakan warna seluruh poligon serentak */}
        {activeTab === "tps" && (
          <button
            type="button"
            aria-pressed={showAllData}
            onClick={() => setShowAllData((v) => !v)}
            className={
              showAllData
                ? "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1D5C53] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors duration-150 hover:bg-[#15453E]"
                : "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D1DDD9] bg-white px-3.5 py-2 text-xs font-bold text-[#1D5C53] shadow-sm transition-colors duration-150 hover:bg-[#E6F2EF]"
            }
          >
            {showAllData ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{showAllData ? "Sembunyikan Warna Wilayah" : "Lihat Semua Data"}</span>
          </button>
        )}
        {activeTab === "tps" && (isScopedAdminTps || isScopedWarga) && (
          <button
            type="button"
            aria-pressed={showOtherTps}
            onClick={() => setShowOtherTps((v) => !v)}
            className={
              showOtherTps
                ? "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#D97706] px-3.5 py-2 text-xs font-bold text-[#1B2A28] shadow-sm transition-colors duration-150 hover:bg-[#C76C06]"
                : "inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D1DDD9] bg-white px-3.5 py-2 text-xs font-bold text-[#1D5C53] shadow-sm transition-colors duration-150 hover:bg-[#E6F2EF]"
            }
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {showOtherTps
                ? isScopedAdminTps
                  ? "Fokus TPS Saya"
                  : "Fokus Terdekat (≤8 km)"
                : "Tampilkan Semua TPS"}
            </span>
          </button>
        )}
        {activeTab === "tps" && isScopedWarga && (
          <button
            type="button"
            onClick={refreshWargaGps}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#D1DDD9] bg-white px-3.5 py-2 text-xs font-bold text-[#1D5C53] shadow-sm transition-colors duration-150 hover:bg-[#E6F2EF]"
          >
            <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{wargaGpsActive ? "Perbarui GPS" : "Gunakan Lokasi Saya"}</span>
          </button>
        )}
      </div>

      {/* Floating Info Drawer (Bottom sheet di HP, Side drawer di tablet/desktop) */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-2 bottom-2 left-2 z-20 max-h-[56vh] overflow-y-auto rounded-xl border border-[#D1DDD9] bg-white p-3.5 pb-16 shadow-lg md:top-28 md:right-3 md:bottom-4 md:left-auto md:max-h-none md:w-80 md:p-4 lg:top-16 lg:w-96"
          >
          <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#D1DDD9] pb-2.5">
            <span className="text-xs font-bold text-[#1D5C53]">
              {activeTab === "tps"
                ? selectedTpa
                  ? "Detail TPA Regional"
                  : selectedKel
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
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5E5B] transition-colors hover:bg-[#E6F2EF] hover:text-[#1D5C53]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {mapError && (
            <div role="alert" className="mb-3 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#B91C1C]">
              {mapError}
            </div>
          )}

          {dataLoading && <SkeletonMapPanel />}

          {!dataLoading && activeTab === "tps" && !selectedTpa && !selectedTps && !selectedKel && (
            <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3 text-xs text-[#4B5E5B]">
              Klik salah satu pin TPS, TPA Regional, atau wilayah kelurahan di peta untuk melihat detail resminya.
            </div>
          )}

          {/* DETAIL TPA REGIONAL (saat TPA Sarimukti / TPPAS Legok Nangka diklik) */}
          {!dataLoading && activeTab === "tps" && selectedTpa && (() => {
            const spec = REGIONAL_TPA_SPECS.find((t) => t.id === selectedTpa);
            if (!spec) return null;
            return (
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#4B5E5B]">
                    {spec.id === "SARIMUKTI" ? "TPA Aktif Saat Ini" : "TPA Pengganti (2029)"}
                  </span>
                  <span className="rounded-md bg-[#E6F2EF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D5C53]">
                    {spec.role === "EKSISTING" ? "Aktif" : "Persiapan"}
                  </span>
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-[#1B2A28]">{spec.name}</h2>
                  <p className="text-[#4B5E5B]">{spec.location}</p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                    <div className="text-[#4B5E5B]">Luas Tempat</div>
                    <div className="mt-0.5 font-bold text-[#1B2A28]">{spec.areaHa}</div>
                  </div>
                  <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                    <div className="text-[#4B5E5B]">Sampah Masuk tiap Hari</div>
                    <div className="mt-0.5 font-bold text-[#1B2A28]">{spec.capacityTonPerDay}</div>
                  </div>
                  <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                    <div className="text-[#4B5E5B]">Cara Mengolah Sampah</div>
                    <div className="mt-0.5 font-bold text-[#1B2A28]">{spec.technology}</div>
                  </div>
                  <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                    <div className="text-[#4B5E5B]">Sampai Kapan Dipakai?</div>
                    <div className="mt-0.5 font-bold text-[#B45309]">{spec.status}</div>
                  </div>
                </div>
                {spec.id === "SARIMUKTI" && tpaStatus && (
                  <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                    <strong className="text-[#1B2A28]">Batas Truk Masuk:</strong>{" "}
                    Maksimal {tpaStatus.maxTrucksPerSlot} truk tiap jadwal ({tpaStatus.note})
                  </div>
                )}
                <div className="space-y-1.5 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="font-bold text-[#1B2A28]">Kota/Kab. yang Buang ke Sini</div>
                  <div className="flex flex-wrap gap-1">
                    {spec.serviceAreas.map((area) => (
                      <span
                        key={area}
                        className="rounded-md border border-[#D1DDD9] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1B2A28]"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={canCreateReport ? "/lapor-sampah" : "/laporan"}
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#B45309] bg-[#FEF3C7]/50 px-3 py-1.5 text-xs font-bold text-[#B45309] transition-colors hover:bg-[#FEF3C7]"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{canCreateReport ? "Laporkan Masalah Sampah" : "Kelola Laporan Masuk"}</span>
                  </Link>
                </div>
              </div>
            );
          })()}

          {/* DETAIL KELURAHAN (saat poligon diklik) */}
          {!dataLoading && activeTab === "tps" && selectedKel && (
            <div className="space-y-3 text-xs">
              <div>
                <h2 className="text-base font-extrabold text-[#1B2A28]">{selectedKel.name}</h2>
                <p className="text-[#4B5E5B]">
                  Kec. {selectedKel.kecamatanName}, {selectedKel.kabupatenName}
                </p>
                {selectedKel.officialTpsAvailability && (
                  <p
                    className={`mt-1.5 inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      selectedKel.officialTpsAvailability.status === "ADA"
                        ? "bg-[#E6F2EF] text-[#1D5C53]"
                        : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    Status TPS Desa ({selectedKel.officialTpsAvailability.year}):{" "}
                    {selectedKel.officialTpsAvailability.status}
                  </p>
                )}
              </div>
              {selectedKel.recommendedTps && (
                <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[#4B5E5B]">TPS Pengampu</span>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        selectedKel.recommendedTps.isOfficialDlhCoverage
                          ? "bg-[#E6F2EF] text-[#1D5C53]"
                          : "bg-[#FEF3C7] text-[#B45309]"
                      }`}
                    >
                      {selectedKel.recommendedTps.isOfficialDlhCoverage
                        ? "Cakupan Resmi DLH"
                        : "Estimasi Spasial Terdekat"}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#1B2A28]">
                    {selectedKel.recommendedTps.name}
                  </div>
                  {selectedKel.recommendedTps.officialCoverageDetail && (
                    <div className="text-[11px] font-medium text-[#1D5C53]">
                      Cakupan tercatat: {selectedKel.recommendedTps.officialCoverageDetail}
                    </div>
                  )}
                  <div className="tabular-nums text-[#1D5C53] font-semibold">
                    Kapasitas TPS:{" "}
                    {tpsByCode.get(selectedKel.recommendedTps.code)?.capacity.percent ?? 0}% (
                    {tpsByCode.get(selectedKel.recommendedTps.code)?.capacity.label ?? "Aman"})
                  </div>
                  <div className="text-[#4B5E5B]">
                    Jarak: {selectedKel.recommendedTps.distanceKm} km · Sisa{" "}
                    {formatKg(selectedKel.recommendedTps.remainingKg)}
                  </div>
                </div>
              )}
              {selectedTps && (
                <button
                  type="button"
                  onClick={() => setSelectedKel(null)}
                  className="text-xs font-semibold text-[#1D5C53] hover:underline"
                >
                  ← Kembali ke detail {selectedTps.name}
                </button>
              )}
            </div>
          )}

          {/* DETAIL TPS + % KAPASITAS + INFO LENGKAP + REKOMENDASI */}
          {!dataLoading && activeTab === "tps" && selectedTps && !selectedKel && (
            <div className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#4B5E5B]">
                  {selectedTps.code} · {selectedTps.kabupatenKode === "32.73" ? "Kota Bandung" : "Kab. Bandung"}
                </span>
                <span className={`rounded-md px-2.5 py-0.5 text-xs font-bold tabular-nums ${selectedTps.capacity.badgeClass}`}>
                  {selectedTps.capacity.label} · {selectedTps.capacity.percent}%
                </span>
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#1B2A28]">{selectedTps.name}</h2>
                <p className="text-xs text-[#4B5E5B]">
                  {selectedTps.address.toLowerCase().includes(selectedTps.kecamatan.toLowerCase())
                    ? selectedTps.address
                    : `${selectedTps.address}, Kec. ${selectedTps.kecamatan}`}
                </p>
                {/* Progress Bar Kapasitas */}
                <div className="mt-2 h-2 w-full overflow-hidden rounded-md bg-[#E6F2EF]">
                  <div
                    style={{
                      width: `${Math.min(100, selectedTps.capacity.percent)}%`,
                      backgroundColor: selectedTps.capacity.color,
                    }}
                    className="h-full rounded-md transition-[width] duration-300"
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#4B5E5B]">
                  Sumber volume:{" "}
                  <span className="font-semibold text-[#1B2A28]">
                    {selectedTps.volumeSource === "LIVE_PETUGAS"
                      ? "Input Operasional Petugas TPS"
                      : "Baseline Open Data DLH + Input Petugas"}
                  </span>
                </p>
              </div>

              {/* 1. Saran TPS Lain Jika Hampir Penuh */}
              {selectedTps.diversion && (
                <div className="rounded-xl border border-[#D97706] bg-[#FEF3C7]/70 p-2.5 text-xs text-[#1B2A28]">
                  <div className="font-bold text-[#B45309]">
                    TPS Ini Hampir Penuh — Pilih Tempat Lain
                  </div>
                  <p className="mt-0.5 text-[#4B5E5B]">
                    Supaya tidak menumpuk, buang ke{" "}
                    <strong className="text-[#1B2A28]">{selectedTps.diversion.name}</strong> (jarak{" "}
                    {selectedTps.diversion.distanceKm.toFixed(1)} km · masih muat{" "}
                    {formatKg(selectedTps.diversion.remainingKg)}).
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const alt = tpsList.find((t) => t.id === selectedTps.diversion?.id);
                      if (alt) {
                        setSelectedTps(alt);
                        mapRef.current?.flyTo({ center: [alt.lng, alt.lat], zoom: 12.6, duration: 700 });
                      }
                    }}
                    className="mt-1.5 text-[11px] font-bold text-[#1D5C53] underline hover:text-[#134E4A]"
                  >
                    Lihat {selectedTps.diversion.name} →
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Sudah Terisi</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1B2A28]">
                    {formatKg(selectedTps.currentVolumeKg)} dari {formatKg(selectedTps.maxCapacityKg)}
                  </div>
                </div>
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Prediksi 30 Hari</div>
                  <div
                    className={`mt-0.5 font-bold tabular-nums ${
                      selectedTps.forecast.daysToFull !== null && selectedTps.forecast.daysToFull <= 14
                        ? "text-[#B91C1C]"
                        : "text-[#1D5C53]"
                    }`}
                  >
                    {selectedTps.forecast.isBalancedDaily
                      ? "Terkendali (habis terangkut)"
                      : selectedTps.forecast.daysToFull === null
                        ? "Data setoran belum tersedia"
                        : selectedTps.forecast.daysToFull <= 1
                          ? "Besok bisa penuh!"
                          : `Sekitar ${selectedTps.forecast.daysToFull} hari lagi`}
                  </div>
                </div>
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Yang Mengurus</div>
                  <div className="mt-0.5 font-bold leading-snug text-[#1B2A28]">
                    {selectedTps.admins?.[0]?.name || `Petugas Kebersihan Kec. ${selectedTps.kecamatan}`}
                  </div>
                </div>
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Area Layanan</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1D5C53]">
                    {activeTpsKelCount} kelurahan · {selectedTps.tickets?.length ?? 0} truk jalan
                  </div>
                </div>
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Kendaraan yang Bisa Masuk</div>
                  <div className="mt-0.5 font-bold text-[#1B2A28]">
                    {(selectedTps.slopePct ?? 4) <= 8
                      ? "Truk & mobil bak"
                      : (selectedTps.slopePct ?? 4) <= 15
                        ? "Mobil bak & gerobak"
                        : "Gerobak & motor saja"}
                  </div>
                </div>
                <div className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-2.5">
                  <div className="text-[#4B5E5B]">Sudah Diolah Lagi</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1D5C53]">
                    {formatKg(selectedTps.recycledTotalKg)}
                  </div>
                </div>
              </div>

              {(selectedTps.dlhOps || selectedTps.galuraCalibration) && (
                <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-2.5 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-[#1B2A28]">Data Operasional DLH &amp; Galura Jabar</span>
                    {selectedTps.galuraCalibration && (
                      <span className="rounded bg-[#E6F2EF] px-1.5 py-0.5 text-[10px] font-bold text-[#1D5C53] tabular-nums">
                        Musiman ×{selectedTps.galuraCalibration.seasonalFactor}
                      </span>
                    )}
                  </div>
                  {selectedTps.dlhOps && selectedTps.dlhOps.masukKgPerHari > 0 && (
                    <div className="text-[11px] text-[#1B2A28] tabular-nums">
                      Aliran harian DLH: <strong>{formatKg(selectedTps.dlhOps.masukKgPerHari)}</strong> masuk ·{" "}
                      <strong>{formatKg(selectedTps.dlhOps.diangkutKgPerHari)}</strong> terangkut
                      {selectedTps.dlhOps.ritasi ? ` (${selectedTps.dlhOps.ritasi} rit)` : ""}
                    </div>
                  )}
                  {selectedTps.dlhOps?.jadwalPengangkutan && (
                    <div className="text-[11px] text-[#4B5E5B]">
                      Jadwal angkut: <span className="font-medium text-[#1B2A28]">{selectedTps.dlhOps.jadwalPengangkutan}</span>
                    </div>
                  )}
                  {selectedTps.dlhOps?.sumberSampah && (
                    <div className="text-[11px] text-[#4B5E5B]">
                      Cakupan resmi DLH: <span className="font-medium text-[#1B2A28]">{selectedTps.dlhOps.sumberSampah}</span>
                    </div>
                  )}
                </div>
              )}

              {/* 2. Jenis Sampah & Aturan */}
              <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-2.5 text-xs space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <span className="font-bold text-[#1B2A28]">Boleh Buang Apa Saja?</span>
                  <span className="text-[10px] font-semibold text-[#1D5C53]">Gratis · Pisahkan basah &amp; kering</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {selectedTps.acceptedTypes.map((type) => (
                    <span
                      key={type}
                      className="rounded-md border border-[#D1DDD9] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#1B2A28]"
                    >
                      {type}
                    </span>
                  ))}
                </div>
                <div className="text-[11px] text-[#4B5E5B]">
                  {(() => {
                    const nearby = dumps.filter(
                      (d) =>
                        d.status !== "SELESAI" &&
                        Math.hypot(d.lat - selectedTps.lat, d.lng - selectedTps.lng) < 0.015
                    ).length;
                    return nearby > 0
                      ? `Ada sampah menumpuk di dekat sini: ${nearby} laporan aktif.`
                      : "Ada sampah menumpuk di dekat sini? Tidak ada, sekitar bersih.";
                  })()}
                </div>
              </div>

              {/* 3. Statistik Mini Tren Setoran Mingguan */}
              {selectedTps.deposits && selectedTps.deposits.length > 0 && (
                <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-2.5 text-xs">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-bold text-[#1B2A28]">Tren Volume Terbaru</span>
                    <span className="text-[10px] text-[#4B5E5B] tabular-nums">
                      Rata-rata {formatKg(selectedTps.forecast.avgDailyInKg)}/hari
                    </span>
                  </div>
                  <div className="relative flex h-14 items-end gap-1 pt-5">
                    {(() => {
                      const items = [...selectedTps.deposits].reverse();
                      const maxVal = Math.max(...items.map((d) => d.volumeKg), 1);
                      return items.map((d, i) => {
                        const isActive = activeBarIdx === i;
                        const dateLabel = new Date(d.date).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        });
                        return (
                          <button
                            key={`${d.date}-${i}`}
                            type="button"
                            onClick={() => setActiveBarIdx(isActive ? null : i)}
                            onMouseEnter={() => setActiveBarIdx(i)}
                            onMouseLeave={() => setActiveBarIdx(null)}
                            aria-label={`${dateLabel}: ${formatKg(d.volumeKg)}`}
                            className="group relative flex h-full flex-1 cursor-pointer items-end focus:outline-none"
                          >
                            {isActive && (
                              <span
                                className={`pointer-events-none absolute -top-5 z-10 whitespace-nowrap rounded-md bg-[#1B2A28] px-1.5 py-0.5 text-[10px] font-bold text-white shadow-md tabular-nums ${
                                  i === 0
                                    ? "left-0"
                                    : i === items.length - 1
                                      ? "right-0"
                                      : "left-1/2 -translate-x-1/2"
                                }`}
                              >
                                {dateLabel} · {formatKg(d.volumeKg)}
                              </span>
                            )}
                            <span
                              style={{ height: `${Math.max(18, Math.round((d.volumeKg / maxVal) * 100))}%` }}
                              className={`w-full rounded-t transition-colors ${
                                isActive ? "bg-[#D97706]" : "bg-[#1D5C53]/80 group-hover:bg-[#D97706]"
                              }`}
                            />
                          </button>
                        );
                      });
                    })()}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <Link
                  href={canCreateReport ? "/lapor-sampah" : "/laporan"}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#B45309] bg-[#FEF3C7]/50 px-3 py-1.5 text-xs font-bold text-[#B45309] transition-colors hover:bg-[#FEF3C7]"
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{canCreateReport ? "Lapor Kondisi Lapangan / Tumpukan" : "Kelola Laporan Masuk"}</span>
                </Link>
              </div>
            </div>
          )}

          {/* TAB SAMPAH LIAR / SUNGAI — Infografis Popup */}
          {!dataLoading && activeTab === "liar" && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#1B2A28]">{visibleDumps.length} titik laporan</span>
                <Link
                  href={canCreateReport ? "/lapor-sampah" : "/laporan"}
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-3 py-1.5 font-bold text-[#1B2A28] transition-colors duration-150 hover:bg-[#C76C06]"
                >
                  {canCreateReport ? "+ Buat Laporan" : "Kelola Laporan"}
                </Link>
              </div>

              {selectedDump && (
                <article className="space-y-2 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3">
                  {selectedDump.photoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxPhoto({
                          src: selectedDump.photoUrl!,
                          title: selectedDump.title,
                          badge: "Foto Laporan",
                          meta: formatTimestamp(selectedDump.createdAt),
                          note: selectedDump.description,
                        })
                      }
                      className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] transition-opacity hover:opacity-90"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedDump.photoUrl}
                        alt={`Foto laporan ${selectedDump.title}`}
                        className="h-36 w-full object-contain"
                      />
                    </button>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#4B5E5B]">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {formatTimestamp(selectedDump.createdAt)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-bold ${
                        selectedDump.status === "SELESAI"
                          ? "bg-[#E6F2EF] text-[#1D5C53]"
                          : selectedDump.status === "DIPROSES"
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#FEF2F2] text-[#B91C1C]"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      {selectedDump.status === "SELESAI"
                        ? "Sudah ditangani"
                        : selectedDump.status === "DIPROSES"
                          ? "Sedang diproses"
                          : "Belum ditangani"}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1B2A28]">{selectedDump.title}</h3>
                  <p className="text-[#4B5E5B]">{selectedDump.riverOrArea} · {selectedDump.locationName}</p>
                  <p className="leading-relaxed text-[#1B2A28]">{selectedDump.description}</p>
                  {(selectedDump.processProofUrl || selectedDump.resolvedProofUrl || selectedDump.status !== "BARU") && (
                    <div className="mt-2 space-y-2 rounded-lg border border-[#D1DDD9] bg-white p-2.5">
                      <p className="text-[11px] font-bold text-[#1B2A28]">
                        Bukti Tindak Lanjut Petugas
                        {selectedDump.handledBy?.name ? ` · ${selectedDump.handledBy.name}` : ""}
                      </p>
                      {!selectedDump.processProofUrl && !selectedDump.resolvedProofUrl ? (
                        <p className="text-[11px] text-[#4B5E5B]">
                          Belum ada foto bukti yang diunggah petugas.
                        </p>
                      ) : (
                        <div className="grid gap-2">
                          {selectedDump.processProofUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxPhoto({
                                  src: selectedDump.processProofUrl!,
                                  title: selectedDump.title,
                                  badge: "Bukti Diproses",
                                  badgeTone: "process",
                                  meta: selectedDump.processedAt
                                    ? formatTimestamp(selectedDump.processedAt)
                                    : undefined,
                                  note: selectedDump.processNote,
                                })
                              }
                              className="block w-full cursor-zoom-in space-y-1 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2 text-left transition-opacity hover:opacity-90"
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#B45309]">
                                <span>Bukti Diproses</span>
                                {selectedDump.processedAt && (
                                  <span className="font-normal text-[#4B5E5B]">
                                    {formatTimestamp(selectedDump.processedAt)}
                                  </span>
                                )}
                              </div>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={selectedDump.processProofUrl}
                                alt={`Bukti diproses ${selectedDump.title}`}
                                className="h-28 w-full rounded object-cover"
                              />
                              {selectedDump.processNote && (
                                <p className="text-[11px] text-[#1B2A28]">{selectedDump.processNote}</p>
                              )}
                            </button>
                          )}
                          {selectedDump.resolvedProofUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxPhoto({
                                  src: selectedDump.resolvedProofUrl!,
                                  title: selectedDump.title,
                                  badge: "Bukti Selesai",
                                  badgeTone: "done",
                                  meta: selectedDump.resolvedAt
                                    ? formatTimestamp(selectedDump.resolvedAt)
                                    : undefined,
                                  note: selectedDump.resolvedNote,
                                })
                              }
                              className="block w-full cursor-zoom-in space-y-1 rounded-lg border border-[#1D5C53]/25 bg-[#E6F2EF] p-2 text-left transition-opacity hover:opacity-90"
                            >
                              <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-[#1D5C53]">
                                <span>Bukti Selesai</span>
                                {selectedDump.resolvedAt && (
                                  <span className="font-normal text-[#4B5E5B]">
                                    {formatTimestamp(selectedDump.resolvedAt)}
                                  </span>
                                )}
                              </div>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={selectedDump.resolvedProofUrl}
                                alt={`Bukti selesai ${selectedDump.title}`}
                                className="h-28 w-full rounded object-cover"
                              />
                              {selectedDump.resolvedNote && (
                                <p className="text-[11px] text-[#1B2A28]">{selectedDump.resolvedNote}</p>
                              )}
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              )}

              <div className="space-y-2">
                {visibleDumps.length === 0 ? (
                  <p className="rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3 text-center text-xs text-[#4B5E5B]">
                    Belum ada laporan sampah liar untuk TPS Anda.
                  </p>
                ) : (
                  visibleDumps.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDump(d);
                      mapRef.current?.flyTo({ center: [d.lng, d.lat], zoom: 14 });
                    }}
                    className="w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] p-2.5 text-left transition-colors hover:border-[#1D5C53]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1B2A28]">{d.title}</span>
                      <span className="shrink-0 rounded bg-[#E6F2EF] px-1.5 py-0.5 text-[10px] font-bold text-[#1D5C53]">
                        {d.status === "SELESAI" ? "Selesai" : "Aktif"}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[#4B5E5B]">{d.riverOrArea}</div>
                  </button>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB TRACKING TRUK & TPA SARIMUKTI (Khusus Admin & Pemantau) */}
          {!dataLoading && canViewTrucks && activeTab === "truk" && (
            <div className="space-y-3.5 text-xs">
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#1D5C53]/25 bg-[#E6F2EF] px-3 py-2">
                <span className="font-semibold text-[#1D5C53]">Log Scan QR Statis Truk</span>
                <Link href="/histori-truk" className="font-bold text-[#1D5C53] underline">
                  Buka Histori &amp; QR →
                </Link>
              </div>
              <div className="space-y-2 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1B2A28]">TPA Sarimukti</span>
                  <span className="rounded-md bg-[#E6F2EF] px-2 py-0.5 font-bold text-[#1D5C53]">
                    Maks {maxPerSlot} truk/slot
                  </span>
                </div>
                <p className="text-[#4B5E5B]">{tpaStatus?.note}</p>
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
                            ? "min-h-[44px] rounded-lg bg-[#D97706] px-3 py-1.5 text-left font-bold text-[#1B2A28]"
                            : "min-h-[44px] rounded-lg border border-[#D1DDD9] bg-white px-3 py-1.5 text-left font-medium text-[#1B2A28] hover:bg-[#E6F2EF]"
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
                      ? "rounded-lg border border-[#1D5C53] bg-[#E6F2EF] p-2.5 font-semibold text-[#1D5C53]"
                      : "rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-2.5 font-semibold text-[#B91C1C]"
                  }
                >
                  {truckNotice.text}
                </div>
              )}

              {canBookTruck ? (
                <form onSubmit={handleBookTruck} className="space-y-2 rounded-xl border border-[#D1DDD9] p-3">
                  <div className="flex items-center gap-1.5 font-bold text-[#1B2A28]">
                    <CalendarClock className="h-4 w-4 text-[#1D5C53]" />
                    <span>Booking Slot Pengangkutan</span>
                  </div>
                  <select
                    aria-label="TPS Asal"
                    disabled={lockBookingTps}
                    value={bookTpsId}
                    onChange={(e) => setBookTpsId(e.target.value)}
                    className="min-h-[38px] w-full rounded-lg border border-[#D1DDD9] px-2.5 disabled:bg-[#F9FBF9]"
                  >
                    {(lockBookingTps ? tpsList.filter((t) => t.id === assignedTpsId) : tpsList).map((t) => (
                      <option key={t.id} value={t.id}>{t.code} — {t.name}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="date"
                      aria-label="Tanggal Slot"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="min-h-[38px] w-full min-w-0 rounded-lg border border-[#D1DDD9] px-2"
                    />
                    <select
                      aria-label="Pilih Slot Waktu"
                      value={slotWindow}
                      onChange={(e) => setSlotWindow(e.target.value)}
                      className="min-h-[38px] w-full min-w-0 rounded-lg border border-[#D1DDD9] px-2"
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
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="No. Polisi"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className="min-h-[38px] w-full min-w-0 rounded-lg border border-[#D1DDD9] px-2.5"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Nama Sopir"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      className="min-h-[38px] w-full min-w-0 rounded-lg border border-[#D1DDD9] px-2.5"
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
                    className="min-h-[38px] w-full rounded-lg border border-[#D1DDD9] px-2.5 tabular-nums"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] w-full rounded-lg bg-[#D97706] px-3 py-2 font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
                  >
                    Pesan Tiket Slot TPA
                  </button>
                </form>
              ) : (
                <p className="rounded-lg bg-[#F9FBF9] p-2.5 text-[#4B5E5B]">
                  Masuk sebagai <strong>Admin TPS</strong> untuk memesan slot pengangkutan truk.
                </p>
              )}

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1B2A28]">Armada ({visibleTickets.length})</span>
                  {isFallbackDate && (
                    <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                      Riwayat Terbaru
                    </span>
                  )}
                </div>
                {visibleTickets.map((tk) => (
                  <div key={tk.id} className="space-y-1.5 rounded-lg border border-[#D1DDD9] p-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold tabular-nums text-[#1B2A28]">{tk.plateNumber} · {tk.slotWindow}</span>
                      <span className="rounded bg-[#E6F2EF] px-2 py-0.5 text-[10px] font-bold text-[#1D5C53]">
                        {tk.status}
                      </span>
                    </div>
                    <div className="text-[#4B5E5B]">
                      {tk.tps.name} · {tk.driverName} · {formatKg(tk.estimatedKg)}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          calculateRoute(tk.tps, TPA_SARIMUKTI, `${tk.tps.name} → TPA Sarimukti`)
                        }
                        className="rounded border border-[#1D5C53] px-2 py-1 text-[11px] font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
                      >
                        Rute Landai
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(`${tk.tps.lat},${tk.tps.lng}`)}&destination=${encodeURIComponent(`${TPA_SARIMUKTI.lat},${TPA_SARIMUKTI.lng}`)}&travelmode=driving`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#D1DDD9] px-2 py-1 text-[11px] font-semibold text-[#4B5E5B] hover:border-[#1D5C53]"
                      >
                        Maps <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                      {canAdvanceTicket(tk) && tk.status === TicketStatus.BOOKED && (
                        <button
                          type="button"
                          onClick={() => advanceTruckStatus(tk.id, TicketStatus.ON_THE_WAY)}
                          className="rounded bg-[#1D5C53] px-2 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                        >
                          Berangkat
                        </button>
                      )}
                      {canAdvanceTicket(tk) && tk.status === TicketStatus.ON_THE_WAY && (
                        <button
                          type="button"
                          onClick={() => advanceTruckStatus(tk.id, TicketStatus.AT_TPA)}
                          className="rounded-md bg-[#D97706] px-2.5 py-1 text-[11px] font-bold text-[#1B2A28]"
                        >
                          Tiba
                        </button>
                      )}
                      {canAdvanceTicket(tk) && tk.status === TicketStatus.AT_TPA && (
                        <button
                          type="button"
                          onClick={() => advanceTruckStatus(tk.id, TicketStatus.COMPLETED)}
                          className="rounded bg-[#1D5C53] px-2 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                        >
                          Selesai
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.aside>
        )}
      </AnimatePresence>

      {/* Pop-up Legenda Peta Lengkap di Samping Kiri Bawah (di atas ScaleControl & bebas tabrak FAB chat) */}
      <div
        className={`pointer-events-auto absolute bottom-10 left-2.5 z-10 max-w-[calc(100%-5rem)] sm:bottom-11 sm:left-4 sm:max-w-[calc(100%-2rem)] ${
          drawerOpen ? "hidden md:block" : ""
        }`}
      >
        <div className="rounded-xl border border-[#D1DDD9] bg-white text-[#1B2A28] shadow-md">
          <div className="flex items-center justify-between gap-4 border-b border-[#D1DDD9] px-3.5 py-2">
            <div className="text-left">
              <div className="text-[11px] font-black tracking-wider text-[#134E4A] uppercase">
                Legenda Peta
              </div>
              <div className="text-[10px] font-medium text-[#4B5E5B]">
                Bandung Raya · Status &amp; Batas Wilayah
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLegendOpen((v) => !v)}
              aria-expanded={legendOpen}
              aria-label={legendOpen ? "Ciutkan legenda peta" : "Buka legenda peta"}
              className="rounded-md border border-[#D1DDD9] bg-[#F9FBF9] px-2 py-0.5 text-[10px] font-bold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
            >
              {legendOpen ? "Tutup" : "Lihat"}
            </button>
          </div>

          {legendOpen && (
            <div className="grid max-h-[42vh] grid-cols-1 gap-3 overflow-y-auto p-3 text-[11px] sm:grid-cols-3 sm:gap-4">
              {/* Kolom 1: Status TPS & Warna Poligon (klik untuk buka tab TPS / toggle poligon) */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("tps")}
                  className="flex items-center gap-1.5 text-[10px] font-bold tracking-wide text-[#134E4A] uppercase hover:underline"
                >
                  <img src="/images/icon-tps.jpg" alt="" className="h-6 w-6 rounded-full border-2 border-[#1D5C53] bg-white object-cover" />
                  <span>TPS (%) &amp; Poligon</span>
                </button>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#1D5C53] text-[8px] font-black text-white">%</span>
                  <span className="h-3.5 w-3.5 shrink-0 rounded-xs border border-[#1B2A28]/25 bg-[#16A34A]" />
                  <span className="font-semibold">Aman (&lt;70%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm bg-[#D97706] text-[8px] font-black text-[#1B2A28]">%</span>
                  <span className="h-3.5 w-3.5 shrink-0 rounded-xs border border-[#1B2A28]/25 bg-[#EAB308]" />
                  <span className="font-semibold">Waspada (70–89%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#B91C1C] text-[8px] font-black text-white">%</span>
                  <span className="h-3.5 w-3.5 shrink-0 rounded-xs border border-[#1B2A28]/25 bg-[#DC2626]" />
                  <span className="font-semibold">Krisis (&ge;90%)</span>
                </div>
              </div>

              {/* Kolom 2: Ikon Fasilitas & Rute Interaktif (match 100% dengan marker peta) */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#4B5E5B] uppercase">
                  Ikon &amp; Rute (Klik)
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("tps");
                    setSelectedTpa("SARIMUKTI");
                    setSelectedTps(null);
                    setSelectedKel(null);
                    setDrawerOpen(true);
                    mapRef.current?.flyTo({
                      center: [TPA_SARIMUKTI.lng, TPA_SARIMUKTI.lat],
                      zoom: 12.5,
                      duration: 700,
                    });
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left font-semibold transition-colors hover:bg-[#E6F2EF]"
                >
                  <img src="/images/icon-tpa.jpg" alt="TPA Sarimukti" className="h-6 w-6 shrink-0 rounded-full border-2 border-[#1B2A28] bg-white object-cover" />
                  <span>TPA Sarimukti</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("liar")}
                  className={`flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left font-semibold transition-colors hover:bg-[#FEE2E2]/60 ${
                    activeTab === "liar" ? "bg-[#FEE2E2]/70 text-[#B91C1C]" : ""
                  }`}
                >
                  <img src="/images/icon-sampah.jpg" alt="Tumpukan Sampah" className="h-6 w-6 shrink-0 rounded-full border-2 border-[#B91C1C] bg-white object-cover" />
                  <span>Tumpukan Sampah</span>
                </button>
                {canViewTrucks && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("truk")}
                    className={`flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left font-semibold transition-colors hover:bg-[#FEF3C7]/60 ${
                      activeTab === "truk" ? "bg-[#FEF3C7]/70 text-[#B45309]" : ""
                    }`}
                  >
                    <img src="/images/icon-truk.jpg" alt="Mobil Truk" className="h-6 w-6 shrink-0 rounded-full border-2 border-[#D97706] bg-white object-cover" />
                    <span>Mobil Truk &amp; Rute</span>
                  </button>
                )}
              </div>

              {/* Kolom 3: Batas Administrasi & Toggle Poligon */}
              <div className="space-y-1.5">
                <div className="text-[10px] font-bold tracking-wide text-[#4B5E5B] uppercase">
                  Batas Wilayah
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-5 shrink-0 bg-[#1D5C53]" />
                  <span className="font-semibold">Batas Kota Bandung</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-block h-0.5 w-5 shrink-0 border-t-2 border-dashed border-[#2E6F8E]" />
                  <span className="font-semibold">Batas Kab. Bandung</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAllData((v) => !v)}
                  className="flex w-full items-center gap-2 rounded-md px-1 py-0.5 text-left font-semibold text-[#1D5C53] transition-colors hover:bg-[#E6F2EF]"
                >
                  <span className="inline-block h-0.5 w-5 shrink-0 bg-[#1B2A28]/50" />
                  <span>Batas Kel. ({showAllData ? "Warna On" : "Warna Off"})</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      <PhotoLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </div>
  );
}
