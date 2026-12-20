import { Skeleton } from "@/components/ui/Skeleton";

export default function LaporSampahLoading() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat Form Lapor Sampah">
      <div className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 sm:p-8 space-y-5">
        <Skeleton className="h-12 w-full rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-12 w-full rounded-lg" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
