"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useState } from "react";
import { Menu, X, MapPin, LogOut } from "lucide-react";
import { ROLE_LABELS } from "@/lib/roles";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { SharedPill } from "@/components/motion/Primitives";

interface NavItem {
  href: string;
  label: string;
  roles?: string[];
  requiresAuth?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Beranda" },
  { href: "/dashboard", label: "Dashboard", requiresAuth: true },
  { href: "/peta", label: "Peta" },
  { href: "/input-data", label: "Input Data", roles: ["ADMIN_TPS", "SUPER_ADMIN"] },
  { href: "/laporan", label: "Laporan", roles: ["PEMANTAU", "ADMIN_TPS", "SUPER_ADMIN"] },
  { href: "/lapor-sampah", label: "Lapor Sampah", roles: ["WARGA", "SUPER_ADMIN"] },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/rekomendasi-ai", label: "AI Daur Ulang" },
  { href: "/faq", label: "FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { openLogin } = useLoginModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const role = session?.user?.role;

  const visibleItems = NAV_ITEMS.filter(
    (item) => (!item.requiresAuth || Boolean(session?.user)) && (!item.roles || (role && item.roles.includes(role)))
  );

  return (
    <header className="surface-dark sticky top-0 z-40 w-full bg-[#1D5C53] text-[#FFFFFF] shadow-sm">
      <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-4 px-4">
        <Link href="/" className="flex items-center gap-2.5 text-base font-extrabold tracking-tight text-[#FFFFFF]">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E6F2EF] text-[#1D5C53]">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>GeoSirkul</span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
          {visibleItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "relative rounded-lg px-3 py-2 text-sm font-bold text-[#FFFFFF]"
                    : "relative rounded-lg px-3 py-2 text-sm font-medium text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10 hover:text-[#FFFFFF]"
                }
              >
                {active && <SharedPill layoutId="nav-active-pill" className="bg-white/15" />}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {status === "loading" ? (
            <div
              aria-hidden="true"
              className="h-10 w-40 rounded-lg bg-white/15"
            />
          ) : session?.user ? (
            <>
              <div className="text-right">
                <div className="text-xs font-bold leading-tight text-[#FFFFFF]">{session.user.name}</div>
                <div className="text-[11px] font-medium text-[#E6F2EF]">{ROLE_LABELS[session.user.role]}</div>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#D97706] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openLogin()}
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D97706] px-4 py-2 text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309]"
            >
              Masuk / Setor Sekarang
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
          className="flex h-12 w-12 items-center justify-center rounded-lg text-[#FFFFFF] transition-colors hover:bg-white/10 lg:hidden"
        >
          {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <nav aria-label="Navigasi seluler" className="border-t border-white/15 bg-[#15453E] px-4 py-3 lg:hidden">
          <ul className="space-y-1">
            {visibleItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block min-h-[44px] rounded-lg px-3 py-2.5 text-sm font-medium text-[#FFFFFF] transition-colors hover:bg-white/10"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 border-t border-white/15 pt-3">
            {session?.user ? (
              <div className="flex items-center justify-between">
                <div className="text-xs">
                  <div className="font-bold">{session.user.name}</div>
                  <div className="text-[#E6F2EF]">{ROLE_LABELS[session.user.role]}</div>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="min-h-[44px] rounded-lg bg-[#D97706] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309]"
                >
                  Keluar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openLogin();
                }}
                className="block min-h-[44px] w-full rounded-lg bg-[#D97706] px-4 py-2.5 text-center text-sm font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309]"
              >
                Masuk / Setor Sekarang
              </button>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
