"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, PlusCircle, CheckCircle2, AlertCircle, Download, History, RefreshCw } from "lucide-react";
import { getJakartaDateIso } from "@/lib/constants";
import { parseCsvLine } from "@/lib/csv";
import { formatKg } from "@/lib/geo/bandung-math";
import { Skeleton } from "@/components/ui/Skeleton";
import { MorphButton } from "@/components/motion/Primitives";

const MAX_CSV_BYTES = 1024 * 1024; // 1 MB
const MAX_CSV_ROWS = 200;

interface TpsOption {
  code: string;
  name: string;
  kecamatan: string;
}

interface DepositRecord {
  id: string;
  date: string;
  volumeKg: number;
  wasteType: string;
  notes: string | null;
  tps: { code: string; name: string };
}

interface CsvRow {
  tpsCode: string;
  date: string;
  volumeKg: number;
  wasteType: string;
  notes: string;
  valid: boolean;
  error?: string;
}

const WASTE_TYPES = ["Organik", "Plastik", "Kertas", "Logam", "Kaca", "Residu"] as const;

export function InputDataClient({
  tpsList,
  defaultTpsCode,
  lockedTpsCode = null,
}: {
  tpsList: TpsOption[];
  defaultTpsCode: string;
  lockedTpsCode?: string | null;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tpsCode, setTpsCode] = useState(lockedTpsCode || defaultTpsCode || tpsList[0]?.code || "TU001");
  const [date, setDate] = useState(() => getJakartaDateIso());
  const [volumeKg, setVolumeKg] = useState("");
  const [wasteType, setWasteType] = useState<(typeof WASTE_TYPES)[number]>("Organik");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [csvRows, setCsvRows] = useState<CsvRow[]>([]);
  const [csvSubmitting, setCsvSubmitting] = useState(false);

  const [recentDeposits, setRecentDeposits] = useState<DepositRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadRecentDeposits = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/deposits");
      if (!res.ok) return;
      const data = await res.json();
      setRecentDeposits(Array.isArray(data.deposits) ? data.deposits.slice(0, 12) : []);
    } catch {
      // Abaikan gangguan jaringan sementara agar form tetap dapat digunakan
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecentDeposits();
  }, [loadRecentDeposits]);

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tpsCode, date, volumeKg: Number(volumeKg), wasteType, notes }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan setoran.");
      setStatusMsg({ type: "ok", text: `Setoran ${volumeKg} kg (${wasteType}) berhasil dicatat ke ${tpsCode}.` });
      setVolumeKg("");
      setNotes("");
      await loadRecentDeposits();
      router.refresh();
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Terjadi kesalahan." });
    } finally {
      setSubmitting(false);
    }
  }

  function handleCsvFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMsg(null);
    if (file.size > MAX_CSV_BYTES) {
      setStatusMsg({ type: "err", text: "Ukuran file CSV maksimal 1 MB." });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const dataLines = lines.slice(1);
      if (dataLines.length > MAX_CSV_ROWS) {
        setStatusMsg({
          type: "err",
          text: `Maksimal ${MAX_CSV_ROWS} baris per unggahan CSV (ditemukan ${dataLines.length} baris).`,
        });
        setCsvRows([]);
        return;
      }
      const validCodes = new Set(tpsList.map((t) => t.code.toUpperCase()));
      const parsed: CsvRow[] = dataLines.map((line) => {
        const [rawCode = "", rawDate = "", rawVol = "", rawType = "", rawNotes = ""] =
          parseCsvLine(line);
        const code = rawCode.toUpperCase();
        const vol = Number(rawVol);
        const typeOk = (WASTE_TYPES as readonly string[]).includes(rawType);
        const codeOk = validCodes.has(code) && (!lockedTpsCode || code === lockedTpsCode.toUpperCase());
        const volOk = Number.isFinite(vol) && vol > 0 && vol <= 100000;
        const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) && !Number.isNaN(Date.parse(rawDate));
        const errs = [
          !codeOk &&
            (lockedTpsCode
              ? `Admin TPS hanya boleh mengimpor kode '${lockedTpsCode}'`
              : `Kode TPS '${code}' tidak dikenal`),
          !dateOk && "Format tanggal harus YYYY-MM-DD",
          !volOk && "Volume harus 1–100.000 kg",
          !typeOk && `Jenis harus salah satu: ${WASTE_TYPES.join("/")}`,
        ].filter(Boolean);
        return {
          tpsCode: code,
          date: rawDate,
          volumeKg: vol,
          wasteType: rawType,
          notes: rawNotes,
          valid: errs.length === 0,
          error: errs.join("; "),
        };
      });
      setCsvRows(parsed);
    };
    reader.readAsText(file);
  }

  async function handleCsvUpload() {
    const validItems = csvRows.filter((r) => r.valid);
    if (validItems.length === 0) return;
    setCsvSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/deposits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: validItems }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal mengimpor CSV.");
      setStatusMsg({ type: "ok", text: `Berhasil mengimpor ${data.count} baris setoran CSV ke database.` });
      setCsvRows([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadRecentDeposits();
      router.refresh();
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Gagal impor CSV." });
    } finally {
      setCsvSubmitting(false);
    }
  }

  function downloadTemplate() {
    const today = getJakartaDateIso();
    const firstCode = lockedTpsCode || tpsList[0]?.code || "TU001";
    const secondCode = lockedTpsCode || tpsList[1]?.code || firstCode;
    const csv = [
      "tpsCode,date,volumeKg,wasteType,notes",
      `${firstCode},${today},450,Organik,"Setoran pagi gerobak RW 04"`,
      `${secondCode},${today},280,Plastik,"Plastik botol terpilah"`,
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template-setoran-tps.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div
          role={statusMsg.type === "err" ? "alert" : "status"}
          className={
            statusMsg.type === "ok"
              ? "flex items-center gap-2 rounded-md border border-[#165249] bg-[#E6F1EE] p-3.5 text-sm font-medium text-[#165249]"
              : "flex items-center gap-2 rounded-md border border-[#B91C1C] bg-[#FEF2F2] p-3.5 text-sm font-medium text-[#B91C1C]"
          }
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Satu Lembar Kerja 2 Kolom Berpemisah Garis Tipis */}
      <div className="grid overflow-hidden rounded-xl border border-[#CBD7D3] bg-white lg:grid-cols-2 lg:divide-x lg:divide-[#CBD7D3]">
        {/* Form Setoran Harian */}
        <section className="min-w-0 p-5 sm:p-6">
          <div className="mb-5 flex items-center gap-3 border-b border-[#CBD7D3] pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E6F1EE] text-[#165249]">
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#142220]">Setoran Harian Langsung</h2>
              <p className="text-xs text-[#485B57]">
                Catat volume masuk harian ke TPS dengan validasi otomatis.
              </p>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label htmlFor="tps-select" className="mb-1.5 block text-sm font-medium text-[#142220]">
                Lokasi TPS <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="tps-select"
                name="tpsCode"
                required
                disabled={Boolean(lockedTpsCode)}
                value={tpsCode}
                onChange={(e) => setTpsCode(e.target.value)}
                className="min-h-[48px] w-full rounded-md border border-[#CBD7D3] bg-white px-3 text-base text-[#142220] disabled:bg-[#F6F8F6]"
              >
                {tpsList.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} — {t.name} ({t.kecamatan})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="deposit-date" className="mb-1.5 block text-sm font-medium text-[#142220]">
                  Tanggal Setoran <span aria-hidden="true" className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="deposit-date"
                  name="date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[48px] w-full rounded-md border border-[#CBD7D3] bg-white px-3 text-base text-[#142220]"
                />
              </div>

              <div>
                <label htmlFor="deposit-volume" className="mb-1.5 block text-sm font-medium text-[#142220]">
                  Volume Sampah (kg) <span aria-hidden="true" className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="deposit-volume"
                  name="volumeKg"
                  type="number"
                  min="1"
                  max="100000"
                  step="any"
                  required
                  placeholder="Contoh: 450"
                  value={volumeKg}
                  onChange={(e) => setVolumeKg(e.target.value)}
                  className="min-h-[48px] w-full rounded-md border border-[#CBD7D3] bg-white px-3 text-base tabular-nums text-[#142220]"
                />
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-[#142220]">Jenis Sampah</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {WASTE_TYPES.map((type) => (
                  <label
                    key={type}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors duration-150 ${
                      wasteType === type
                        ? "border-[#165249] bg-[#E6F1EE] text-[#165249]"
                        : "border-[#CBD7D3] bg-white text-[#142220] hover:border-[#9CB0A9]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="wasteType"
                      value={type}
                      checked={wasteType === type}
                      onChange={() => setWasteType(type)}
                      className="accent-[#B45309]"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="deposit-notes" className="mb-1.5 block text-sm font-medium text-[#142220]">
                Catatan Operasional (Opsional)
              </label>
              <input
                id="deposit-notes"
                name="notes"
                type="text"
                maxLength={300}
                placeholder="Misal: Setoran gerobak RW 02, kondisi kering"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[48px] w-full rounded-md border border-[#CBD7D3] bg-white px-3 text-base text-[#142220]"
              />
            </div>

            <MorphButton
              type="submit"
              state={submitting ? "loading" : "idle"}
              idleLabel="Simpan Setoran Harian"
              loadingLabel="Menyimpan..."
              className="w-full"
            />
          </form>
        </section>

        {/* Upload CSV Bulk Import */}
        <section className="min-w-0 border-t border-[#CBD7D3] p-5 sm:p-6 lg:border-t-0">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD7D3] pb-4">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E6F1EE] text-[#165249]">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-[#142220]">Bulk Import CSV</h2>
                <p className="text-xs text-[#485B57]">
                  Unggah hingga 200 baris setoran sekaligus dalam satu berkas.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#165249] transition-colors duration-150 hover:border-[#165249] hover:bg-[#E6F1EE]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Unduh Template</span>
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="csv-upload" className="mb-1.5 block text-sm font-medium text-[#142220]">
                Pilih Berkas CSV (.csv, maks 1 MB)
              </label>
              <input
                ref={fileInputRef}
                id="csv-upload"
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFile}
                className="min-h-[48px] w-full rounded-md border border-dashed border-[#165249] bg-[#F6F8F6] p-3 text-sm text-[#142220]"
              />
            </div>

            {csvRows.length === 0 ? (
              <div className="space-y-2 rounded-md border border-[#CBD7D3] bg-[#F6F8F6] p-4 text-xs">
                <p className="font-semibold text-[#142220]">Contoh format CSV yang diterima</p>
                <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-[#485B57]">
{`tpsCode,date,volumeKg,wasteType,notes
${lockedTpsCode || tpsList[0]?.code || "TU001"},${getJakartaDateIso()},450,Organik,"Setoran pagi RW 04"
${lockedTpsCode || tpsList[1]?.code || "TU002"},${getJakartaDateIso()},280,Plastik,"Botol PET terpilah"`}
                </pre>
                <p className="text-[#485B57]">
                  Setiap baris akan diperiksa terlebih dahulu sebelum disimpan ke basis data.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="split-bar text-xs font-semibold text-[#142220]">
                  <span>
                    Pratinjau: {csvRows.filter((r) => r.valid).length} valid dari {csvRows.length}{" "}
                    baris
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setCsvRows([]);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="text-xs font-semibold text-[#485B57] underline hover:text-[#B91C1C]"
                  >
                    Bersihkan
                  </button>
                </div>
                <div className="max-h-60 overflow-auto rounded-md border border-[#CBD7D3]">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-[#E6F1EE]">
                      <tr>
                        <th className="px-2.5 py-2 font-semibold">TPS</th>
                        <th className="px-2.5 py-2 font-semibold">Tanggal</th>
                        <th className="px-2.5 py-2 font-semibold">Vol (kg)</th>
                        <th className="px-2.5 py-2 font-semibold">Jenis</th>
                        <th className="px-2.5 py-2 font-semibold">Validasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#CBD7D3]">
                      {csvRows.map((r, idx) => (
                        <tr key={idx} className={r.valid ? undefined : "bg-[#FEF2F2]"}>
                          <td className="px-2.5 py-1.5 font-mono">{r.tpsCode}</td>
                          <td className="px-2.5 py-1.5 font-mono">{r.date}</td>
                          <td className="px-2.5 py-1.5 font-mono tabular-nums">{r.volumeKg}</td>
                          <td className="px-2.5 py-1.5">{r.wasteType}</td>
                          <td className="px-2.5 py-1.5">
                            {r.valid ? (
                              <span className="font-semibold text-[#165249]">Valid</span>
                            ) : (
                              <span className="font-semibold text-[#B91C1C]">{r.error}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <button
                  type="button"
                  disabled={csvSubmitting || csvRows.filter((r) => r.valid).length === 0}
                  onClick={handleCsvUpload}
                  className="min-h-[48px] w-full rounded-md bg-[#B45309] px-5 py-3 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98] disabled:opacity-60"
                >
                  {csvSubmitting
                    ? "Mengimpor..."
                    : `Impor ${csvRows.filter((r) => r.valid).length} Baris Valid`}
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Riwayat Setoran Terbaru langsung dari GET /api/deposits */}
      <section className="overflow-hidden rounded-xl border border-[#CBD7D3] bg-white">
        <div className="split-bar border-b border-[#CBD7D3] bg-[#EDF2EE] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[#165249]" aria-hidden="true" />
            <h2 className="text-sm font-bold text-[#142220]">Riwayat Setoran Terbaru</h2>
            <span className="font-mono text-xs text-[#485B57] tabular-nums">
              ({recentDeposits.length} terbaru)
            </span>
          </div>
          <button
            type="button"
            onClick={loadRecentDeposits}
            disabled={historyLoading}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#CBD7D3] bg-white px-3 py-1 text-xs font-semibold text-[#165249] transition-[transform,background-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.98] disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${historyLoading ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>

        {historyLoading ? (
          <div className="space-y-2.5 p-5" aria-busy="true" aria-label="Memuat riwayat setoran">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : recentDeposits.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#485B57]">
            Belum ada catatan setoran yang tersimpan. Gunakan formulir di atas untuk mencatat setoran pertama.
          </p>
        ) : (
          <div tabIndex={0} role="region" aria-label="Tabel riwayat setoran TPS" className="table-wrapper border-0 rounded-none">
            <table className="responsive-table">
              <thead>
                <tr>
                  <th scope="col">Tanggal</th>
                  <th scope="col">TPS</th>
                  <th scope="col">Jenis Sampah</th>
                  <th scope="col">Volume</th>
                  <th scope="col">Catatan</th>
                </tr>
              </thead>
              <tbody>
                {recentDeposits.map((item) => (
                  <tr key={item.id}>
                    <td data-label="Tanggal" className="font-mono text-xs tabular-nums text-[#485B57]">
                      {String(item.date).slice(0, 10)}
                    </td>
                    <th scope="row" className="font-semibold text-[#142220]">
                      <span>{item.tps.name}</span>
                      <span className="ml-1.5 font-mono text-xs font-normal text-[#485B57]">
                        ({item.tps.code})
                      </span>
                    </th>
                    <td data-label="Jenis Sampah">
                      <span className="inline-flex rounded-md bg-[#E6F1EE] px-2 py-0.5 text-xs font-semibold text-[#165249]">
                        {item.wasteType}
                      </span>
                    </td>
                    <td data-label="Volume" className="font-mono font-semibold tabular-nums text-[#142220]">
                      {formatKg(item.volumeKg)}
                    </td>
                    <td data-label="Catatan" className="text-xs text-[#485B57]">
                      {item.notes || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
