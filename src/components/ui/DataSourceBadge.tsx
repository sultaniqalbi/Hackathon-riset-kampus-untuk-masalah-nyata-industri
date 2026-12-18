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
          ? "inline-flex items-center gap-1 rounded-full bg-[#E6F2EF] px-2.5 py-0.5 text-xs font-semibold text-[#1D5C53]"
          : "inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#B45309]"
      }
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${isReal ? "bg-[#1D5C53]" : "bg-[#D97706]"}`}
      />
      {label ?? (isReal ? "Data Resmi" : "Data Simulasi")}
    </span>
  );
}
