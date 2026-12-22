import { Skeleton } from "@/components/ui/Skeleton";

export default function PetaLoading() {
  return (
    <div
      className="relative h-[calc(100dvh-64px)] w-full overflow-hidden bg-[#F6F8F6] p-4"
      aria-busy="true"
      aria-label="Memuat Peta Geospasial"
    >
      <div className="flex gap-2">
        <Skeleton className="h-11 w-32" />
        <Skeleton className="h-11 w-28" />
        <Skeleton className="h-11 w-32" />
      </div>
      <Skeleton className="mt-4 h-[calc(100%-4rem)] w-full rounded-xl" />
    </div>
  );
}
