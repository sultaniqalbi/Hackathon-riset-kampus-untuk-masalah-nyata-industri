import { Skeleton } from "@/components/ui/Skeleton";

export default function MarketplaceLoading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat Marketplace">
      <div className="space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-9 w-96 max-w-full" />
        <Skeleton className="h-4 w-[500px] max-w-full" />
      </div>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-full" />
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-5 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-7 w-28" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
