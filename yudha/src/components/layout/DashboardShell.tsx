"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Role } from "@prisma/client";
import {
  LayoutDashboard,
  Map,
  Upload,
  ClipboardCheck,
  AlertTriangle,
  Sparkles,
  HelpCircle,
  LogOut,
  Search,
  ChevronDown,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";

export interface DashboardShellUser {
  name: string;
  email: string;
  role: Role;
}

const ROLE_BADGE: Record<Role, string> = {
  ADMIN_TPS: "Admin TPS",
  PEMANTAU: "Pemantau DLH / KLHK",
  WARGA: "Warga Bandung",
  SUPER_ADMIN: "Super Admin",
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function DashboardShell({
  user,
  children,
}: {
  user: DashboardShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchValue, setSearchValue] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);

  const isAdminTps = user.role === Role.ADMIN_TPS;
  const isPemantau = user.role === Role.PEMANTAU;
  const isSuperAdmin = user.role === Role.SUPER_ADMIN;
  const isWarga = user.role === Role.WARGA;

  const navItems = [
    { href: "/dashboard", label: "Dashboard", shortLabel: "Beranda", icon: LayoutDashboard, show: true, mobileCore: true },
    { href: "/peta", label: "Peta Geospasial", shortLabel: "Peta", icon: Map, show: true, mobileCore: true },
    { href: "/input-data", label: "Input Setoran", shortLabel: "Input", icon: Upload, show: isAdminTps || isSuperAdmin, mobileCore: isAdminTps || isSuperAdmin },
    { href: "/laporan", label: "Laporan & Peringkat", shortLabel: "Laporan", icon: ClipboardCheck, show: isPemantau || isAdminTps || isSuperAdmin, mobileCore: isPemantau || isAdminTps || isSuperAdmin },
    { href: "/pelaporan", label: "Kirim Laporan", shortLabel: "Lapor", icon: AlertTriangle, show: isWarga || isSuperAdmin, mobileCore: isWarga },
    { href: "/rekomendasi-ai", label: "AI Daur Ulang", shortLabel: "AI", icon: Sparkles, show: true, mobileCore: isWarga },
    { href: "/faq", label: "Pusat FAQ", shortLabel: "FAQ", icon: HelpCircle, show: true, mobileCore: false },
  ].filter((item) => item.show);

  const mobileTabs = navItems.filter((item) => item.mobileCore).slice(0, 4);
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
    <div className="min-h-dvh bg-[#F6F8F6] text-[#142220] lg:flex">
      {/* Desktop Sidebar (2 kolom proporsional = 240px) */}
      <aside className="surface-dark hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-white/10 lg:bg-[#165249] lg:text-white">
        <div className="border-b border-white/12 px-4 py-4">
          <Link
            href="/dashboard"
            aria-label="Beranda Dashboard GeoSirkul"
            className="inline-flex min-h-[44px] items-center rounded-md"
          >
            <BrandMark variant="onDark" className="h-7 w-auto" />
          </Link>
          <p className="mt-2.5 text-xs font-medium text-[#E6F1EE]">{ROLE_BADGE[user.role]}</p>
        </div>

        <nav aria-label="Navigasi Dashboard" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-[44px] items-center gap-3 rounded-md bg-white px-3 py-2 text-sm font-semibold text-[#165249] transition-colors duration-150"
                    : "flex min-h-[44px] items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-[#E6F1EE] transition-colors duration-150 hover:bg-white/10 hover:text-white"
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/12 p-3.5">
          <div className="flex items-center gap-2.5 px-1.5 py-1">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#B45309] text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-[#E6F1EE]/85">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-md border border-white/25 bg-transparent px-3 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-white/10 active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col lg:pl-60">
        {/* Desktop Top Bar */}
        <header className="sticky top-0 z-20 hidden h-16 items-center justify-between gap-4 border-b border-[#CBD7D3] bg-white/95 px-6 backdrop-blur lg:flex">
          <form onSubmit={handleSearchSubmit} className="relative w-full max-w-md">
            <label htmlFor="global-dash-search" className="sr-only">
              Cari TPS atau wilayah
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#485B57]"
              aria-hidden="true"
            />
            <input
              id="global-dash-search"
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Cari TPS, alamat, atau kecamatan..."
              className="h-11 w-full rounded-md border border-[#CBD7D3] bg-[#F6F8F6] pr-3 pl-9 text-sm text-[#142220] transition-colors focus:border-[#165249] focus:bg-white"
            />
          </form>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((o) => !o)}
              aria-expanded={profileOpen}
              className="flex min-h-[44px] items-center gap-2.5 rounded-md border border-[#CBD7D3] bg-white px-2.5 py-1.5 text-left transition-colors duration-150 hover:border-[#165249]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#165249] text-xs font-bold text-white">
                {initials}
              </span>
              <span className="hidden xl:block">
                <span className="block max-w-[150px] truncate text-xs font-semibold text-[#142220]">
                  {user.name}
                </span>
                <span className="block text-[11px] text-[#485B57]">{ROLE_BADGE[user.role]}</span>
              </span>
              <ChevronDown className="h-4 w-4 text-[#485B57]" aria-hidden="true" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#CBD7D3] bg-white p-1.5 shadow-lg">
                <div className="border-b border-[#CBD7D3] px-3 py-2">
                  <p className="truncate text-xs font-semibold text-[#142220]">{user.name}</p>
                  <p className="truncate text-[11px] text-[#485B57]">{user.email}</p>
                </div>
                <Link
                  href="/peta"
                  onClick={() => setProfileOpen(false)}
                  className="mt-1 flex min-h-[44px] items-center gap-2 rounded-md px-3 text-xs font-semibold text-[#142220] hover:bg-[#E6F1EE]"
                >
                  <Map className="h-4 w-4 text-[#165249]" aria-hidden="true" />
                  <span>Buka Peta Geospasial</span>
                </Link>
                <button
                  type="button"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="flex min-h-[44px] w-full items-center gap-2 rounded-md px-3 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Mobile Sticky Header */}
        <header className="surface-dark sticky top-0 z-30 grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 bg-[#165249] px-4 text-white lg:hidden">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#B45309] text-xs font-bold text-white">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold leading-tight text-white">{user.name}</p>
              <p className="truncate text-[11px] text-[#E6F1EE]">{ROLE_BADGE[user.role]}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-md border border-white/30 px-3 text-xs font-semibold text-white transition-colors hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1280px] flex-1 px-5 py-6 pb-24 lg:px-7 lg:py-8 lg:pb-10">
          {children}
        </main>

        {/* Mobile Fixed Bottom Navigation Bar */}
        <nav
          aria-label="Navigasi Cepat"
          className="fixed inset-x-0 bottom-0 z-30 grid h-16 border-t border-[#CBD7D3] bg-white/95 backdrop-blur lg:hidden"
          style={{ gridTemplateColumns: `repeat(${mobileTabs.length}, minmax(0, 1fr))` }}
        >
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-[#165249]"
                    : "flex min-h-[44px] flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#485B57]"
                }
              >
                <span
                  className={
                    active
                      ? "flex h-7 w-11 items-center justify-center rounded-md bg-[#E6F1EE]"
                      : "flex h-7 w-11 items-center justify-center"
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">{item.shortLabel}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
