import { Skeleton, SkeletonKpiGrid, SkeletonTable } from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat Dashboard TPS">
      <div className="space-y-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <SkeletonKpiGrid count={4} />
      <div className="flex flex-wrap gap-2.5">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-36 rounded-lg" />
        ))}
      </div>
      <SkeletonTable rows={6} />
    </div>
  );
}
