"use client";

import { useEffect, useRef, useState } from "react";
import { ReportStatus, Role } from "@prisma/client";
import { Download, FileText, CheckCircle2, AlertCircle, Trash2, X, Camera, Clock } from "lucide-react";
import { formatKg, getCapacityInfo } from "@/lib/geo/bandung-math";
import { getJakartaDateIso } from "@/lib/constants";
import { SharedPill } from "@/components/motion/Primitives";
import { DEFAULT_PAGE_SIZE, PaginationBar } from "@/components/ui/PaginationBar";
import { PhotoLightboxModal, type PhotoLightboxData } from "@/components/ui/PhotoLightboxModal";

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
  processProofUrl?: string | null;
  processNote?: string | null;
  processedAt?: string | null;
  resolvedProofUrl?: string | null;
  resolvedNote?: string | null;
  resolvedAt?: string | null;
  handledByName?: string | null;
  assignedTpsName?: string | null;
  assignedTpsDistanceKm?: number | null;
  assignedTpsRadiusKm?: number | null;
  dataSource: "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
  createdAt: string;
  reporterName: string;
  reporterPhone?: string | null;
}

export function LaporanClient({
  role,
  rankedTps,
  initialReports,
}: {
  role: Role;
  rankedTps: RankedTps[];
  initialReports: DumpReportItem[];
}) {
  const canViewRanking = role === Role.PEMANTAU || role === Role.SUPER_ADMIN;
  const [tab, setTab] = useState<"ranking" | "incoming">(
    canViewRanking ? "ranking" : "incoming"
  );
  const [reports, setReports] = useState(initialReports);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingAll, setDeletingAll] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DumpReportItem | null>(null);
  const [deletingOne, setDeletingOne] = useState(false);
  const deleteDialogRef = useRef<HTMLDialogElement | null>(null);
  const [proofTarget, setProofTarget] = useState<{
    report: DumpReportItem;
    nextStatus: "DIPROSES" | "SELESAI";
  } | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofNote, setProofNote] = useState("");
  const [proofError, setProofError] = useState<string | null>(null);
  const proofDialogRef = useRef<HTMLDialogElement | null>(null);
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<PhotoLightboxData | null>(null);
  const [tpsPage, setTpsPage] = useState(1);
  const [reportPage, setReportPage] = useState(1);
  const isSuperAdmin = role === Role.SUPER_ADMIN;

  useEffect(() => {
    const dialog = deleteDialogRef.current;
    if (!dialog) return;
    if (deleteTarget && !dialog.open) {
      dialog.showModal();
    } else if (!deleteTarget && dialog.open) {
      dialog.close();
    }
  }, [deleteTarget]);

  useEffect(() => {
    const dialog = proofDialogRef.current;
    if (!dialog) return;
    if (proofTarget && !dialog.open) {
      dialog.showModal();
    } else if (!proofTarget && dialog.open) {
      dialog.close();
    }
  }, [proofTarget]);

  function openProofModal(report: DumpReportItem, nextStatus: "DIPROSES" | "SELESAI") {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofPreview(null);
    setProofFile(null);
    setProofNote(
      nextStatus === "DIPROSES" ? report.processNote || "" : report.resolvedNote || ""
    );
    setProofError(null);
    setProofTarget({ report, nextStatus });
  }

  function closeProofModal() {
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofPreview(null);
    setProofFile(null);
    setProofNote("");
    setProofError(null);
    setProofTarget(null);
  }

  function handleProofFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setProofError("Unggah file gambar yang valid (JPG, PNG, atau WebP).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setProofError("Ukuran foto bukti maksimal 8 MB.");
      return;
    }
    if (proofPreview) URL.revokeObjectURL(proofPreview);
    setProofError(null);
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  }

  async function confirmDeleteOne() {
    if (!deleteTarget) return;
    setNotice(null);
    setDeletingOne(true);
    try {
      const res = await fetch(
        `/api/illegal-dumps?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal menghapus laporan." });
        return;
      }
      setReports((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      setNotice({ type: "ok", text: `Laporan "${deleteTarget.title}" berhasil dihapus.` });
      setDeleteTarget(null);
    } catch {
      setNotice({ type: "err", text: "Tidak dapat terhubung ke server." });
    } finally {
      setDeletingOne(false);
    }
  }

  const tpsTotalPages = Math.max(1, Math.ceil(rankedTps.length / DEFAULT_PAGE_SIZE));
  const safeTpsPage = Math.min(tpsPage, tpsTotalPages);
  const tpsStartIdx = (safeTpsPage - 1) * DEFAULT_PAGE_SIZE;
  const pagedRankedTps = rankedTps.slice(tpsStartIdx, tpsStartIdx + DEFAULT_PAGE_SIZE);

  const reportTotalPages = Math.max(1, Math.ceil(reports.length / DEFAULT_PAGE_SIZE));
  const safeReportPage = Math.min(reportPage, reportTotalPages);
  const pagedReports = reports.slice(
    (safeReportPage - 1) * DEFAULT_PAGE_SIZE,
    safeReportPage * DEFAULT_PAGE_SIZE
  );

  async function exportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Laporan Ringkasan & Peringkat Kinerja TPS Bandung Raya", 14, 18);
    doc.setFontSize(9);
    doc.text(`Dicetak: ${new Date().toLocaleString("id-ID")} | Sumber lokasi: Open Data Bandung & SIPSN KLHK`, 14, 24);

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
      headStyles: { fillColor: [29, 92, 83] },
    });

    doc.save(`laporan-kinerja-tps-bandung-${new Date().toISOString().slice(0, 10)}.pdf`);
  }

  async function updateReportStatus(id: string, status: ReportStatus) {
    setNotice(null);
    setUpdatingId(id);
    try {
      const res = await fetch("/api/illegal-dumps", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal memperbarui status laporan." });
        return;
      }
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      setNotice({ type: "ok", text: `Status laporan berhasil diperbarui menjadi ${status}.` });
    } catch {
      setNotice({ type: "err", text: "Tidak dapat terhubung ke server." });
    } finally {
      setUpdatingId(null);
    }
  }

  async function submitProofStatus(e: React.FormEvent) {
    e.preventDefault();
    if (!proofTarget) return;
    const { report, nextStatus } = proofTarget;
    const alreadyHasProof =
      nextStatus === "DIPROSES"
        ? Boolean(report.processProofUrl)
        : Boolean(report.resolvedProofUrl);
    if (!alreadyHasProof && !proofFile) {
      setProofError(`Foto bukti wajib diunggah untuk menandai laporan ${nextStatus}.`);
      return;
    }

    setProofError(null);
    setNotice(null);
    setUpdatingId(report.id);
    try {
      const fd = new FormData();
      fd.append("id", report.id);
      fd.append("status", nextStatus);
      if (proofNote.trim()) fd.append("note", proofNote.trim());
      if (proofFile) fd.append("proofPhoto", proofFile);

      const res = await fetch("/api/illegal-dumps", {
        method: "PATCH",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setProofError(data.error || "Gagal menyimpan bukti tindak lanjut.");
        return;
      }
      const updated = data.report;
      setReports((prev) =>
        prev.map((r) =>
          r.id === report.id
            ? {
                ...r,
                status: updated.status,
                processProofUrl: updated.processProofUrl ?? r.processProofUrl,
                processNote: updated.processNote ?? r.processNote,
                processedAt: updated.processedAt ?? r.processedAt,
                resolvedProofUrl: updated.resolvedProofUrl ?? r.resolvedProofUrl,
                resolvedNote: updated.resolvedNote ?? r.resolvedNote,
                resolvedAt: updated.resolvedAt ?? r.resolvedAt,
                handledByName: updated.handledBy?.name ?? r.handledByName,
              }
            : r
        )
      );
      setNotice({
        type: "ok",
        text: `Laporan "${report.title}" ditandai ${nextStatus} beserta bukti tindak lanjut.`,
      });
      closeProofModal();
    } catch {
      setProofError("Tidak dapat terhubung ke server.");
    } finally {
      setUpdatingId(null);
    }
  }

  async function deleteAllReports() {
    if (!window.confirm(`Hapus semua ${reports.length} laporan warga secara permanen?`)) {
      return;
    }
    setNotice(null);
    setDeletingAll(true);
    try {
      const res = await fetch("/api/illegal-dumps?confirmAll=true", { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNotice({ type: "err", text: data.error || "Gagal menghapus semua laporan." });
        return;
      }
      setReports([]);
      setNotice({
        type: "ok",
        text: `Berhasil menghapus ${data.deletedCount ?? 0} laporan dari sistem.`,
      });
    } catch {
      setNotice({ type: "err", text: "Tidak dapat terhubung ke server." });
    } finally {
      setDeletingAll(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" className="flex w-full flex-wrap gap-2 sm:w-auto">
          {canViewRanking && (
            <button
              type="button"
              role="tab"
              aria-selected={tab === "ranking"}
              onClick={() => setTab("ranking")}
              className={
                tab === "ranking"
                  ? "relative min-h-[44px] rounded-lg px-3 py-2 text-xs font-bold text-[#FFFFFF] sm:px-4 sm:text-sm"
                  : "relative min-h-[44px] rounded-lg bg-[#E6F2EF] px-3 py-2 text-xs font-semibold text-[#1D5C53] transition-colors hover:bg-[#D1DDD9] sm:px-4 sm:text-sm"
              }
            >
              {tab === "ranking" && <SharedPill layoutId="laporan-tab-pill" className="bg-[#1D5C53]" />}
              <span className="relative z-10">Peringkat Kinerja TPS ({rankedTps.length})</span>
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={tab === "incoming"}
            onClick={() => setTab("incoming")}
            className={
              tab === "incoming"
                ? "relative min-h-[44px] rounded-lg px-3 py-2 text-xs font-bold text-[#FFFFFF] sm:px-4 sm:text-sm"
                : "relative min-h-[44px] rounded-lg bg-[#E6F2EF] px-3 py-2 text-xs font-semibold text-[#1D5C53] transition-colors hover:bg-[#D1DDD9] sm:px-4 sm:text-sm"
            }
          >
            {tab === "incoming" && <SharedPill layoutId="laporan-tab-pill" className="bg-[#1D5C53]" />}
            <span className="relative z-10">
              Terima Laporan Masuk ({reports.filter((r) => r.status !== ReportStatus.SELESAI).length} aktif)
            </span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {isSuperAdmin && tab === "incoming" && reports.length > 0 && (
            <button
              type="button"
              disabled={deletingAll}
              onClick={deleteAllReports}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#B91C1C] bg-[#FEF2F2] px-4 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white disabled:opacity-60"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>{deletingAll ? "Menghapus..." : "Hapus Semua Laporan"}</span>
            </button>
          )}
          {canViewRanking && (
            <button
              type="button"
              onClick={exportPdf}
              className="btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor PDF</span>
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {notice && (
        <div
          role={notice.type === "err" ? "alert" : "status"}
          className={
            notice.type === "ok"
              ? "flex items-center gap-2 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-3.5 text-sm font-medium text-[#1D5C53]"
              : "flex items-center gap-2 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#B91C1C]"
          }
        >
          {notice.type === "ok" ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {canViewRanking && tab === "ranking" ? (
        <div className="space-y-4">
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
              {pagedRankedTps.map((t, idx) => {
                const cap = getCapacityInfo(t.currentVolumeKg, t.maxCapacityKg);
                return (
                  <tr key={t.id}>
                    <th scope="row" className="font-extrabold tabular-nums text-[#1D5C53]">#{tpsStartIdx + idx + 1}</th>
                    <td data-label="Nama TPS" className="font-bold text-[#1B2A28]">
                      <div className="min-w-0">
                        <div>{t.name}</div>
                        <div className="text-xs font-normal text-[#4B5E5B]">{t.code} · Kec. {t.kecamatan}</div>
                      </div>
                    </td>
                    <td data-label="Kapasitas">
                      <span className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${cap.badgeClass}`}>
                        {cap.label} ({cap.percent}%)
                      </span>
                    </td>
                    <td data-label="Total Daur Ulang" className="tabular-nums font-semibold text-[#1D5C53]">
                      {formatKg(t.recycledTotalKg)}
                    </td>
                    <td data-label="Kepercayaan" className="tabular-nums">{t.trustScore} / 100</td>
                    <td data-label="Skor Kinerja" className="text-base font-extrabold tabular-nums text-[#1B2A28]">
                      {t.score}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safeTpsPage}
          totalItems={rankedTps.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setTpsPage}
          itemLabel="TPS"
        />
        </div>
      ) : (
        <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          {reports.length === 0 && (
            <div className="md:col-span-2 rounded-xl border border-[#D1DDD9] bg-white p-8 text-center text-sm text-[#4B5E5B]">
              Belum ada laporan warga masuk saat ini.
            </div>
          )}
          {pagedReports.map((r) => (
            <article key={r.id} className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-bold text-[#1D5C53]">
                    {r.status}
                  </span>
                  {r.assignedTpsName && (
                    <span className="rounded-md bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-bold text-[#B45309] tabular-nums">
                      Wajib Ambil: {r.assignedTpsName}
                      {r.assignedTpsDistanceKm !== null && r.assignedTpsDistanceKm !== undefined
                        ? ` · ${r.assignedTpsDistanceKm} km`
                        : ""}
                      {r.assignedTpsRadiusKm ? ` (Radius ${r.assignedTpsRadiusKm} km)` : " (Terdekat)"}
                    </span>
                  )}
                </div>
                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    aria-label={`Hapus laporan ${r.title}`}
                    title="Hapus laporan"
                    className="btn-tactile inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] hover:border-[#B91C1C] hover:bg-[#B91C1C] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1B2A28]">{r.title}</h2>
                <p className="text-xs text-[#4B5E5B]">{r.riverOrArea} · {r.locationName} · Pelapor: {r.reporterName}</p>
                {r.reporterPhone && (
                  <a
                    href={`https://wa.me/${r.reporterPhone.replace(/\D/g, "").replace(/^0/, "62")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-block text-xs font-semibold text-[#1D5C53] underline"
                  >
                    WhatsApp Pelapor: {r.reporterPhone}
                  </a>
                )}
              </div>
              <p className="text-sm text-[#1B2A28]">{r.description}</p>
              {r.photoUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxPhoto({
                      src: r.photoUrl!,
                      title: r.title,
                      badge: "Foto Laporan",
                      meta: new Date(r.createdAt).toLocaleString("id-ID"),
                      note: r.description,
                    })
                  }
                  className="block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[#D1DDD9] transition-opacity hover:opacity-90"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.photoUrl}
                    alt={`Foto laporan ${r.title}`}
                    className="h-44 w-full object-cover"
                  />
                </button>
              )}
              {(r.processProofUrl || r.resolvedProofUrl) && (
                <div className="grid gap-2 sm:grid-cols-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] p-3">
                  {r.processProofUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxPhoto({
                          src: r.processProofUrl!,
                          title: r.title,
                          badge: "Bukti Diproses",
                          badgeTone: "process",
                          meta: r.processedAt
                            ? new Date(r.processedAt).toLocaleString("id-ID")
                            : undefined,
                          note: r.processNote,
                        })
                      }
                      className="block w-full cursor-zoom-in space-y-1.5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-2 text-left transition-opacity hover:opacity-90"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309]">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Bukti Diproses
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.processProofUrl}
                        alt={`Bukti diproses ${r.title}`}
                        className="h-24 w-full rounded-md object-cover"
                      />
                      {r.processNote && (
                        <p className="line-clamp-2 text-[11px] text-[#4B5E5B]">{r.processNote}</p>
                      )}
                    </button>
                  )}
                  {r.resolvedProofUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxPhoto({
                          src: r.resolvedProofUrl!,
                          title: r.title,
                          badge: "Bukti Selesai",
                          badgeTone: "done",
                          meta: r.resolvedAt
                            ? new Date(r.resolvedAt).toLocaleString("id-ID")
                            : undefined,
                          note: r.resolvedNote,
                        })
                      }
                      className="block w-full cursor-zoom-in space-y-1.5 rounded-lg border border-[#1D5C53]/25 bg-[#E6F2EF] p-2 text-left transition-opacity hover:opacity-90"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D5C53]">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Bukti Selesai
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={r.resolvedProofUrl}
                        alt={`Bukti selesai ${r.title}`}
                        className="h-24 w-full rounded-md object-cover"
                      />
                      {r.resolvedNote && (
                        <p className="line-clamp-2 text-[11px] text-[#4B5E5B]">{r.resolvedNote}</p>
                      )}
                    </button>
                  )}
                </div>
              )}
              <div className="flex flex-wrap gap-2 pt-2 border-t border-[#D1DDD9]">
                {([ReportStatus.BARU, ReportStatus.DIPROSES, ReportStatus.SELESAI] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    disabled={updatingId === r.id}
                    onClick={() =>
                      st === ReportStatus.BARU
                        ? updateReportStatus(r.id, st)
                        : openProofModal(r, st)
                    }
                    className={
                      r.status === st
                        ? "min-h-[44px] rounded-lg bg-[#D97706] px-3 py-1.5 text-xs font-bold text-[#1B2A28] disabled:opacity-60"
                        : "min-h-[44px] rounded-lg border border-[#D1DDD9] px-3 py-1.5 text-xs font-semibold text-[#1B2A28] transition-colors hover:bg-[#E6F2EF] disabled:opacity-60"
                    }
                  >
                    {updatingId === r.id
                      ? "Menyimpan..."
                      : st === ReportStatus.BARU
                        ? "Tandai BARU"
                        : `Tandai ${st} + Bukti`}
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
        <PaginationBar
          page={safeReportPage}
          totalItems={reports.length}
          pageSize={DEFAULT_PAGE_SIZE}
          onPageChange={setReportPage}
          itemLabel="laporan"
        />
        </div>
      )}

      {/* Modal Konfirmasi Hapus 1 Laporan */}
      <dialog
        ref={deleteDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (!deletingOne) setDeleteTarget(null);
        }}
        onClick={(e) => {
          if (e.target === deleteDialogRef.current && !deletingOne) {
            setDeleteTarget(null);
          }
        }}
        className="m-auto w-[min(420px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-[#D1DDD9] bg-white p-0 shadow-xl"
      >
        {deleteTarget && (
          <div className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#1B2A28]">Hapus Laporan Ini?</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#4B5E5B]">
                    Laporan <span className="font-semibold text-[#1B2A28]">&ldquo;{deleteTarget.title}&rdquo;</span>{" "}
                    ({deleteTarget.locationName}) akan dihapus permanen dari sistem.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={deletingOne}
                onClick={() => setDeleteTarget(null)}
                aria-label="Tutup dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#4B5E5B] hover:bg-[#E6F2EF] hover:text-[#1B2A28] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#D1DDD9] pt-4">
              <button
                type="button"
                disabled={deletingOne}
                onClick={() => setDeleteTarget(null)}
                className="min-h-[44px] rounded-lg border border-[#D1DDD9] bg-white px-4 text-xs font-bold text-[#1B2A28] hover:bg-[#F9FBF9] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deletingOne}
                onClick={confirmDeleteOne}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#B91C1C] px-4 text-xs font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{deletingOne ? "Menghapus..." : "Hapus Laporan"}</span>
              </button>
            </div>
          </div>
        )}
      </dialog>

      {/* Modal Upload Bukti Tindak Lanjut (DIPROSES / SELESAI) */}
      <dialog
        ref={proofDialogRef}
        onCancel={(e) => {
          e.preventDefault();
          if (updatingId === null) closeProofModal();
        }}
        onClick={(e) => {
          if (e.target === proofDialogRef.current && updatingId === null) {
            closeProofModal();
          }
        }}
        className="m-auto w-[min(460px,calc(100vw-2rem))] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl border border-[#D1DDD9] bg-white p-0 shadow-xl"
      >
        {proofTarget && (
          <form onSubmit={submitProofStatus} className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-extrabold text-[#1B2A28]">
                  Bukti Tindak Lanjut ({proofTarget.nextStatus})
                </h2>
                <p className="mt-1 text-xs text-[#4B5E5B]">
                  Unggah foto bukti agar warga dapat memverifikasi bahwa laporan{" "}
                  <span className="font-semibold text-[#1B2A28]">&ldquo;{proofTarget.report.title}&rdquo;</span>{" "}
                  benar-benar ditindaklanjuti.
                </p>
              </div>
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={closeProofModal}
                aria-label="Tutup dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#4B5E5B] hover:bg-[#E6F2EF] hover:text-[#1B2A28] disabled:opacity-50"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {proofError && (
              <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#B91C1C]">
                {proofError}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-bold text-[#1B2A28]">
                Foto Bukti ({proofTarget.nextStatus === "DIPROSES" ? "Saat Proses / Armada di Lokasi" : "Setelah Dibersihkan"})
              </label>
              <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#1D5C53]/50 bg-[#F9FBF9] px-4 py-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]">
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>{proofFile ? proofFile.name : "Ambil Foto / Pilih dari Galeri"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProofFileChange}
                  className="hidden"
                />
              </label>
              {(proofPreview ||
                (proofTarget.nextStatus === "DIPROSES"
                  ? proofTarget.report.processProofUrl
                  : proofTarget.report.resolvedProofUrl)) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={
                    proofPreview ||
                    (proofTarget.nextStatus === "DIPROSES"
                      ? proofTarget.report.processProofUrl!
                      : proofTarget.report.resolvedProofUrl!)
                  }
                  alt="Preview bukti tindak lanjut"
                  className="h-40 w-full rounded-lg border border-[#D1DDD9] object-cover"
                />
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[#1B2A28]">
                Catatan Petugas (Opsional)
              </label>
              <textarea
                rows={3}
                maxLength={400}
                value={proofNote}
                onChange={(e) => setProofNote(e.target.value)}
                placeholder={
                  proofTarget.nextStatus === "DIPROSES"
                    ? "Contoh: Tim armada DLH sedang menuju/mengangkut tumpukan di lokasi."
                    : "Contoh: Sampah sudah dibersihkan seluruhnya dan diangkut ke TPS terdekat."
                }
                className="w-full rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-3 py-2 text-xs text-[#1B2A28] focus:border-[#1D5C53] focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-[#D1DDD9] pt-4">
              <button
                type="button"
                disabled={updatingId !== null}
                onClick={closeProofModal}
                className="min-h-[44px] rounded-lg border border-[#D1DDD9] bg-white px-4 text-xs font-bold text-[#1B2A28] hover:bg-[#F9FBF9] disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={updatingId !== null}
                className="btn-tactile inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1D5C53] px-4 text-xs font-bold text-white hover:bg-[#164A43] disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {updatingId !== null
                    ? "Menyimpan..."
                    : `Simpan Bukti & Tandai ${proofTarget.nextStatus}`}
                </span>
              </button>
            </div>
          </form>
        )}
      </dialog>
      <PhotoLightboxModal photo={lightboxPhoto} onClose={() => setLightboxPhoto(null)} />
    </div>
  );
}
