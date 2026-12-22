"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { SharedPill } from "@/components/motion/Primitives";

const PUBLIC_NAV_ITEMS = [
  { href: "/peta", label: "Peta" },
  { href: "/pelaporan", label: "Pelaporan" },
  { href: "/rekomendasi-ai", label: "AI Daur Ulang" },
  { href: "/faq", label: "FAQ" },
] as const;

const DASHBOARD_SHELL_PREFIXES = ["/dashboard", "/input-data", "/laporan"];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { openLogin } = useLoginModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();

  const isDashboardShell =
    Boolean(session?.user) &&
    DASHBOARD_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  // Lock body scroll when fullscreen drawer is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  if (isDashboardShell) {
    return null;
  }

  function handleBrandClick(e: React.MouseEvent<HTMLAnchorElement>) {
    setMobileOpen(false);
    if (window.scrollY > 40) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  }

  return (
    <>
      <header className="surface-dark sticky top-0 z-50 w-full bg-[#1D5C53] text-[#FFFFFF] shadow-sm">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Kiri: Brand logo / judul (klik di bawah → smooth scroll-to-top) */}
          <Link
            href="/"
            onClick={handleBrandClick}
            className="flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-tight text-[#FFFFFF] transition-opacity hover:opacity-90"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white p-1 shadow-sm">
              <Image
                src="/images/geosirkul-icon.png"
                alt=""
                width={32}
                height={32}
                priority
                className="h-7 w-7 object-contain"
              />
            </span>
            <span>GeoSirkul</span>
          </Link>

          {/* Tengah/Kanan Desktop: 4 menu + tombol Masuk terpisah */}
          <div className="hidden items-center gap-5 lg:flex">
            <nav aria-label="Navigasi utama" className="flex items-center gap-1">
              {PUBLIC_NAV_ITEMS.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href === "/pelaporan" && pathname.startsWith("/lapor-sampah")) ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "relative rounded-lg px-3.5 py-2 text-sm font-bold text-[#FFFFFF]"
                        : "relative rounded-lg px-3.5 py-2 text-sm font-medium text-[#E6F2EF] transition-colors duration-150 hover:bg-white/10 hover:text-[#86EFAC]"
                    }
                  >
                    {active && <SharedPill layoutId="nav-active-pill" className="bg-white/15" />}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="h-6 w-px bg-white/20" aria-hidden="true" />

            {status === "loading" ? (
              <div aria-hidden="true" className="h-10 w-24 rounded-lg bg-white/15" />
            ) : session?.user ? (
              <Link
                href="/dashboard"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold text-[#FFFFFF] transition-colors duration-150 hover:bg-white/20"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openLogin()}
                className="inline-flex min-h-[42px] items-center justify-center rounded-lg border border-white/30 bg-[#D97706] px-5 py-2 text-sm font-bold text-[#FFFFFF] shadow-sm transition-all duration-150 hover:bg-[#B45309] active:scale-[0.98]"
              >
                Masuk
              </button>
            )}
          </div>

          {/* Mobile: tombol Masuk berdampingan dengan hamburger */}
          <div className="flex items-center gap-2 lg:hidden">
            {session?.user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FFFFFF] transition-colors hover:bg-white/20"
              >
                <LayoutDashboard className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openLogin();
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-white/30 bg-[#D97706] px-3.5 py-1.5 text-xs font-bold text-[#FFFFFF] transition-colors duration-150 hover:bg-[#B45309] active:scale-[0.98]"
              >
                Masuk
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-[#FFFFFF] transition-colors hover:bg-white/20"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Fullscreen Overlay Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.1 } }
                : { opacity: 0, y: -10, transition: { duration: 0.18, ease: "easeInOut" } }
            }
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="surface-dark fixed inset-0 top-[68px] z-40 flex flex-col justify-between overflow-y-auto bg-[#15453E] px-6 py-6 text-[#FFFFFF] lg:hidden"
          >
            <div className="space-y-6">
              {/* Tombol Masuk / Dashboard di bagian atas drawer */}
              {session?.user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-base font-bold text-[#FFFFFF] transition-colors hover:bg-white/20"
                >
                  <LayoutDashboard className="h-5 w-5" aria-hidden="true" />
                  <span>Buka Dashboard</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openLogin();
                  }}
                  className="flex min-h-[52px] w-full items-center justify-center rounded-xl border border-white/25 bg-[#D97706] px-4 text-base font-bold text-[#FFFFFF] transition-colors hover:bg-[#B45309] active:scale-[0.99]"
                >
                  Masuk
                </button>
              )}

              <nav aria-label="Navigasi seluler">
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {PUBLIC_NAV_ITEMS.map((item) => {
                    const active =
                      pathname === item.href ||
                      (item.href === "/pelaporan" && pathname.startsWith("/lapor-sampah"));
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMobileOpen(false)}
                          className={
                            active
                              ? "flex min-h-[56px] items-center justify-between px-2 text-lg font-bold text-[#FFFFFF]"
                              : "flex min-h-[56px] items-center justify-between px-2 text-lg font-medium text-[#E6F2EF] transition-colors hover:text-[#FFFFFF]"
                          }
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span className="h-2 w-2 rounded-full bg-[#D97706]" aria-hidden="true" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <p className="pt-8 text-center text-xs text-[#E6F2EF]/80">
              GeoSirkul · Pengelolaan Sampah Kota &amp; Kabupaten Bandung
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
