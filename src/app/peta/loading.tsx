export default function PetaLoading() {
  return (
    <div
      className="relative flex h-[calc(100dvh-64px)] w-full items-center justify-center bg-[#F9FBF9] lg:h-[calc(100dvh-68px)]"
      aria-busy="true"
      aria-label="Memuat Peta"
    >
      <div className="flex items-center gap-2.5 rounded-xl border border-[#D1DDD9] bg-white px-4 py-2.5 text-xs font-semibold text-[#1D5C53] shadow-sm">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#1D5C53] border-t-transparent" />
        <span>Menyiapkan peta Bandung Raya...</span>
      </div>
    </div>
  );
}
