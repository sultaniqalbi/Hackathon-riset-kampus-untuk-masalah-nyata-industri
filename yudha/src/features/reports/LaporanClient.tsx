"use client";

import { useMemo, useState } from "react";
import { ReportStatus } from "@prisma/client";
import {
  Download,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Phone,
  RefreshCw,
} from "lucide-react";
import { formatKg, getCapacityInfo } from "@/lib/geo/bandung-math";
import { escapeCsvCell } from "@/lib/csv";
import { getJakartaDateIso } from "@/lib/constants";
import { DataSourceBadge } from "@/components/ui/DataSourceBadge";
import { SharedPill } from "@/components/motion/Primitives";

interface RankedTps {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  kabupatenKode: string;
  currentVolumeKg: number;
  maxCapacityKg: number;
  recycledTotalKg: number;
  trustScore: number;
  score: number;
}

interface DumpReportItem {
  id: string;
  title: string;
  description: string;
  locationName: string;
  riverOrArea: string;
  photoUrl: string | null;
  status: ReportStatus;
  dataSource: "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
  createdAt: string;
  reporterName: string;
  reporterPhone?: string | null;
}

const STATUS_BADGE: Record<ReportStatus, string> = {
  BARU: "bg-[#FEE2E2] text-[#991B1B]",
  DIPROSES: "bg-[#FEF3C7] text-[#92400E]",
  SELESAI: "bg-[#E6F1EE] text-[#165249]",
};

