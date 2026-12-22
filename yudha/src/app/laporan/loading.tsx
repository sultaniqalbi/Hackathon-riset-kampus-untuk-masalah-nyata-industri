import { Skeleton, SkeletonTable } from "@/components/ui/Skeleton";

export default function LaporanLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat Laporan">
      <div className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-9 w-96 max-w-full" />
      </div>
      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex gap-2">
          <Skeleton className="h-11 w-48 rounded-lg" />
          <Skeleton className="h-11 w-48 rounded-lg" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-28 rounded-lg" />
          <Skeleton className="h-11 w-28 rounded-lg" />
        </div>
      </div>
      <SkeletonTable rows={6} />
    </div>
  );
}
