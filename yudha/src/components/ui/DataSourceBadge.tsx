import { DataSource } from "@prisma/client";

export function DataSourceBadge({
  source,
  label,
}: {
  source: DataSource | "REAL_OPEN_DATA" | "SIMULATED_DUMMY";
  label?: string;
}) {
  const isReal = source === "REAL_OPEN_DATA";
  return (
    <span
      className={
        isReal
          ? "inline-flex items-center gap-1.5 rounded-md border border-[#165249]/20 bg-[#E6F1EE] px-2.5 py-0.5 text-xs font-semibold text-[#165249]"
          : "inline-flex items-center gap-1.5 rounded-md border border-[#B45309]/25 bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#92400E]"
      }
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${isReal ? "bg-[#165249]" : "bg-[#B45309]"}`}
      />
      {label ?? (isReal ? "Data Resmi" : "Data Simulasi")}
    </span>
  );
}
