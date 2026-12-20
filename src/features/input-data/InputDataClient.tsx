"use client";

import { useRef, useState } from "react";
import { Upload, PlusCircle, CheckCircle2, AlertCircle, Download } from "lucide-react";
import { getJakartaDateIso } from "@/lib/constants";
import { parseCsvLine } from "@/lib/csv";
import { MorphButton } from "@/components/motion/Primitives";

const MAX_CSV_BYTES = 1024 * 1024; // 1 MB
const MAX_CSV_ROWS = 200;

interface TpsOption {
  code: string;
  name: string;
  kecamatan: string;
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
    <div className="space-y-6">
      {statusMsg && (
        <div
          role={statusMsg.type === "err" ? "alert" : "status"}
          className={
            statusMsg.type === "ok"
              ? "flex items-center gap-2 rounded-xl border border-[#1D5C53] bg-[#E6F2EF] p-4 text-sm font-medium text-[#1D5C53]"
              : "flex items-center gap-2 rounded-xl border border-[#B91C1C] bg-[#FEF2F2] p-4 text-sm font-medium text-[#B91C1C]"
          }
        >
          {statusMsg.type === "ok" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Form Setoran Harian */}
        <section className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-6">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F2EF] text-[#1D5C53]">
              <PlusCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#1B2A28]">Form Setoran Harian</h2>
              <p className="text-xs text-[#4B5E5B]">Catat volume masuk harian ke TPS secara langsung.</p>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <div>
              <label htmlFor="tps-select" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                Lokasi TPS <span aria-hidden="true" className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="tps-select"
                name="tpsCode"
                required
                disabled={Boolean(lockedTpsCode)}
                value={tpsCode}
                onChange={(e) => setTpsCode(e.target.value)}
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-base text-[#1B2A28] disabled:bg-[#F9FBF9]"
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
                <label htmlFor="deposit-date" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                  Tanggal Setoran <span aria-hidden="true" className="text-[#B91C1C]">*</span>
                </label>
                <input
                  id="deposit-date"
                  name="date"
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-base text-[#1B2A28]"
                />
              </div>

              <div>
                <label htmlFor="deposit-volume" className="mb-1 block text-sm font-medium text-[#1B2A28]">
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
                  className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-base text-[#1B2A28]"
                />
              </div>
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-medium text-[#1B2A28]">Jenis Sampah</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {WASTE_TYPES.map((type) => (
                  <label
                    key={type}
                    className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm font-medium transition ${
                      wasteType === type
                        ? "border-[#1D5C53] bg-[#E6F2EF] text-[#1D5C53]"
                        : "border-[#D1DDD9] bg-[#FFFFFF] text-[#1B2A28]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="wasteType"
                      value={type}
                      checked={wasteType === type}
                      onChange={() => setWasteType(type)}
                      className="accent-[#D97706]"
                    />
                    <span>{type}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label htmlFor="deposit-notes" className="mb-1 block text-sm font-medium text-[#1B2A28]">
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
                className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-[#FFFFFF] px-3 text-base text-[#1B2A28]"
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
        <section className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F2EF] text-[#1D5C53]">
                <Upload className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-[#1B2A28]">Bulk Import CSV</h2>
                <p className="text-xs text-[#4B5E5B]">Unggah banyak setoran sekaligus dalam satu file.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1D5C53] px-3 py-1.5 text-xs font-semibold text-[#1D5C53] hover:bg-[#E6F2EF]"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Template CSV</span>
            </button>
          </div>

          <div className="space-y-4">
            <p className="rounded-lg bg-[#E6F2EF] p-3 text-xs text-[#1B2A28]">
              Header wajib: <code>tpsCode,date,volumeKg,wasteType,notes</code>
            </p>
            <div>
              <label htmlFor="csv-upload" className="mb-1 block text-sm font-medium text-[#1B2A28]">
                Pilih File CSV (.csv)
              </label>
              <input
                ref={fileInputRef}
                id="csv-upload"
                type="file"
                accept=".csv,text/csv"
                onChange={handleCsvFile}
                className="min-h-[48px] w-full rounded-lg border border-dashed border-[#1D5C53] bg-[#F9FBF9] p-3 text-sm text-[#1B2A28]"
              />
            </div>

            {csvRows.length > 0 && (
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#1B2A28]">
                  Pratinjau: {csvRows.filter((r) => r.valid).length} valid dari {csvRows.length} baris
                </div>
                <div className="max-h-56 overflow-auto rounded-lg border border-[#D1DDD9]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#E6F2EF]">
                      <tr>
                        <th className="px-2.5 py-2">TPS</th>
                        <th className="px-2.5 py-2">Tanggal</th>
                        <th className="px-2.5 py-2">Vol (kg)</th>
                        <th className="px-2.5 py-2">Jenis</th>
                        <th className="px-2.5 py-2">Validasi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D1DDD9]">
                      {csvRows.map((r, idx) => (
                        <tr key={idx}>
                          <td className="px-2.5 py-1.5 font-mono">{r.tpsCode}</td>
                          <td className="px-2.5 py-1.5">{r.date}</td>
                          <td className="px-2.5 py-1.5 tabular-nums">{r.volumeKg}</td>
                          <td className="px-2.5 py-1.5">{r.wasteType}</td>
                          <td className="px-2.5 py-1.5">
                            {r.valid ? (
                              <span className="font-semibold text-[#1D5C53]">OK</span>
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
                  className="min-h-[48px] w-full rounded-lg bg-[#D97706] px-5 py-3 text-sm font-bold text-[#FFFFFF] transition hover:bg-[#B45309] disabled:opacity-60"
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
    </div>
  );
}
