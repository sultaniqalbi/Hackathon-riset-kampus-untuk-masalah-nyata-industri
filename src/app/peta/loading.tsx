import { Skeleton, SkeletonMapPanel } from "@/components/ui/Skeleton";

export default function PetaLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6" aria-busy="true" aria-label="Memuat Peta Geospasial">
      <div className="space-y-2">
        <Skeleton className="h-6 w-44" />
        <Skeleton className="h-9 w-96 max-w-full" />
        <Skeleton className="h-4 w-[520px] max-w-full" />
      </div>
      <div className="flex flex-wrap gap-2 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-11 w-36 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] lg:col-span-8">
          <Skeleton className="h-[580px] w-full rounded-none" />
        </div>
        <div className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 lg:col-span-4">
          <SkeletonMapPanel />
        </div>
      </div>
    </div>
  );
}
