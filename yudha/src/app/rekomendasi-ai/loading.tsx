import { Skeleton } from "@/components/ui/Skeleton";

export default function AiRecommenderLoading() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8" aria-busy="true" aria-label="Memuat AI Rekomendasi">
      <div className="space-y-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-9 w-80 max-w-full" />
        <Skeleton className="h-4 w-[480px] max-w-full" />
      </div>
      <div className="rounded-2xl border border-[#D1DDD9] bg-[#FFFFFF] p-6 space-y-5">
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full rounded-lg" />
          ))}
        </div>
        <div className="flex flex-wrap gap-4">
          <Skeleton className="h-12 w-56 rounded-lg" />
          <Skeleton className="h-12 w-56 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
