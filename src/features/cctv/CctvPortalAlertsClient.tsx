"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, MapPin, Truck } from "lucide-react";
import { DEFAULT_PAGE_SIZE, PaginationBar } from "@/components/ui/PaginationBar";
import type { NearestSafeTpsMatch } from "@/lib/geo/bandung-math";

export interface TpsOverflowAlertRow {
  id: string;
  code: string;
  name: string;
  kecamatan: string;
  currentVolumeKg: number;
  maxCapacityKg: number;
  percent: number;
  status: "KRITIS" | "WASPADA";
  nearestSafe: NearestSafeTpsMatch[];
}

export function CctvPortalAlertsClient({ alerts }: { alerts: TpsOverflowAlertRow[] }) {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(alerts.length / DEFAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = alerts.slice((safePage - 1) * DEFAULT_PAGE_SIZE, safePage * DEFAULT_PAGE_SIZE);

  return (
    <section className="space-y-4 rounded-xl border border-[#D1DDD9] bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#1B2A28]">
            Peringatan Kapasitas TPS &amp; Saran Pengalihan Otomatis ({alerts.length} TPS)
          </h2>
          <p className="text-xs text-[#4B5E5B]">
            Dihitung dari kapasitas terkini di database &amp; jarak GPS nyata menuju TPS berstatus Aman (&lt;70%).
          </p>
        </div>
        <Link
          href="/peta?tab=truk"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#1D5C53] bg-white px-3.5 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
        >
          <Truck className="h-4 w-4" aria-hidden="true" />
          <span>Pantau Armada di Peta</span>
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D1DDD9] bg-[#F9FBF9] p-8 text-center text-sm text-[#4B5E5B]">
          Seluruh TPS yang Anda pantau berada dalam kondisi Aman (&lt;70%). Tidak ada antrean pengalihan.
        </div>
      ) : (
        <div className="table-wrapper" tabIndex={0} role="region" aria-label="Peringatan kapasitas TPS">
          <table className="responsive-table">
            <thead>
              <tr>
                <th scope="col">TPS &amp; Kapasitas</th>
                <th scope="col">Peringatan Penjemputan TPA</th>
                <th scope="col">Saran Pengalihan ke TPS Aman Terdekat</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((row) => {
                const isCrit = row.status === "KRITIS";
                return (
                  <tr key={row.id} className="hover:bg-[#F9FBF9]">
                    <th scope="row" className="text-left">
                      <div className="font-bold text-[#1B2A28]">
                        {row.code} — {row.name}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-bold tabular-nums ${
                            isCrit
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {isCrit ? "Kritis" : "Waspada"} ({row.percent}%)
                          </span>
                        </span>
                        <span className="font-mono text-[11px] text-[#4B5E5B] tabular-nums">
                          {Math.round(row.currentVolumeKg).toLocaleString("id-ID")} /{" "}
                          {Math.round(row.maxCapacityKg).toLocaleString("id-ID")} kg
                        </span>
                      </div>
                    </th>
                    <td data-label="Jemput TPA">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${
                          isCrit
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#FEF3C7] text-[#B45309]"
                        }`}
                      >
                        <Truck className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {isCrit ? "Jemput Segera ke TPA" : "Siapkan Penjemputan"}
                        </span>
                      </span>
                    </td>
                    <td data-label="Saran Pengalihan">
                      {row.nearestSafe.length === 0 ? (
                        <span className="text-xs text-[#4B5E5B]">Belum ada TPS Aman terdekat</span>
                      ) : (
                        <ul className="space-y-1 text-xs">
                          {row.nearestSafe.map((alt) => (
                            <li key={alt.id} className="flex items-center gap-1.5 text-[#1B2A28]">
                              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                              <span>
                                <strong>{alt.code}</strong> {alt.name} ({alt.distanceKm} km · sisa{" "}
                                {alt.remainingKg.toLocaleString("id-ID")} kg)
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <PaginationBar
        page={safePage}
        totalItems={alerts.length}
        pageSize={DEFAULT_PAGE_SIZE}
        onPageChange={setPage}
        itemLabel="TPS"
      />
    </section>
  );
}
