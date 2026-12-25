"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  QrCode,
  RefreshCw,
  Search,
  Copy,
  Check,
  Download,
  Printer,
  Truck,
  Clock,
  FileText,
} from "lucide-react";
import { DEFAULT_PAGE_SIZE, PaginationBar } from "@/components/ui/PaginationBar";

interface QrLocation {
  id: string;
  type: "TPS" | "TPA";
  code: string;
  name: string;
  kecamatan: string;
  lat: number;
  lng: number;
  qrToken: string;
}

interface TruckStatusRow {
  plateNumber: string;
  lastDriverName: string;
  lastLocationCode: string;
  lastLocationName: string;
  lastLocationType: string;
  lastScannedAt: string;
  elapsedMinutes: number;
  status: "Sedang Perjalanan" | "Baru Tercatat di Lokasi";
  totalScans: number;
}

interface ScanLogRow {
  id: string;
  locationType: string;
  locationCode: string;
  locationName: string;
  driverName: string;
  plateNumber: string;
  distanceMeters: number;
  scannedAt: string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

let cachedTruckState: {
  locations: QrLocation[];
  truckStatuses: TruckStatusRow[];
  logs: ScanLogRow[];
} | null = null;

export function TruckHistoryClient() {
  const [locations, setLocations] = useState<QrLocation[]>(() => cachedTruckState?.locations ?? []);
  const [truckStatuses, setTruckStatuses] = useState<TruckStatusRow[]>(
    () => cachedTruckState?.truckStatuses ?? []
  );
  const [logs, setLogs] = useState<ScanLogRow[]>(() => cachedTruckState?.logs ?? []);
  const [loading, setLoading] = useState(() => !cachedTruckState);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedToken, setSelectedToken] = useState(() => cachedTruckState?.locations[0]?.qrToken ?? "");
  const [copied, setCopied] = useState(false);
  const [query, setQuery] = useState("");
  const [truckPage, setTruckPage] = useState(1);
  const [logPage, setLogPage] = useState(1);

