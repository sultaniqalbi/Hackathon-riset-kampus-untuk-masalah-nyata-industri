import Link from "next/link";
import { Role } from "@prisma/client";
import { ArrowRight, Home, Lock, Phone } from "lucide-react";

const ROLE_PORTAL: Record<Role, { href: string; label: string }> = {
  WARGA: { href: "/dashboard", label: "Kembali ke Dashboard Warga" },
  ADMIN_TPS: { href: "/dashboard", label: "Kembali ke Dashboard Admin TPS" },
  PEMANTAU: { href: "/dashboard", label: "Kembali ke Dashboard Pemerintah" },
  SUPER_ADMIN: { href: "/dashboard", label: "Kembali ke Dashboard Super Admin" },
};

export function ForbiddenCard({
  isGuest,
  userRole,
  requiredRoleLabel = "Petugas Berwenang",
  nextPath = "/dashboard",
}: {
  isGuest: boolean;
  userRole?: Role | null;
  requiredRoleLabel?: string;
  nextPath?: string;
}) {
  const target =
    !isGuest && userRole
      ? ROLE_PORTAL[userRole]
      : {
          href: `/?login=1&next=${encodeURIComponent(nextPath)}`,
          label: "Masuk dengan Akun Resmi",
        };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-140px)] max-w-xl items-center px-4 py-12">
      <div className="w-full overflow-hidden rounded-xl border border-[#D1DDD9] bg-white text-center shadow-sm">
        <div className="h-1.5 w-full bg-[#B91C1C]" />
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex justify-center" aria-hidden="true">
            <div className="relative flex h-20 w-20 items-center justify-center rounded-xl border border-[#FECACA] bg-[#FEF2F2]">
              <Lock className="h-9 w-9 text-[#B91C1C]" />
              <span className="absolute -bottom-2 rounded-md bg-[#B91C1C] px-2.5 py-0.5 font-mono text-[10px] font-extrabold tracking-wider text-white">
                403 · AKSES TERBATAS
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
              Akses Ditolak
            </h1>
            <p className="text-sm leading-relaxed font-medium text-[#4B5E5B]">
              {isGuest
                ? `Halaman ini dilindungi sistem keamanan GeoSirkul. Silakan masuk terlebih dahulu menggunakan akun ${requiredRoleLabel} yang terverifikasi.`
                : `Demi keamanan data operasional Bandung Raya, akun Anda saat ini tidak memiliki hak akses (${requiredRoleLabel}) untuk membuka halaman ini.`}
            </p>
          </div>

          <div className="flex flex-col items-center justify-center gap-3 pt-1 sm:flex-row">
            <Link
              href={target.href}
              className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06] sm:w-auto"
            >
              <span>{target.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            {isGuest && (
              <Link
                href="/"
                className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-5 py-3 text-sm font-bold text-[#1B2A28] hover:border-[#1D5C53] hover:bg-[#E6F2EF] sm:w-auto"
              >
                <Home className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
                <span>Ke Beranda</span>
              </Link>
            )}
          </div>

          <div className="border-t border-[#D1DDD9] pt-4 text-xs text-[#4B5E5B]">
            Butuh izin akses petugas TPS/DLH?{" "}
            <a
              href="https://wa.me/6281200001001"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-[#1D5C53] underline hover:text-[#15453E]"
            >
              <Phone className="h-3 w-3" aria-hidden="true" />
              <span>Hubungi Posko Admin</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
