"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import type maplibregl from "maplibre-gl";
import { Role, TpaCondition, TicketStatus } from "@prisma/client";
import {
  Layers,
  MapPin,
  Navigation,
  Truck,
  AlertTriangle,
  Mountain,
  Compass,
  ExternalLink,
  CalendarClock,
} from "lucide-react";
import { formatKg, getSlopeCategory } from "@/lib/geo/bandung-math";
import { getJakartaDateIso, TRUCK_TIME_SLOTS } from "@/lib/constants";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";
import { SkeletonMapPanel } from "@/components/ui/Skeleton";
import { SharedPill } from "@/components/motion/Primitives";

type MapTab = "tps" | "kelurahan" | "liar" | "truk";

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
  dataSource: "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
  capacity: { percent: number; status: string; label: string; color: string; badgeClass: string; remainingKg: number };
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
  recommendedTps: { code: string; name: string; lat: number; lng: number; distanceKm: number; remainingKg: number; slopePct: number } | null;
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
  dataSource: "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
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
  updatedByName: string | null;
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

const TPA_SARIMUKTI = { lat: -6.8012, lng: 107.3504, name: "TPA Regional Sarimukti", slopePct: 12.5 };

export function BandungMapClient({
  userRole,
  assignedTpsId = null,
  initialTab = "tps",
}: {
  userRole: Role | null;
  assignedTpsId?: string | null;
  initialTab?: MapTab;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const kelMapRef = useRef<Map<string, EnrichedKelurahan>>(new Map());
  const rawKelGeoRef = useRef<GeoJSON.Feature[] | null>(null);
  const kelLayerListenersAttachedRef = useRef(false);

  const [activeTab, setActiveTab] = useState<MapTab>(initialTab);
  const [showContour, setShowContour] = useState(true);
  const [qgisAvailable, setQgisAvailable] = useState(false);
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
  const [kelFilter, setKelFilter] = useState<"ALL" | "32.73" | "32.04">("ALL");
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

  const loadTickets = useCallback(async (dateStr: string) => {
    const ticketRes = await fetch(`/api/truck-tickets?date=${encodeURIComponent(dateStr)}`)
      .then((r) => r.json())
      .catch(() => ({ tickets: [], tpaStatus: null, isFallbackDate: false }));
    setTickets(ticketRes.tickets || []);
    setIsFallbackDate(Boolean(ticketRes.isFallbackDate));
    if (ticketRes.tpaStatus) setTpaStatus(ticketRes.tpaStatus);
  }, []);

  // Fetch 1x saat mount (memperbaiki bug refetch ganda saat klik TPS/dropdown)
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
        setSelectedTps((prev) => prev ?? nextTps[0] ?? null);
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

  // Inisialisasi 1 engine MapLibre GL JS + Kontur AWS Terrarium DEM + Highlight Kota & Kab Bandung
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
        center: [107.6191, -6.9175],
        zoom: 10.3,
        maxZoom: 19,
        minZoom: 4,
        style: {
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution:
                "© OpenStreetMap (ODbL) · Batas: cahyadsn/wilayah_boundaries (MIT) · Kontur: AWS Terrarium DEM",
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
                "raster-saturation": -0.35,
                "raster-brightness-min": 0.08,
              },
            },
            {
              id: "contour-lines",
              type: "line",
              source: "contours",
              "source-layer": "contours",
              paint: {
                "line-color": "#1D5C53",
                "line-opacity": 0.28,
                "line-width": ["match", ["get", "level"], 1, 1.3, 0.6],
              },
            },
          ],
        },
      });

      map.addControl(new ml.NavigationControl(), "top-right");
      map.addControl(new ml.ScaleControl({ maxWidth: 140, unit: "metric" }), "bottom-left");

      map.on("load", async () => {
        if (cancelled) return;

        // 1. Highlight Makro Kota Bandung (32.73) & Kab. Bandung (32.04) — DATA RESMI
        try {
          const kabRes = await fetch("/geo/real/kab-bandung-raya.geojson");
          if (kabRes.ok) {
            const kabGeo = await kabRes.json();
            map.addSource("kab-bandung-raya", { type: "geojson", data: kabGeo });

            map.addLayer({
              id: "kota-bandung-fill",
              type: "fill",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.73"],
              paint: { "fill-color": "#1D5C53", "fill-opacity": 0.22 },
            });
            map.addLayer({
              id: "kota-bandung-line",
              type: "line",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.73"],
              paint: { "line-color": "#1D5C53", "line-width": 2.5 },
            });

            map.addLayer({
              id: "kab-bandung-fill",
              type: "fill",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.04"],
              paint: { "fill-color": "#2E6F8E", "fill-opacity": 0.16 },
            });
            map.addLayer({
              id: "kab-bandung-line",
              type: "line",
              source: "kab-bandung-raya",
              filter: ["==", ["get", "kode"], "32.04"],
              paint: { "line-color": "#2E6F8E", "line-width": 2, "line-dasharray": [3, 2] },
            });
          }
        } catch {
          setMapError("Sebagian layer batas kabupaten gagal dimuat.");
        }

        // 2. Source rute OSRM + lereng
        map.addSource("active-route", {
          type: "geojson",
          data: { type: "FeatureCollection", features: [] },
        });
        map.addLayer({
          id: "active-route-line",
          type: "line",
          source: "active-route",
          paint: {
            "line-color": "#D97706",
            "line-width": 5,
            "line-opacity": 0.92,
          },
          layout: { "line-cap": "round", "line-join": "round" },
        });

        // 3. Layer opsional QGIS DEMNAS BIG hanya dimuat jika diaktifkan via env (hindari 404)
        const qgisUrl = process.env.NEXT_PUBLIC_QGIS_SLOPE_URL?.trim();
        if (qgisUrl) {
          try {
            const qgisRes = await fetch(qgisUrl);
            if (qgisRes.ok) {
              const qgisGeo = await qgisRes.json();
              map.addSource("qgis-demnas", { type: "geojson", data: qgisGeo });
              map.addLayer({
                id: "qgis-demnas-layer",
                type: "line",
                source: "qgis-demnas",
                paint: { "line-color": "#B45309", "line-width": 1.4, "line-opacity": 0.6 },
              });
              setQgisAvailable(true);
            }
          } catch {
            // Opsional — default pakai AWS Terrarium DEM
          }
        }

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

  // Toggle visibilitas garis kontur
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (map.getLayer("contour-lines")) {
      map.setLayoutProperty("contour-lines", "visibility", showContour ? "visible" : "none");
    }
  }, [showContour, mapReady]);

  // Layer Choropleth Kelurahan 3 Warna (Hijau / Kuning / Merah) saat Tab Kelurahan aktif
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    let cancelled = false;

    async function syncKelurahanLayer() {
      const m = mapRef.current;
      if (!m) return;
      if (activeTab !== "kelurahan") {
        if (m.getLayer("kel-choropleth-fill")) m.setLayoutProperty("kel-choropleth-fill", "visibility", "none");
        if (m.getLayer("kel-choropleth-line")) m.setLayoutProperty("kel-choropleth-line", "visibility", "none");
        if (m.getLayer("kota-bandung-fill")) m.setLayoutProperty("kota-bandung-fill", "visibility", "visible");
        if (m.getLayer("kab-bandung-fill")) m.setLayoutProperty("kab-bandung-fill", "visibility", "visible");
        return;
      }

      // Redupkan fill kab/kota supaya 3 warna kelurahan tampil jernih
      if (m.getLayer("kota-bandung-fill")) m.setLayoutProperty("kota-bandung-fill", "visibility", "none");
      if (m.getLayer("kab-bandung-fill")) m.setLayoutProperty("kab-bandung-fill", "visibility", "none");

      if (!rawKelGeoRef.current) {
        try {
          const [kotaRes, kabRes] = await Promise.all([
            fetch("/geo/real/kel-kota-bandung.geojson"),
            fetch("/geo/real/kel-kab-bandung.geojson"),
          ]);
          if (!kotaRes.ok || !kabRes.ok) {
            setMapError("Gagal memuat poligon batas kelurahan Bandung Raya.");
            return;
          }
          const [kotaGeo, kabGeo] = await Promise.all([kotaRes.json(), kabRes.json()]);
          if (cancelled) return;
          rawKelGeoRef.current = [...kotaGeo.features, ...kabGeo.features];
        } catch {
          setMapError("Gagal memuat poligon batas kelurahan Bandung Raya.");
          return;
        }
      }

      const kelByKode = new Map(kelList.map((k) => [k.kode, k]));
      kelMapRef.current = kelByKode;

      const enrichedFeatures = rawKelGeoRef.current.map((f: GeoJSON.Feature) => {
        const kode = String(f.properties?.kode ?? "");
        const meta = kelByKode.get(kode);
        return {
          ...f,
          properties: {
            ...f.properties,
            dailyVolumeKg: meta?.dailyVolumeKg ?? 1200,
            level: meta?.status.level ?? "HIJAU",
            color: meta?.status.color ?? "#16A34A",
          },
        };
      });

      const collection: GeoJSON.FeatureCollection = {
        type: "FeatureCollection",
        features: enrichedFeatures,
      };

      const existingSrc = m.getSource("kelurahan-real") as maplibregl.GeoJSONSource | undefined;
      if (!existingSrc) {
        m.addSource("kelurahan-real", { type: "geojson", data: collection });
        m.addLayer({
          id: "kel-choropleth-fill",
          type: "fill",
          source: "kelurahan-real",
          paint: {
            "fill-color": [
              "match",
              ["get", "level"],
              "MERAH",
              "#DC2626",
              "KUNING",
              "#EAB308",
              "#16A34A",
            ],
            "fill-opacity": 0.45,
          },
        });
        m.addLayer({
          id: "kel-choropleth-line",
          type: "line",
          source: "kelurahan-real",
          paint: { "line-color": "#1B2A28", "line-width": 0.7, "line-opacity": 0.55 },
        });

        if (!kelLayerListenersAttachedRef.current) {
          kelLayerListenersAttachedRef.current = true;
          m.on("click", "kel-choropleth-fill", (ev) => {
            const kode = ev.features?.[0]?.properties?.kode;
            if (!kode) return;
            const found = kelMapRef.current.get(String(kode));
            if (found) setSelectedKel(found);
          });
          m.on("mouseenter", "kel-choropleth-fill", () => {
            m.getCanvas().style.cursor = "pointer";
          });
          m.on("mouseleave", "kel-choropleth-fill", () => {
            m.getCanvas().style.cursor = "";
          });
        }
      } else {
        existingSrc.setData(collection);
        m.setLayoutProperty("kel-choropleth-fill", "visibility", "visible");
        m.setLayoutProperty("kel-choropleth-line", "visibility", "visible");
      }

      const filterExpr =
        kelFilter === "ALL" ? null : (["==", ["get", "kabupatenKode"], kelFilter] as maplibregl.FilterSpecification);
      m.setFilter("kel-choropleth-fill", filterExpr);
      m.setFilter("kel-choropleth-line", filterExpr);
    }

    syncKelurahanLayer();
    return () => {
      cancelled = true;
    };
  }, [activeTab, mapReady, kelList, kelFilter]);

  // Sinkronisasi Marker HTML per Tab (TPS, Titik Sampah Liar, Tracking Truk + TPA)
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
        else map.flyTo({ center, zoom });
      };

      if (activeTab === "tps" || activeTab === "kelurahan") {
        for (const tps of tpsList) {
          const el = document.createElement("button");
          el.type = "button";
          el.setAttribute("aria-label", `${tps.name} (${tps.capacity.label}, ${tps.capacity.percent}%)`);
          el.style.cssText = `width:28px;height:28px;border-radius:999px;background:${tps.capacity.color};border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;display:flex;align-items:center;justify-content:center;color:#fff;font-size:10px;font-weight:800;`;
          el.textContent = tps.capacity.status === "KRITIS" ? "!" : "T";
          el.addEventListener("click", () => {
            setSelectedTps(tps);
            moveCamera([tps.lng, tps.lat], Math.max(map.getZoom(), 13.5));
          });
          const mk = new ml.Marker({ element: el }).setLngLat([tps.lng, tps.lat]).addTo(map);
          markersRef.current.push(mk);
        }
      }

      if (activeTab === "liar") {
        for (const dump of dumps) {
          const color = dump.status === "SELESAI" ? "#1D5C53" : dump.status === "DIPROSES" ? "#D97706" : "#B91C1C";
          const el = document.createElement("button");
          el.type = "button";
          el.setAttribute("aria-label", `${dump.title} (${dump.status})`);
          el.style.cssText = `width:30px;height:30px;border-radius:8px;background:${color};border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;color:#fff;display:flex;align-items:center;justify-content:center;`;
          // Crisp inline vector SVG (no emoji icons per UI/UX Pro Max)
          el.innerHTML = `<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`;
          el.addEventListener("click", () => {
            setSelectedDump(dump);
            moveCamera([dump.lng, dump.lat], 14);
          });
          markersRef.current.push(new ml.Marker({ element: el }).setLngLat([dump.lng, dump.lat]).addTo(map));
        }
      }

      if (activeTab === "truk") {
        // Marker TPA Sarimukti
        const tpaEl = document.createElement("div");
        tpaEl.style.cssText =
          "padding:4px 8px;border-radius:8px;background:#1D5C53;color:#fff;font-size:11px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);";
        tpaEl.textContent = "TPA Sarimukti";
        markersRef.current.push(
          new ml.Marker({ element: tpaEl }).setLngLat([TPA_SARIMUKTI.lng, TPA_SARIMUKTI.lat]).addTo(map)
        );

        for (const tk of tickets) {
          if (tk.currentLat == null || tk.currentLng == null) continue;
          const el = document.createElement("div");
          el.style.cssText =
            "padding:3px 8px;border-radius:999px;background:#D97706;color:#fff;font-size:10px;font-weight:800;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.3);display:inline-flex;align-items:center;gap:4px;";
          const iconSpan = document.createElement("span");
          iconSpan.innerHTML = `<svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>`;
          const plateSpan = document.createElement("span");
          plateSpan.textContent = tk.plateNumber;
          el.append(iconSpan, plateSpan);
          markersRef.current.push(new ml.Marker({ element: el }).setLngLat([tk.currentLng, tk.currentLat]).addTo(map));
        }
      }
    }
    syncMarkers();
    return () => {
      cancelled = true;
    };
  }, [activeTab, mapReady, tpsList, dumps, tickets]);

  // Sinkronisasi garis rute aktif ke layer MapLibre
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
        setActiveRoute({ ...data, label });
        mapRef.current?.flyTo({
          center: [(from.lng + to.lng) / 2, (from.lat + to.lat) / 2],
          zoom: 12,
        });
      }
    } finally {
      setRouteLoading(false);
    }
  }

  function flyPreset(mode: "indonesia" | "bandung" | "scale1000") {
    const map = mapRef.current;
    if (!map) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const go = (center: [number, number], zoom: number) =>
      reduce ? map.jumpTo({ center, zoom }) : map.flyTo({ center, zoom });
    if (mode === "indonesia") {
      go([117.5, -2.5], 4.3);
    } else if (mode === "bandung") {
      go([107.6191, -6.96], 10.2);
    } else {
      const target = selectedTps ?? { lng: 107.579187, lat: -6.88077 };
      go([target.lng, target.lat], 18.5);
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

  // Hitung kuota HANYA dari tiket yang benar-benar bertanggal slotDate terpilih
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

  return (
    <div className="space-y-4">
      {/* Tab Bar (4.1 - 4.4) + Kontrol Peta */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-3">
        <div role="tablist" aria-label="Layer Peta Geospasial" className="flex flex-wrap gap-1.5">
          {[
            { id: "tps" as const, label: "4.1 TPS", icon: MapPin },
            { id: "kelurahan" as const, label: "4.2 Kelurahan/Desa", icon: Layers },
            { id: "liar" as const, label: "4.3 Sampah Liar / Sungai", icon: AlertTriangle },
            { id: "truk" as const, label: "4.4 Tracking Truk & TPA", icon: Truck },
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
                    ? "relative inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold text-[#FFFFFF]"
                    : "relative inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#E6F2EF] px-3.5 py-2 text-xs font-semibold text-[#1D5C53] transition-colors hover:bg-[#D1DDD9]"
                }
              >
                {active && <SharedPill layoutId="map-tab-pill" className="bg-[#1D5C53]" />}
                <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => flyPreset("indonesia")}
            className="min-h-[40px] rounded-lg border border-[#D1DDD9] px-2.5 py-1.5 font-medium text-[#1B2A28] hover:bg-[#E6F2EF]"
          >
            Peta Indonesia
          </button>
          <button
            type="button"
            onClick={() => flyPreset("bandung")}
            className="min-h-[40px] rounded-lg border border-[#1D5C53] px-2.5 py-1.5 font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
          >
            Bandung Raya
          </button>
          <button
            type="button"
            onClick={() => flyPreset("scale1000")}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#D97706] px-2.5 py-1.5 font-bold text-[#FFFFFF] hover:bg-[#B45309]"
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Skala 1:1000</span>
          </button>
          <button
            type="button"
            aria-pressed={showContour}
            onClick={() => setShowContour((v) => !v)}
            className={
              showContour
                ? "inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#E6F2EF] px-2.5 py-1.5 font-semibold text-[#1D5C53]"
                : "inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-[#D1DDD9] px-2.5 py-1.5 font-medium text-[#4B5E5B]"
            }
          >
            <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kontur {showContour ? "ON" : "OFF"}</span>
          </button>
        </div>
      </div>

      {/* Layout Utama: Peta MapLibre (Kiri) + Panel Detail Kontekstual (Kanan) */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="civic-card relative overflow-hidden rounded-xl lg:col-span-8">
          <div ref={containerRef} className="h-[580px] w-full" aria-label="Peta interaktif MapLibre Bandung Raya" />
          {!mapReady && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute inset-0 bottom-10 flex flex-col items-center justify-center gap-2 bg-[#E6F2EF]/70 backdrop-blur-[1px]"
            >
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-[#1D5C53] border-t-transparent motion-reduce:animate-none" />
              <span className="text-xs font-semibold text-[#1D5C53]">Memuat peta MapLibre &amp; batas wilayah Bandung Raya...</span>
            </div>
          )}

          {/* Legenda Ringkas */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#D1DDD9] bg-[#FFFFFF] px-4 py-2.5 text-xs text-[#4B5E5B]">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B2A28]">
                <span className="h-3 w-3 rounded-sm bg-[#1D5C53]" /> Kota Bandung (32.73)
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B2A28]">
                <span className="h-3 w-3 rounded-sm bg-[#2E6F8E]" /> Kab. Bandung (32.04)
              </span>
              {activeTab === "kelurahan" && (
                <>
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" /> &lt;2t</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#EAB308]" /> 2–4,9t</span>
                  <span className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> &ge;5t</span>
                </>
              )}
            </div>
            <span>
              Kontur: {qgisAvailable ? "QGIS DEMNAS + AWS DEM" : "AWS Terrarium DEM (siap drop-in QGIS)"}
            </span>
          </div>
        </div>

        {/* Panel Kanan per Tab */}
        <aside className="space-y-4 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] lg:col-span-4 lg:max-h-[632px] lg:overflow-y-auto">
          {mapError && (
            <div role="alert" className="rounded-lg border border-[#B91C1C] bg-[#FEF2F2] p-2.5 text-xs font-medium text-[#B91C1C]">
              {mapError}
            </div>
          )}

          {dataLoading && <SkeletonMapPanel />}

          {/* TAB 4.1: DETAIL TPS + FORECAST + RUTE LANDAI */}
          {!dataLoading && activeTab === "tps" && selectedTps && (
            <div className="space-y-3.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <DataSourceBadge source={selectedTps.dataSource} label="Titik TPS: Data Resmi" />
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${selectedTps.capacity.badgeClass}`}>
                  {selectedTps.capacity.label} ({selectedTps.capacity.percent}%)
                </span>
              </div>

              <div>
                <h2 className="text-lg font-extrabold text-[#1B2A28]">{selectedTps.name}</h2>
                <p className="text-xs text-[#4B5E5B]">{selectedTps.address}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-[#F9FBF9] p-2.5 border border-[#D1DDD9]">
                  <div className="text-[#4B5E5B]">Volume / Kapasitas</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1B2A28]">
                    {formatKg(selectedTps.currentVolumeKg)} / {formatKg(selectedTps.maxCapacityKg)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#F9FBF9] p-2.5 border border-[#D1DDD9]">
                  <div className="text-[#4B5E5B]">Total Terdaur Ulang</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1D5C53]">
                    {formatKg(selectedTps.recycledTotalKg)}
                  </div>
                </div>
                <div className="rounded-lg bg-[#F9FBF9] p-2.5 border border-[#D1DDD9]">
                  <div className="text-[#4B5E5B]">Kontur / Kemiringan</div>
                  <div className="mt-0.5 flex items-center gap-1.5 font-bold">
                    <span>{selectedTps.slopePct ?? 4}%</span>
                    <span className={`rounded px-1.5 py-0.5 text-[11px] ${getSlopeCategory(selectedTps.slopePct).badgeClass}`}>
                      {getSlopeCategory(selectedTps.slopePct).label}
                    </span>
                  </div>
                </div>
                <div className="rounded-lg bg-[#F9FBF9] p-2.5 border border-[#D1DDD9]">
                  <div className="text-[#4B5E5B]">Elevasi</div>
                  <div className="mt-0.5 font-bold tabular-nums text-[#1B2A28]">{selectedTps.elevationM ?? 720} mdpl</div>
                </div>
              </div>

              <div>
                <div className="mb-1 text-xs font-semibold text-[#1B2A28]">Jenis Sampah yang Bisa Diolah:</div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTps.acceptedTypes.map((type) => (
                    <span key={type} className="rounded-full bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-medium text-[#1D5C53]">
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              {/* Forecast 1 Bulan */}
              <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3 text-xs space-y-1">
                <div className="font-bold text-[#1B2A28]">Forecast 30 Hari ke Depan</div>
                <div>Proyeksi 30 hari: <strong className="tabular-nums">{formatKg(selectedTps.forecast.projected30dKg)}</strong></div>
                <div>
                  Perkiraan penuh:{" "}
                  <strong className={selectedTps.forecast.daysToFull <= 14 ? "text-[#B91C1C]" : "text-[#1D5C53]"}>
                    {selectedTps.forecast.estFullDateIso} ({selectedTps.forecast.daysToFull} hari lagi)
                  </strong>
                </div>
              </div>

              {/* Saran Pengalihan */}
              {selectedTps.diversion && (
                <div className="rounded-xl border border-[#D97706] bg-[#FEF3C7] p-3 text-xs space-y-1.5">
                  <div className="font-bold text-[#B45309]">Saran Pengalihan Beban TPS</div>
                  <p className="text-[#1B2A28]">
                    Alihkan ke <strong>{selectedTps.diversion.name}</strong> ({selectedTps.diversion.distanceKm} km,
                    sisa {formatKg(selectedTps.diversion.remainingKg)}, lereng {selectedTps.diversion.slopePct}%).
                  </p>
                  <button
                    type="button"
                    disabled={routeLoading}
                    onClick={() => {
                      const target = tpsList.find((x) => x.id === selectedTps.diversion?.id);
                      if (target) {
                        calculateRoute(selectedTps, target, `Pengalihan ${selectedTps.code} → ${target.code}`);
                      }
                    }}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-bold text-[#FFFFFF] hover:bg-[#B45309]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>{routeLoading ? "Menghitung..." : "Tampilkan Rute Landai Pengalihan"}</span>
                  </button>
                </div>
              )}

              {/* Rute ke TPA Sarimukti */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={routeLoading}
                  onClick={() =>
                    calculateRoute(selectedTps, TPA_SARIMUKTI, `Rute ${selectedTps.name} → TPA Sarimukti`)
                  }
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1D5C53] px-3 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#15453E]"
                >
                  <Navigation className="h-4 w-4" />
                  <span>{routeLoading ? "Menghitung..." : "Rute Landai ke TPA"}</span>
                </button>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${selectedTps.lat},${selectedTps.lng}&travelmode=driving`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-1 rounded-lg border border-[#1D5C53] px-3 py-2 text-xs font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>

              {activeRoute && (
                <div className="rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-3 text-xs space-y-1">
                  <div className="font-bold text-[#1D5C53]">{activeRoute.label}</div>
                  <div>
                    Jarak: <strong>{activeRoute.recommended.distanceKm} km</strong> · Estimasi:{" "}
                    <strong>{activeRoute.recommended.durationMin} menit</strong>
                  </div>
                  <div>
                    Kemiringan rata-rata: <strong>{activeRoute.recommended.estimatedSlopePct}%</strong> (
                    <strong>{activeRoute.recommended.slopeLabel}</strong>)
                  </div>
                  <a
                    href={activeRoute.googleMapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-[#D97706] underline"
                  >
                    Buka Navigasi Rute di Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          {/* TAB 4.2: KELURAHAN / DESA (3 WARNA + REKOMENDASI TPS) */}
          {!dataLoading && activeTab === "kelurahan" && (
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <DataSourceBadge source="REAL_OPEN_DATA" label="Batas: Asli BIG/Kemendagri" />
                <DataSourceBadge source="SIMULATED_DUMMY" label="Volume: Simulasi" />
              </div>

              <div>
                <label htmlFor="kel-region" className="mb-1 block font-semibold text-[#1B2A28]">
                  Filter Wilayah ({kelList.length} Kelurahan/Desa Asli)
                </label>
                <select
                  id="kel-region"
                  value={kelFilter}
                  onChange={(e) => setKelFilter(e.target.value as "ALL" | "32.73" | "32.04")}
                  className="min-h-[44px] w-full rounded-lg border border-[#D1DDD9] px-3 text-sm"
                >
                  <option value="ALL">Kota Bandung + Kab. Bandung (431)</option>
                  <option value="32.73">Kota Bandung saja (151)</option>
                  <option value="32.04">Kabupaten Bandung saja (280)</option>
                </select>
              </div>

              {selectedKel ? (
                <div className="rounded-xl border border-[#1D5C53] bg-[#F9FBF9] p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] text-[#4B5E5B]">{selectedKel.kode}</span>
                    <span
                      className="rounded-full px-2 py-0.5 text-[11px] font-bold text-[#FFFFFF]"
                      style={{ backgroundColor: selectedKel.status.color }}
                    >
                      {selectedKel.status.label}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#1B2A28]">{selectedKel.name}</h3>
                  <p className="text-[#4B5E5B]">
                    Kec. {selectedKel.kecamatanName}, {selectedKel.kabupatenName}
                  </p>
                  <div className="rounded-lg bg-[#E6F2EF] p-2.5 font-semibold text-[#1D5C53]">
                    {selectedKel.recommendationText}
                  </div>
                  {selectedKel.recommendedTps && (
                    <button
                      type="button"
                      disabled={routeLoading}
                      onClick={() =>
                        calculateRoute(
                          selectedKel,
                          selectedKel.recommendedTps!,
                          `Kirim ${selectedKel.name} → ${selectedKel.recommendedTps!.name}`
                        )
                      }
                      className="min-h-[40px] w-full rounded-lg bg-[#D97706] px-3 py-2 font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309] disabled:opacity-60"
                    >
                      {routeLoading ? "Menghitung Rute..." : "Hitung Rute Jalan Landai ke TPS Ini"}
                    </button>
                  )}
                  {activeRoute && (
                    <div className="rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-3 text-xs space-y-1">
                      <div className="font-bold text-[#1D5C53]">{activeRoute.label}</div>
                      <div>
                        Jarak: <strong className="tabular-nums">{activeRoute.recommended.distanceKm} km</strong> · Estimasi:{" "}
                        <strong className="tabular-nums">{activeRoute.recommended.durationMin} menit</strong>
                      </div>
                      <div>
                        Kemiringan rata-rata: <strong className="tabular-nums">{activeRoute.recommended.estimatedSlopePct}%</strong> (
                        <strong>{activeRoute.recommended.slopeLabel}</strong>)
                      </div>
                      <a
                        href={activeRoute.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-bold text-[#D97706] underline"
                      >
                        Buka Navigasi Rute di Google Maps <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <p className="rounded-lg bg-[#E6F2EF] p-3 text-[#1D5C53]">
                  Klik salah satu poligon kelurahan di peta (Hijau/Kuning/Merah) atau pilih daftar prioritas Merah di bawah:
                </p>
              )}

              <div className="space-y-1.5">
                <div className="font-bold text-[#1B2A28]">Prioritas Merah (&ge; 5 ton/hari — Simulasi):</div>
                {kelList
                  .filter((k) => k.status.level === "MERAH" && (kelFilter === "ALL" || k.kabupatenKode === kelFilter))
                  .slice(0, 8)
                  .map((k) => (
                    <button
                      key={k.kode}
                      type="button"
                      onClick={() => {
                        setSelectedKel(k);
                        mapRef.current?.flyTo({ center: [k.lng, k.lat], zoom: 13.5 });
                      }}
                      className="w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] p-2.5 text-left hover:border-[#1D5C53]"
                    >
                      <div className="flex justify-between font-bold text-[#1B2A28]">
                        <span>{k.name}</span>
                        <span className="tabular-nums text-[#B91C1C]">{formatKg(k.dailyVolumeKg)}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#4B5E5B]">
                        → {k.recommendedTps?.name} ({k.recommendedTps?.distanceKm} km)
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* TAB 4.3: TITIK SAMPAH LIAR / SUNGAI */}
          {!dataLoading && activeTab === "liar" && (
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-extrabold text-[#1B2A28]">Titik Sampah Liar &amp; Sungai</h2>
                <Link
                  href="/lapor-sampah"
                  className="rounded-lg bg-[#D97706] px-3 py-1.5 font-bold text-[#FFFFFF] hover:bg-[#B45309]"
                >
                  + Lapor Titik
                </Link>
              </div>
              {selectedDump && (
                <div className="rounded-xl border border-[#D97706] bg-[#FEF3C7] p-3 space-y-1.5">
                  <div className="font-bold text-[#1B2A28]">{selectedDump.title}</div>
                  <div className="text-[#4B5E5B]">{selectedDump.riverOrArea} · {selectedDump.locationName}</div>
                  <p className="text-[#1B2A28]">{selectedDump.description}</p>
                  {selectedDump.photoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedDump.photoUrl}
                      alt={`Bukti foto ${selectedDump.title}`}
                      className="mt-2 h-32 w-full rounded-lg object-cover border border-[#D1DDD9]"
                    />
                  )}
                </div>
              )}
              <div className="space-y-2">
                {dumps.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      setSelectedDump(d);
                      mapRef.current?.flyTo({ center: [d.lng, d.lat], zoom: 14 });
                    }}
                    className="w-full rounded-lg border border-[#D1DDD9] p-3 text-left hover:border-[#1D5C53]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#1B2A28]">{d.title}</span>
                      <span className="rounded-full bg-[#E6F2EF] px-2 py-0.5 text-[10px] font-bold text-[#1D5C53]">
                        {d.status}
                      </span>
                    </div>
                    <div className="mt-0.5 text-[#4B5E5B]">{d.riverOrArea}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4.4: TRACKING TRUK TPS-TPA & TIME-SLOT TICKETING */}
          {!dataLoading && activeTab === "truk" && (
            <div className="space-y-4 text-xs">
              {/* Status Kendala TPA Real-Time */}
              <div className="rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1B2A28]">Kondisi TPA Sarimukti</span>
                  <span className="rounded-full bg-[#E6F2EF] px-2 py-0.5 font-bold text-[#1D5C53]">
                    Maks {maxPerSlot} truk / 30 mnt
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
                            ? "min-h-[38px] rounded-lg bg-[#D97706] px-3 py-1.5 text-left font-bold text-[#FFFFFF]"
                            : "min-h-[38px] rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 py-1.5 text-left font-medium text-[#1B2A28] hover:bg-[#E6F2EF]"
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

              {/* Digital Time-Slot Booking */}
              {canBookTruck ? (
                <form onSubmit={handleBookTruck} className="space-y-2.5 rounded-xl border border-[#D1DDD9] p-3">
                  <div className="flex items-center gap-1.5 font-bold text-[#1B2A28]">
                    <CalendarClock className="h-4 w-4 text-[#1D5C53]" />
                    <span>Booking Slot Pengangkutan Truk</span>
                  </div>
                  <select
                    aria-label="TPS Asal"
                    disabled={lockBookingTps}
                    value={bookTpsId}
                    onChange={(e) => setBookTpsId(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-[#D1DDD9] px-2.5 disabled:bg-[#F9FBF9]"
                  >
                    {(lockBookingTps ? tpsList.filter((t) => t.id === assignedTpsId) : tpsList).map((t) => (
                      <option key={t.id} value={t.id}>{t.code} — {t.name}</option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      aria-label="Tanggal Slot"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#D1DDD9] px-2"
                    />
                    <select
                      aria-label="Pilih Slot Waktu"
                      value={slotWindow}
                      onChange={(e) => setSlotWindow(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#D1DDD9] px-2"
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
                      placeholder="No. Polisi (D 8412 AB)"
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#D1DDD9] px-2.5"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Nama Sopir"
                      value={driverName}
                      onChange={(e) => setDriverName(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#D1DDD9] px-2.5"
                    />
                  </div>
                  <input
                    type="number"
                    min="500"
                    max="25000"
                    required
                    placeholder="Estimasi muatan (kg)"
                    value={estimatedKg}
                    onChange={(e) => setEstimatedKg(e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-[#D1DDD9] px-2.5 tabular-nums"
                  />
                  <button
                    type="submit"
                    className="min-h-[42px] w-full rounded-lg bg-[#D97706] px-3 py-2 font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
                  >
                    Pesan Tiket Slot TPA
                  </button>
                </form>
              ) : (
                <p className="rounded-lg bg-[#F9FBF9] p-2.5 text-[#4B5E5B]">
                  Masuk sebagai <strong>Admin TPS</strong> atau <strong>Super Admin</strong> untuk memesan slot truk.
                </p>
              )}

              {/* Daftar Truk Terjadwal */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1B2A28]">Antrean &amp; Pelacakan Truk ({tickets.length})</span>
                  {isFallbackDate && (
                    <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-semibold text-[#B45309]">
                      Riwayat Terbaru
                    </span>
                  )}
                </div>
                {tickets.map((tk) => (
                  <div key={tk.id} className="rounded-lg border border-[#D1DDD9] p-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold tabular-nums text-[#1B2A28]">{tk.plateNumber} · {tk.slotWindow}</span>
                      <span className="rounded bg-[#E6F2EF] px-2 py-0.5 text-[10px] font-bold text-[#1D5C53]">
                        {tk.status}
                      </span>
                    </div>
                    <div className="text-[#4B5E5B]">
                      {tk.tps.name} · {tk.driverName} · {formatKg(tk.estimatedKg)}
                    </div>
                    {canAdvanceTicket(tk) && tk.status !== TicketStatus.COMPLETED && tk.status !== TicketStatus.CANCELLED && (
                      <div className="flex gap-1.5">
                        {tk.status === TicketStatus.BOOKED && (
                          <button
                            type="button"
                            onClick={() => advanceTruckStatus(tk.id, TicketStatus.ON_THE_WAY)}
                            className="rounded bg-[#1D5C53] px-2 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                          >
                            Berangkat
                          </button>
                        )}
                        {tk.status === TicketStatus.ON_THE_WAY && (
                          <button
                            type="button"
                            onClick={() => advanceTruckStatus(tk.id, TicketStatus.AT_TPA)}
                            className="rounded bg-[#D97706] px-2 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                          >
                            Tiba di TPA
                          </button>
                        )}
                        {tk.status === TicketStatus.AT_TPA && (
                          <button
                            type="button"
                            onClick={() => advanceTruckStatus(tk.id, TicketStatus.COMPLETED)}
                            className="rounded bg-[#1D5C53] px-2 py-1 text-[11px] font-semibold text-[#FFFFFF]"
                          >
                            Selesai Bongkar
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