export function LaporanClient({
  rankedTps,
  initialReports,
}: {
  rankedTps: RankedTps[];
  initialReports: DumpReportItem[];
}) {
  const [tab, setTab] = useState<"ranking" | "incoming">("ranking");
  const [reports, setReports] = useState(initialReports);
  const [statusFilter, setStatusFilter] = useState<"ALL" | ReportStatus>("ALL");
  const [selectedReportId, setSelectedReportId] = useState<string>(initialReports[0]?.id ?? "");
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [lastUpdatedId, setLastUpdatedId] = useState<string | null>(null);
  const [failedAction, setFailedAction] = useState<{ id: string; status: ReportStatus } | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const visibleReports = useMemo(() => {
    if (statusFilter === "ALL") return reports;
    return reports.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const activeReport =
    visibleReports.find((r) => r.id === selectedReportId) ?? visibleReports[0] ?? null;

  function exportCsv() {
    const header =
      "Peringkat,Kode,Nama TPS,Kecamatan,Wilayah,Volume (kg),Kapasitas (kg),Daur Ulang (kg),Skor Kepercayaan,Skor Kinerja";
    const rows = rankedTps.map((t, idx) =>
      [
        idx + 1,
        escapeCsvCell(t.code),
        escapeCsvCell(t.name),
        escapeCsvCell(t.kecamatan),
        escapeCsvCell(t.kabupatenKode === "32.73" ? "Kota Bandung" : "Kab. Bandung"),
        Math.round(t.currentVolumeKg),
        Math.round(t.maxCapacityKg),
        Math.round(t.recycledTotalKg),
        t.trustScore,
        t.score,
      ].join(",")
    );
    const blob = new Blob([[header, ...rows].join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `laporan-kinerja-tps-bandung-${getJakartaDateIso()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Laporan Ringkasan & Peringkat Kinerja TPS Bandung Raya", 14, 18);
    doc.setFontSize(9);
    doc.text(
      `Dicetak: ${new Date().toLocaleString("id-ID")} | Sumber lokasi: Open Data Bandung & SIPSN KLHK`,
      14,
      24
    );

    autoTable(doc, {
      startY: 30,
      head: [["#", "Kode", "Nama TPS", "Volume", "Daur Ulang", "Kepercayaan", "Skor"]],
      body: rankedTps.map((t, idx) => [
        String(idx + 1),
        t.code,
        t.name,
        `${Math.round(t.currentVolumeKg)} / ${Math.round(t.maxCapacityKg)} kg`,
        `${Math.round(t.recycledTotalKg)} kg`,
        `${t.trustScore}`,
        `${t.score}`,
      ]),
      headStyles: { fillColor: [22, 82, 73] },
    });

    doc.save(`laporan-kinerja-tps-bandung-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  async function updateReportStatus(id: string, status: ReportStatus) {
    setNotice(null);
    setFailedAction(null);
    setUpdatingId(id);
    try {
      const res = await fetch("/api/illegal-dumps", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFailedAction({ id, status });
        setNotice({ type: "err", text: data.error || "Gagal memperbarui status laporan." });
        return;
      }
      setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
      setLastUpdatedId(id);
      setNotice({ type: "ok", text: `Status laporan terkonfirmasi berubah menjadi ${status}.` });
    } catch {
      setFailedAction({ id, status });
      setNotice({ type: "err", text: "Tidak dapat terhubung ke server. Status belum berubah." });
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Tab & Ekspor */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD7D3] pb-4">
        <div role="tablist" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "ranking"}
            onClick={() => setTab("ranking")}
            className={
              tab === "ranking"
                ? "relative min-h-[44px] rounded-md px-4 py-2 text-sm font-semibold text-white"
                : "relative min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-4 py-2 text-sm font-semibold text-[#165249] transition-colors duration-150 hover:bg-[#E6F1EE]"
            }
          >
            {tab === "ranking" && <SharedPill layoutId="laporan-tab-pill" className="bg-[#165249]" />}
            <span className="relative z-10">Peringkat Kinerja TPS ({rankedTps.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "incoming"}
            onClick={() => setTab("incoming")}
            className={
              tab === "incoming"
                ? "relative min-h-[44px] rounded-md px-4 py-2 text-sm font-semibold text-white"
                : "relative min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-4 py-2 text-sm font-semibold text-[#165249] transition-colors duration-150 hover:bg-[#E6F1EE]"
            }
          >
            {tab === "incoming" && (
              <SharedPill layoutId="laporan-tab-pill" className="bg-[#165249]" />
            )}
            <span className="relative z-10">
              Laporan Masuk ({reports.filter((r) => r.status !== ReportStatus.SELESAI).length} aktif)
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
          >
            <FileSpreadsheet className="h-4 w-4 text-[#165249]" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={exportPdf}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#92400E]"
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Ekspor PDF</span>
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {notice && (
        <div
          role={notice.type === "err" ? "alert" : "status"}
          className={
            notice.type === "ok"
              ? "flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#165249] bg-[#E6F1EE] p-3.5 text-sm font-medium text-[#165249]"
              : "flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#B91C1C]"
          }
        >
          <span className="flex items-center gap-2">
            {notice.type === "ok" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{notice.text}</span>
          </span>
          {failedAction && (
            <button
              type="button"
              onClick={() => updateReportStatus(failedAction.id, failedAction.status)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#B91C1C] bg-white px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Coba lagi</span>
            </button>
          )}
        </div>
      )}

      {tab === "ranking" ? (
        <div tabIndex={0} role="region" aria-label="Peringkat kinerja TPS" className="table-wrapper">
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">Peringkat</th>
                <th scope="col">Nama TPS</th>
                <th scope="col">Status Kapasitas</th>
                <th scope="col">Total Daur Ulang</th>
                <th scope="col">Skor Kepercayaan</th>
                <th scope="col">Skor Kinerja</th>
              </tr>
            </thead>
            <tbody>
              {rankedTps.map((t, idx) => {
                const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
                return (
                  <tr key={t.id} className="hover:bg-[#F6F8F6]">
                    <th scope="row" className="font-mono font-bold tabular-nums text-[#165249]">
                      #{idx + 1}
                    </th>
                    <td data-label="Nama TPS" className="font-semibold text-[#142220]">
                      {t.name}
                      <div className="font-mono text-xs font-normal text-[#485B57]">
                        {t.code} — Kec. {t.kecamatan}
                      </div>
                    </td>
                    <td data-label="Kapasitas">
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${cap.badgeClass}`}
                      >
                        {cap.label} {cap.percent}%
                      </span>
                    </td>
                    <td
                      data-label="Total Daur Ulang"
                      className="font-mono font-semibold tabular-nums text-[#165249]"
                    >
                      {formatKg(t.recycledTotalKg)}
                    </td>
                    <td data-label="Kepercayaan" className="font-mono tabular-nums">
                      {t.trustScore}/100
                    </td>
                    <td
                      data-label="Skor Kinerja"
                      className="font-mono text-base font-bold tabular-nums text-[#142220]"
                    >
                      {t.score}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        /* Master-Detail Antrean Laporan Warga (Menggantikan Grid Kartu Berulang) */
        <div className="space-y-4">
          <div role="group" aria-label="Filter status laporan" className="flex flex-wrap gap-1.5">
            {(
              [
                { key: "ALL", label: `Semua (${reports.length})` },
                {
                  key: ReportStatus.BARU,
                  label: `Baru (${reports.filter((r) => r.status === ReportStatus.BARU).length})`,
                },
                {
                  key: ReportStatus.DIPROSES,
                  label: `Diproses (${reports.filter((r) => r.status === ReportStatus.DIPROSES).length})`,
                },
                {
                  key: ReportStatus.SELESAI,
                  label: `Selesai (${reports.filter((r) => r.status === ReportStatus.SELESAI).length})`,
                },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(opt.key)}
                  className={
                    active
                      ? "min-h-[40px] rounded-md bg-[#165249] px-3 py-1.5 text-xs font-semibold text-white"
                      : "min-h-[40px] rounded-md border border-[#CBD7D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#142220] hover:border-[#165249] hover:bg-[#E6F1EE]"
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {visibleReports.length === 0 ? (
            <div className="rounded-xl border border-[#CBD7D3] bg-white p-8 text-center text-sm text-[#485B57]">
              Tidak ada laporan pada filter status ini.
            </div>
          ) : (
            <div className="grid overflow-hidden rounded-xl border border-[#CBD7D3] bg-white lg:grid-cols-12 lg:divide-x lg:divide-[#CBD7D3]">
              {/* Antrean Laporan (6 kol) */}
              <div
                className={`min-w-0 lg:col-span-6 ${mobileDetailOpen ? "hidden lg:block" : "block"}`}
              >
                <div className="split-bar border-b border-[#CBD7D3] bg-[#EDF2EE] px-4 py-3 text-xs font-semibold text-[#142220]">
                  <span>Daftar Laporan Masuk</span>
                  <span className="font-mono text-[#485B57] tabular-nums">
                    {visibleReports.length} entri
                  </span>
                </div>
                <ul className="divide-y divide-[#CBD7D3]">
                  {visibleReports.map((r) => {
                    const isSelected = activeReport?.id === r.id;
                    const justUpdated = lastUpdatedId === r.id;
                    return (
                      <li key={r.id} className={justUpdated ? "row-updated" : undefined}>
                        <button
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => {
                            setSelectedReportId(r.id);
                            setMobileDetailOpen(true);
                          }}
                          className={`flex w-full flex-col gap-1.5 border-l-4 px-4 py-3.5 text-left transition-colors duration-150 ${isSelected
                              ? "border-l-[#165249] bg-[#E6F1EE]/65"
                              : "border-l-transparent hover:bg-[#F6F8F6]"
                            }`}
                        >
                          <div className="split-bar">
                            <span className="truncate text-sm font-semibold text-[#142220]">
                              {r.title}
                            </span>
                            <span
                              className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[r.status]}`}
                            >
                              {r.status}
                            </span>
                          </div>
                          <div className="text-xs text-[#485B57]">
                            {r.riverOrArea} — {r.locationName}
                          </div>
                          <div className="text-[11px] text-[#485B57]">
                            Pelapor: {r.reporterName}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Panel Inspeksi & Tindak Lanjut (6 kol) */}
              <aside
                aria-live="polite"
                className={`min-w-0 lg:col-span-6 ${mobileDetailOpen ? "block" : "hidden lg:block"}`}
              >
                {activeReport && (
                  <div className="space-y-4 p-5">
                    <div className="split-bar border-b border-[#CBD7D3] pb-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setMobileDetailOpen(false)}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#CBD7D3] bg-white px-2.5 text-xs font-semibold text-[#142220] lg:hidden"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Daftar</span>
                        </button>
                        <DataSourceBadge source={activeReport.dataSource} />
                      </div>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[activeReport.status]}`}
                      >
                        {activeReport.status}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-bold text-[#142220]">{activeReport.title}</h2>
                      <p className="mt-1 text-xs text-[#485B57]">
                        {activeReport.riverOrArea} — {activeReport.locationName}
                      </p>
                    </div>

                    <p className="text-sm leading-relaxed text-[#142220]">
                      {activeReport.description}
                    </p>

                    {activeReport.photoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activeReport.photoUrl}
                        alt={`Foto laporan ${activeReport.title}`}
                        className="h-52 w-full rounded-md border border-[#CBD7D3] object-cover"
                      />
                    )}

                    <dl className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3] text-xs">
                      <div className="split-bar py-2">
                        <dt className="text-[#485B57]">Pelapor</dt>
                        <dd className="font-semibold text-[#142220]">{activeReport.reporterName}</dd>
                      </div>
                      {activeReport.reporterPhone && (
                        <div className="split-bar py-2">
                          <dt className="text-[#485B57]">Kontak WhatsApp</dt>
                          <dd>
                            <a
                              href={`https://wa.me/${activeReport.reporterPhone.replace(/\D/g, "").replace(/^0/, "62")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[#165249] underline underline-offset-2"
                            >
                              <Phone className="h-3 w-3" aria-hidden="true" />
                              <span>{activeReport.reporterPhone}</span>
                            </a>
                          </dd>
                        </div>
                      )}
                    </dl>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-[#485B57]">
                        Perbarui status tindak lanjut
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {([ReportStatus.BARU, ReportStatus.DIPROSES, ReportStatus.SELESAI] as const).map(
                          (st) => {
                            const isCurrent = activeReport.status === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                disabled={updatingId === activeReport.id || isCurrent}
                                onClick={() => updateReportStatus(activeReport.id, st)}
                                className={
                                  isCurrent
                                    ? "min-h-[44px] rounded-md bg-[#165249] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-90"
                                    : "min-h-[44px] rounded-md border border-[#CBD7D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#142220] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE] disabled:opacity-60"
                                }
                              >
                                {updatingId === activeReport.id
                                  ? "Menyimpan..."
                                  : isCurrent
                                    ? `Aktif: ${st}`
                                    : `Tandai ${st}`}
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
