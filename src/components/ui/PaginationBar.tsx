"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

export const DEFAULT_PAGE_SIZE = 10;

export function PaginationBar({
  page,
  totalItems,
  pageSize = DEFAULT_PAGE_SIZE,
  onPageChange,
  itemLabel = "data",
}: {
  page: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (nextPage: number) => void;
  itemLabel?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);

  const pages: (number | "dots")[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (safePage > 3) pages.push("dots");
    const lo = Math.max(2, safePage - 1);
    const hi = Math.min(totalPages - 1, safePage + 1);
    for (let i = lo; i <= hi; i++) pages.push(i);
    if (safePage < totalPages - 2) pages.push("dots");
    pages.push(totalPages);
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D1DDD9] bg-white px-4 py-3 text-xs">
      <p className="text-[#4B5E5B] tabular-nums">
        Menampilkan <strong className="text-[#1B2A28]">{start}–{end}</strong> dari{" "}
        <strong className="text-[#1B2A28]">{totalItems}</strong> {itemLabel}
      </p>

      <nav aria-label="Navigasi halaman" className="flex flex-wrap items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          aria-label="Halaman sebelumnya"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D1DDD9] bg-white px-2.5 font-semibold text-[#1B2A28] transition-colors hover:bg-[#E6F2EF] disabled:pointer-events-none disabled:opacity-45"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pages.map((p, idx) =>
          p === "dots" ? (
            <span key={`dots-${idx}`} className="px-1.5 text-[#4B5E5B]">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === safePage ? "page" : undefined}
              className={
                p === safePage
                  ? "inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg bg-[#1D5C53] px-2.5 font-bold tabular-nums text-white"
                  : "inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#D1DDD9] bg-white px-2.5 font-semibold tabular-nums text-[#1B2A28] transition-colors hover:bg-[#E6F2EF]"
              }
            >
              {p}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          aria-label="Halaman berikutnya"
          className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#D1DDD9] bg-white px-2.5 font-semibold text-[#1B2A28] transition-colors hover:bg-[#E6F2EF] disabled:pointer-events-none disabled:opacity-45"
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
