import { Skeleton } from "@/components/ui/Skeleton";

export default function PetaLoading() {
  return (
    <div className="relative h-[calc(100dvh-68px)] w-full overflow-hidden bg-[#E6F2EF]/60" aria-busy="true" aria-label="Memuat Peta">
      <Skeleton className="h-full w-full rounded-none" />
    </div>
  );
}
