"use client";

import { createContext, useContext, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Role } from "@prisma/client";
import { SharedPill } from "@/components/motion/Primitives";
import { smoothScrollToTop } from "@/lib/smooth-scroll";
import {
  LayoutDashboard,
  Map,
  Upload,
  ClipboardCheck,
  AlertTriangle,
  Recycle,
  QrCode,
  UserCog,
  LogOut,
  Search,
  ChevronDown,
  Video,
  MoreHorizontal,
  X,
} from "lucide-react";

export interface DashboardShellUser {
  name: string;
  email: string;
  role: Role;
}

const ROLE_BADGE: Record<Role, string> = {
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Pemerintah (DLH)",
  WARGA: "Warga Bandung",
  SUPER_ADMIN: "Super Admin",
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export const PortalShellContext = createContext(false);

export function DashboardShell({
  user,
  fullBleed = false,
  children,
}: {
  user: DashboardShellUser;
  fullBleed?: boolean;
  children: React.ReactNode;
}) {
  const insidePersistentShell = useContext(PortalShellContext);
  const pathname = usePathname();
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [searchValue, setSearchValue] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);

  if (insidePersistentShell) {
    return <>{children}</>;
  }

  const isAdminTps = user.role === Role.ADMIN_TPS;
  const isPemantau = user.role === Role.PEMANTAU;
  const isSuperAdmin = user.role === Role.SUPER_ADMIN;
  const isWarga = user.role === Role.WARGA;
  const canEditOwnAccount = isWarga || isAdminTps || isPemantau;

  const navItems = [
    { href: "/dashboard", label: "Dashboard", shortLabel: "Beranda", icon: LayoutDashboard, show: true, mobileCore: true },
    { href: "/peta", label: "Peta Geospasial", shortLabel: "Peta", icon: Map, show: true, mobileCore: true },
    { href: "/input-data", label: "Input Setoran", shortLabel: "Input", icon: Upload, show: isAdminTps || isSuperAdmin, mobileCore: isAdminTps || isSuperAdmin },
    { href: "/cctv", label: "CCTV AI 24 Jam", shortLabel: "CCTV", icon: Video, show: isAdminTps || isPemantau || isSuperAdmin, mobileCore: false },
    { href: "/histori-truk", label: "Histori & QR Truk", shortLabel: "QR Truk", icon: QrCode, show: isAdminTps || isPemantau || isSuperAdmin, mobileCore: isAdminTps || isPemantau },
    {
      href: "/laporan",
      label: isAdminTps ? "Terima Laporan Masuk" : "Laporan & Peringkat",
      shortLabel: "Laporan",
      icon: ClipboardCheck,
      show: isPemantau || isAdminTps || isSuperAdmin,
      mobileCore: isPemantau || isSuperAdmin,
    },
    { href: "/lapor-sampah", label: "Lapor Sampah", shortLabel: "Lapor", icon: AlertTriangle, show: isWarga || isSuperAdmin, mobileCore: isWarga },
    { href: "/rekomendasi-ai", label: "AI Daur Ulang", shortLabel: "AI", icon: Recycle, show: isWarga || isSuperAdmin, mobileCore: isWarga },
  ].filter((item) => item.show);

  const prioritizedMobile = [
    ...navItems.filter((item) => item.mobileCore),
    ...navItems.filter((item) => !item.mobileCore),
  ];
  const hasOverflowMobile = prioritizedMobile.length > 4;
  const mobileTabs = hasOverflowMobile
    ? prioritizedMobile.slice(0, 3)
    : prioritizedMobile;
  const mobileOverflowItems = hasOverflowMobile
    ? prioritizedMobile.slice(3)
    : [];
  const initials = getInitials(user.name);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchValue.trim();
    if (!q) {
      router.push("/dashboard");
      return;
    }
    router.push(`/dashboard?q=${encodeURIComponent(q)}`);
  }

  return (
    <div className="min-h-dvh bg-[#F9FBF9] text-[#1B2A28] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-64 lg:flex-col lg:bg-[#1D5C53] lg:text-white">
        <div className="border-b border-white/15 px-5 py-4">
          <Link
            href="/dashboard"
            onClick={(e) => {
              if (window.scrollY > 20) {
                e.preventDefault();
                smoothScrollToTop(680);
              }
            }}
            className="flex items-center gap-2.5"
          >
            <span className="inline-flex items-center rounded-xl bg-white px-2.5 py-1 shadow-sm">
              <Image
                src="/images/geosirkul-logo.jpg"
                alt="GeoSirkul"
                width={136}
                height={47}
                className="h-8 w-auto object-contain"
              />
            </span>
          </Link>
        </div>

        <nav aria-label="Navigasi Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                className={
                  active
                    ? "relative flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-bold text-[#1D5C53] shadow-sm transition-colors"
                    : "relative flex min-h-[44px] items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-[#86EFAC]"
                }
              >
                {active && <SharedPill layoutId="dash-sidebar-pill" className="bg-white" />}
                <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/15 p-4">
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="btn-tactile flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#B91C1C] px-4 text-sm font-bold text-white hover:bg-[#991B1B]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:pl-64">
        {/* Desktop Top Bar */}
        <header className="sticky top-0 z-20 hidden h-[68px] items-center justify-between gap-4 border-b border-[#D1DDD9] bg-[#F8F9FA] px-6 lg:flex">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <label htmlFor="global-dash-search" className="sr-only">Cari TPS atau wilayah</label>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5E5B]" aria-hidden="true" />
            <input
              id="global-dash-search"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Cari TPS, alamat, atau kecamatan..."
              className="min-h-[48px] w-full rounded-lg border border-[#D1DDD9] bg-white pl-9 pr-3 text-sm text-[#1B2A28] focus:border-[#1D5C53]"
            />
          </form>

          <div
            className="relative"
            onMouseEnter={() => setProfileOpen(true)}
            onMouseLeave={() => setProfileOpen(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setProfileOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-lg border border-[#D1DDD9] bg-white px-2.5 py-1.5 text-left transition hover:border-[#1D5C53]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1D5C53] text-xs font-extrabold text-white">
                {initials}
              </span>
              <span className="hidden xl:block">
                <span className="block max-w-[140px] truncate text-xs font-bold text-[#1B2A28]">{user.name}</span>
                <span className="block text-[11px] text-[#4B5E5B]">{ROLE_BADGE[user.role]}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-[#4B5E5B]" aria-hidden="true" />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-[#D1DDD9] bg-white p-2 shadow-lg"
                >
                  <div className="border-b border-[#D1DDD9] px-3 py-2">
                    <p className="truncate text-xs font-bold text-[#1B2A28]">{user.name}</p>
                    <p className="truncate text-[11px] text-[#4B5E5B]">{user.email}</p>
                  </div>
                  {canEditOwnAccount && (
                    <Link
                      href="/akun"
                      onClick={() => setProfileOpen(false)}
                      className="mt-1 flex min-h-[44px] items-center gap-2 rounded-lg px-3 text-xs font-bold text-[#1D5C53] hover:bg-[#E6F2EF]"
                    >
                      <UserCog className="h-4 w-4" aria-hidden="true" />
                      <span>Akun Saya</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      void signOut({ callbackUrl: "/" });
                    }}
                    className="mt-1 flex min-h-[44px] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-bold text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Keluar</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Mobile Sticky Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 bg-[#1D5C53] px-4 text-white shadow-sm lg:hidden">
          {canEditOwnAccount ? (
            <Link
              href="/akun"
              className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 transition-colors hover:bg-white/10"
              title="Buka Pengaturan Akun Saya"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D97706] text-xs font-extrabold text-[#1B2A28]">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight text-white">{user.name}</p>
                <p className="truncate text-[11px] text-[#E6F2EF]">
                  {ROLE_BADGE[user.role]} · Akun
                </p>
              </div>
            </Link>
          ) : (
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#D97706] text-xs font-extrabold text-[#1B2A28]">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold leading-tight text-white">{user.name}</p>
                <p className="truncate text-[11px] text-[#E6F2EF]">{ROLE_BADGE[user.role]}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-[#B91C1C] px-3.5 text-xs font-bold text-white transition-colors hover:bg-[#991B1B]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </header>

        {/* Page Content */}
        <main
          id="main-content"
          className={
            fullBleed
              ? "min-w-0 flex-1 pb-16 lg:pb-0"
              : "mx-auto w-full min-w-0 max-w-7xl flex-1 px-4 py-5 pb-28 lg:px-6 lg:py-7 lg:pb-10"
          }
        >
          {children}
        </main>

        {/* Mobile Fixed Bottom Navigation Bar */}
        <nav
          aria-label="Navigasi Cepat"
          className="fixed inset-x-0 bottom-0 z-30 grid min-h-16 border-t border-[#D1DDD9] bg-white py-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:hidden"
          style={{
            gridTemplateColumns: `repeat(${mobileTabs.length + (hasOverflowMobile ? 1 : 0)}, minmax(0, 1fr))`,
          }}
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => setMoreMenuOpen(false)}
                className={
                  active
                    ? "flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-bold text-[#1D5C53]"
                    : "flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium text-[#4B5E5B]"
                }
              >
                <span className="relative flex h-7 w-12 items-center justify-center">
                  {active && <SharedPill layoutId="dash-mobile-pill" className="rounded-lg bg-[#E6F2EF]" />}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                </span>
                <span className="max-w-full truncate px-1">{item.shortLabel}</span>
              </Link>
            );
          })}

          {hasOverflowMobile && (
            <button
              type="button"
              onClick={() => setMoreMenuOpen((v) => !v)}
              aria-expanded={moreMenuOpen}
              aria-label="Menu lainnya"
              className={
                moreMenuOpen || mobileOverflowItems.some((item) => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)))
                  ? "flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-bold text-[#1D5C53]"
                  : "flex min-w-0 flex-col items-center justify-center gap-0.5 px-0.5 text-[11px] font-medium text-[#4B5E5B]"
              }
            >
              <span className="flex h-7 w-12 items-center justify-center rounded-lg">
                {moreMenuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <span className="max-w-full truncate px-1">Lainnya</span>
            </button>
          )}
        </nav>

        {/* Mobile Overflow Menu Sheet */}
        <AnimatePresence>
          {hasOverflowMobile && moreMenuOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-20 bg-[#1B2A28]/40 lg:hidden"
              onClick={() => setMoreMenuOpen(false)}
            >
              <motion.div
                initial={prefersReduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { y: 40, opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={(e) => e.stopPropagation()}
                className="fixed inset-x-3 bottom-20 rounded-2xl border border-[#D1DDD9] bg-white p-3 shadow-xl"
              >
                <div className="mb-2 flex items-center justify-between px-2">
                  <span className="text-xs font-extrabold text-[#1B2A28]">Menu Lainnya</span>
                  <button
                    type="button"
                    onClick={() => setMoreMenuOpen(false)}
                    aria-label="Tutup menu lainnya"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#4B5E5B] hover:bg-[#E6F2EF]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {mobileOverflowItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreMenuOpen(false)}
                        className={
                          active
                            ? "flex min-h-[48px] items-center gap-2 rounded-xl bg-[#E6F2EF] px-3 text-xs font-bold text-[#1D5C53]"
                            : "flex min-h-[48px] items-center gap-2 rounded-xl border border-[#D1DDD9] bg-[#F9FBF9] px-3 text-xs font-semibold text-[#1B2A28] hover:border-[#1D5C53]"
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                        <span className="truncate">{item.shortLabel}</span>
                      </Link>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
