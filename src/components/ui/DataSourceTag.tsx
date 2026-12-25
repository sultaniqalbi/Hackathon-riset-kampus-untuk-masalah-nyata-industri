import { Database, FileCheck2, FlaskConical, Info } from "lucide-react";

export type DataTagKind = "REAL_OPEN_DATA" | "RISET_PRIMER" | "SIMULASI" | "ESTIMASI";

const KIND_STYLE: Record<
  DataTagKind,
  { label: string; badgeClass: string; Icon: typeof Database }
> = {
  REAL_OPEN_DATA: {
    label: "Data Resmi",
    badgeClass: "border-[#1D5C53]/25 bg-[#E6F2EF] text-[#1D5C53]",
    Icon: FileCheck2,
  },
  RISET_PRIMER: {
    label: "Riset Lapangan",
    badgeClass: "border-[#1D5C53]/25 bg-[#E6F2EF] text-[#1D5C53]",
    Icon: Database,
  },
  ESTIMASI: {
    label: "Estimasi Teknis",
    badgeClass: "border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]",
    Icon: Info,
  },
  SIMULASI: {
    label: "Data Simulasi",
    badgeClass: "border-[#B45309]/30 bg-[#FEF3C7] text-[#B45309]",
    Icon: FlaskConical,
  },
};

export function formatUserCode(userNumber: number | null | undefined): string {
  if (typeof userNumber !== "number" || !Number.isFinite(userNumber) || userNumber <= 0) {
    return "GS-0000";
  }
  return `GS-${String(userNumber).padStart(4, "0")}`;
}

export function DataSourceTag({
  source,
  date,
  kind = "REAL_OPEN_DATA",
  compact = false,
  className = "",
}: {
  source: string;
  date: string;
  kind?: DataTagKind;
  compact?: boolean;
  className?: string;
}) {
  const meta = KIND_STYLE[kind];
  const Icon = meta.Icon;

  if (compact) {
    return (
      <span
        className={`inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass} ${className}`.trim()}
      >
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
        <span className="text-[#4B5E5B]">·</span>
        <span className="font-normal text-[#1B2A28]">{source}</span>
        <span className="font-mono text-[10px] text-[#4B5E5B]">({date})</span>
      </span>
    );
  }

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4B5E5B] ${className}`.trim()}
    >
      <span
        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${meta.badgeClass}`}
      >
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
        <span>{meta.label}</span>
      </span>
      <span className="font-medium text-[#1B2A28]">{source}</span>
      <span aria-hidden="true">·</span>
      <span className="font-mono text-[11px] tabular-nums">{date}</span>
    </div>
  );
}