  const loadData = useCallback(async () => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/truck-scans", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal memuat histori scan truk.");
        return;
      }
      const nextLocs: QrLocation[] = data.locations || [];
      const nextStatuses: TruckStatusRow[] = data.truckStatuses || [];
      const nextLogs: ScanLogRow[] = data.logs || [];
      cachedTruckState = {
        locations: nextLocs,
        truckStatuses: nextStatuses,
        logs: nextLogs,
      };
      setLocations(nextLocs);
      setTruckStatuses(nextStatuses);
      setLogs(nextLogs);
      setSelectedToken((prev) => prev || nextLocs[0]?.qrToken || "");
    } catch {
      setErrorMsg("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
    const timer = window.setInterval(() => {
      void loadData();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [loadData]);

  const activeLocation = useMemo(
    () => locations.find((l) => l.qrToken === selectedToken) ?? locations[0] ?? null,
    [locations, selectedToken]
  );

  const scanUrl = useMemo(() => {
    if (!activeLocation) return "";
    if (typeof window === "undefined") return `/lacak-truk/${activeLocation.qrToken}`;
    return `${window.location.origin}/lacak-truk/${activeLocation.qrToken}`;
  }, [activeLocation]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(
      (l) =>
        l.plateNumber.toLowerCase().includes(q) ||
        l.driverName.toLowerCase().includes(q) ||
        l.locationName.toLowerCase().includes(q) ||
        l.locationCode.toLowerCase().includes(q)
    );
  }, [logs, query]);

  const truckTotalPages = Math.max(1, Math.ceil(truckStatuses.length / DEFAULT_PAGE_SIZE));
  const safeTruckPage = Math.min(truckPage, truckTotalPages);
  const pagedTrucks = truckStatuses.slice(
    (safeTruckPage - 1) * DEFAULT_PAGE_SIZE,
    safeTruckPage * DEFAULT_PAGE_SIZE
  );

  const logTotalPages = Math.max(1, Math.ceil(filteredLogs.length / DEFAULT_PAGE_SIZE));
  const safeLogPage = Math.min(logPage, logTotalPages);
  const pagedLogs = filteredLogs.slice(
    (safeLogPage - 1) * DEFAULT_PAGE_SIZE,
    safeLogPage * DEFAULT_PAGE_SIZE
  );

  async function copyScanLink() {
    if (!scanUrl) return;
    try {
      await navigator.clipboard.writeText(scanUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  function printQrPoster() {
    if (!activeLocation) return;
    const qrSrc = `/api/truck-scans/qr?token=${encodeURIComponent(activeLocation.qrToken)}`;
    const win = window.open("", "_blank", "width=520,height=680");
    if (!win) return;

    const doc = win.document;
    doc.title = `QR ${activeLocation.name}`;
    const style = doc.createElement("style");
    style.textContent =
      "body{font-family:system-ui,sans-serif;text-align:center;padding:32px;color:#1B2A28}img{width:280px;height:280px;border:1px solid #D1DDD9;border-radius:12px;padding:12px}h1{font-size:22px;margin:12px 0 4px}p{font-size:13px;color:#4B5E5B;margin:4px 0}.code{font-family:monospace;font-weight:700;color:#1D5C53;font-size:14px}.url{margin-top:16px;font-family:monospace;font-size:11px;word-break:break-all}";
    doc.head.replaceChildren(style);

    const codeEl = doc.createElement("div");
    codeEl.className = "code";
    codeEl.textContent = `GEOSIRKUL · QR STATIS ${activeLocation.type} (${activeLocation.code})`;

    const titleEl = doc.createElement("h1");
    titleEl.textContent = activeLocation.name;

    const descEl = doc.createElement("p");
    descEl.textContent = "Pindai dengan kamera HP saat berada di lokasi (radius maksimal 500 meter)";

    const imgEl = doc.createElement("img");
    imgEl.src = qrSrc;
    imgEl.alt = `QR ${activeLocation.name}`;
    imgEl.addEventListener("load", () => {
      win.print();
    });

    const urlEl = doc.createElement("p");
    urlEl.className = "url";
    urlEl.textContent = scanUrl;

    doc.body.replaceChildren(codeEl, titleEl, descEl, imgEl, urlEl);
  }

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text("GeoSirkul Bandung Raya — Log Histori Scan Truk", 14, 15);
    doc.setFontSize(9);
    doc.text(
      `Dicetak: ${new Date().toLocaleString("id-ID")} · Total Catatan: ${filteredLogs.length}`,
      14,
      21
    );
    autoTable(doc, {
      startY: 26,
      head: [["Tanggal", "Jam", "Nama Sopir", "Nomor Plat", "Jenis", "Kode", "Lokasi", "Jarak GPS (m)"]],
      body: filteredLogs.map((l) => [
        formatDate(l.scannedAt),
        formatTime(l.scannedAt),
        l.driverName,
        l.plateNumber,
        l.locationType,
        l.locationCode,
        l.locationName,
        `${l.distanceMeters} m`,
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [29, 92, 83] },
    });
    doc.save(`histori-scan-truk-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  if (loading) {
    return (
      <div className="rounded-xl border border-[#D1DDD9] bg-white p-6 text-sm text-[#4B5E5B]">
        Memuat data QR lokasi dan histori scan truk...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-semibold text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {/* Bagian 1: QR Statis Lokasi + Status Armada Terkini */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Panel QR Statis Permanen */}
        <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-5 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#D1DDD9] pb-3">
            <QrCode className="h-5 w-5 text-[#1D5C53]" aria-hidden="true" />
            <h2 className="text-base font-bold text-[#1B2A28]">QR Statis Permanen Lokasi</h2>
          </div>

          {locations.length > 1 && (
            <div>
              <label htmlFor="qr-location-select" className="mb-1 block text-xs font-semibold text-[#4B5E5B]">
                Pilih Lokasi TPS / TPA
              </label>
              <select
                id="qr-location-select"
                value={activeLocation?.qrToken || ""}
                onChange={(e) => setSelectedToken(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white px-3 text-sm text-[#1B2A28]"
              >
                {locations.map((loc) => (
                  <option key={loc.qrToken} value={loc.qrToken}>
                    [{loc.type}] {loc.code} — {loc.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeLocation ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] p-4 text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/api/truck-scans/qr?token=${encodeURIComponent(activeLocation.qrToken)}`}
                  alt={`QR statis absensi truk ${activeLocation.name}`}
                  className="h-44 w-44 max-w-full rounded-lg border border-[#D1DDD9] bg-white p-2 sm:h-52 sm:w-52"
                />
                <p className="mt-3 text-sm font-bold text-[#1B2A28]">{activeLocation.name}</p>
                <p className="font-mono text-xs text-[#4B5E5B]">
                  {activeLocation.type} · {activeLocation.code} · Radius GPS ≤500m
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyScanLink}
                  className="btn-tactile inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
                >
                  {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  <span>{copied ? "Tautan Disalin" : "Salin URL QR"}</span>
                </button>
                <a
                  href={`/api/truck-scans/qr?token=${encodeURIComponent(activeLocation.qrToken)}`}
                  download={`qr-${activeLocation.code.toLowerCase()}.svg`}
                  className="btn-tactile inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D1DDD9] bg-white px-3 text-xs font-bold text-[#1B2A28] hover:border-[#1D5C53]"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>SVG</span>
                </a>
                <button
                  type="button"
                  onClick={printQrPoster}
                  className="btn-tactile inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-4 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
                >
                  <Printer className="h-4 w-4" aria-hidden="true" />
                  <span>Cetak Poster</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[#4B5E5B]">Data lokasi QR belum tersedia untuk akun ini.</p>
          )}
        </section>

        {/* Status Armada Terkini (Otomatis "Sedang Perjalanan" 30 Menit Pasca-Scan) */}
        <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D1DDD9] pb-3">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#1D5C53]" aria-hidden="true" />
              <h2 className="text-base font-bold text-[#1B2A28]">
                Status Armada Terbaru ({truckStatuses.length} truk)
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D1DDD9] bg-white px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Segarkan</span>
            </button>
          </div>

          {truckStatuses.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#D1DDD9] bg-[#F9FBF9] p-6 text-center text-sm text-[#4B5E5B]">
              Belum ada truk yang memindai QR lokasi. Tempelkan poster QR di gerbang TPS/TPA agar
              sopir dapat langsung mencatat kehadiran saat tiba atau berangkat.
            </div>
          ) : (
            <div className="divide-y divide-[#D1DDD9] rounded-lg border border-[#D1DDD9]">
              {pagedTrucks.map((t) => {
                const inTransit = t.status === "Sedang Perjalanan";
                return (
                  <div
                    key={t.plateNumber}
                    className="flex flex-wrap items-center justify-between gap-3 p-3.5"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-sm font-extrabold text-[#1B2A28]">
                          {t.plateNumber}
                        </span>
                        <span className="text-xs text-[#4B5E5B]">· Sopir: {t.lastDriverName}</span>
                      </div>
                      <p className="text-xs text-[#4B5E5B]">
                        Scan terakhir: <strong className="text-[#1B2A28]">{t.lastLocationName}</strong>{" "}
                        ({formatDate(t.lastScannedAt)}, {formatTime(t.lastScannedAt)}) ·{" "}
                        <span className="font-mono tabular-nums">{t.totalScans}x scan</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          inTransit
                            ? "inline-flex items-center gap-1.5 rounded-md border border-[#B45309]/30 bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#B45309]"
                            : "inline-flex items-center gap-1.5 rounded-md border border-[#1D5C53]/25 bg-[#E6F2EF] px-2.5 py-1 text-xs font-bold text-[#1D5C53]"
                        }
                      >
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t.status}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <PaginationBar
            page={safeTruckPage}
            totalItems={truckStatuses.length}
            pageSize={DEFAULT_PAGE_SIZE}
            onPageChange={setTruckPage}
            itemLabel="truk"
          />
        </section>
      </div>

      {/* Bagian 2: Log Histori Scan Akumulatif Lengkap (Tidak Ketimpa) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#1B2A28]">
              Log Histori Scan Lengkap ({filteredLogs.length} catatan)
            </h2>
            <p className="text-xs text-[#4B5E5B]">
              Seluruh hasil scan tersimpan akumulatif dan tidak menimpa catatan sebelumnya.
            </p>
          </div>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative w-full min-w-0 flex-1 sm:min-w-[220px]">
              <label htmlFor="scan-log-search" className="sr-only">
                Cari nama sopir, plat, atau lokasi
              </label>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]"
                aria-hidden="true"
              />
              <input
                id="scan-log-search"
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setLogPage(1);
                }}
                placeholder="Cari sopir, plat, lokasi..."
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white pl-9 pr-3 text-sm text-[#1B2A28]"
              />
            </div>
            <button
              type="button"
              onClick={exportPdf}
              disabled={filteredLogs.length === 0}
              className="btn-tactile inline-flex min-h-[48px] items-center gap-1.5 rounded-lg bg-[#D97706] px-4 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06] disabled:opacity-50"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor PDF</span>
            </button>
          </div>
        </div>

        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Log histori scan truk">
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">Tanggal</th>
                <th scope="col">Jam</th>
                <th scope="col">Nama Sopir</th>
                <th scope="col">Nomor Plat</th>
                <th scope="col">Lokasi</th>
                <th scope="col">Jarak GPS</th>
              </tr>
            </thead>
            <tbody>
              {pagedLogs.map((row) => (
                <tr key={row.id} className="hover:bg-[#F9FBF9]">
                  <th scope="row" className="font-mono text-xs font-semibold tabular-nums text-[#1B2A28]">
                    {formatDate(row.scannedAt)}
                  </th>
                  <td data-label="Jam" className="font-mono text-xs tabular-nums text-[#4B5E5B]">
                    {formatTime(row.scannedAt)}
                  </td>
                  <td data-label="Nama Sopir" className="font-bold text-[#1B2A28]">
                    {row.driverName}
                  </td>
                  <td data-label="Nomor Plat">
                    <span className="rounded-md border border-[#D1DDD9] bg-[#F9FBF9] px-2 py-0.5 font-mono text-xs font-bold text-[#1B2A28]">
                      {row.plateNumber}
                    </span>
                  </td>
                  <td data-label="Lokasi" className="text-xs text-[#1B2A28]">
                    <div className="min-w-0">
                      <span className="font-semibold">{row.locationName}</span>
                      <span className="ml-1.5 font-mono text-[11px] text-[#4B5E5B]">
                        ({row.locationType} · {row.locationCode})
                      </span>
                    </div>
                  </td>
                  <td data-label="Jarak GPS" className="font-mono text-xs tabular-nums text-[#1D5C53]">
                    {row.distanceMeters} m
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#4B5E5B]">
                    Data histori scan truk belum tersedia.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safeLogPage}
          totalItems={filteredLogs.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setLogPage}
          itemLabel="log scan"
        />
      </section>
    </div>
  );
}
