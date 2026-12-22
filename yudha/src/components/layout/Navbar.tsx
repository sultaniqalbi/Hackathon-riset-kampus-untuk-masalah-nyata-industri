"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { EASE_STANDARD, SharedPill } from "@/components/motion/Primitives";
import { BrandMark } from "@/components/ui/BrandMark";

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
  const [scrolled, setScrolled] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const prefersReduced = useReducedMotion();

  const isDashboardShell =
    Boolean(session?.user) &&
    DASHBOARD_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  // Scroll-aware glass elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock body scroll when mobile menu is open & restore focus to trigger on close
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        requestAnimationFrame(() => menuBtnRef.current?.focus());
      }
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

  function closeMobileMenu() {
    setMobileOpen(false);
    requestAnimationFrame(() => menuBtnRef.current?.focus());
  }

  function handleBrandClick(e: React.MouseEvent<HTMLAnchorElement>) {
    setMobileOpen(false);
    if (pathname === "/" && window.scrollY > 40) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? "auto" : "smooth",
      });
    }
  }

  return (
    <>
      <header
        className={`sticky top-0 z-50 w-full border-b backdrop-blur-md transition-[background-color,box-shadow,border-color] duration-200 ${
          scrolled
            ? "border-[#CBD7D3] bg-white/96 shadow-sm"
            : "border-[#CBD7D3]/80 bg-white/90"
        }`}
      >
        <div className="mx-auto grid min-h-[64px] max-w-[1280px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-8">
            <Link
              href="/"
              onClick={handleBrandClick}
              aria-label="Beranda GeoSirkul"
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-md py-1 transition-opacity duration-150 hover:opacity-85"
            >
              <BrandMark variant="onLight" className="h-8 w-auto sm:h-9" />
            </Link>

            <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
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
                        ? "relative inline-flex min-h-[44px] items-center rounded-md px-3.5 py-2 text-sm font-semibold text-[#165249]"
                        : "relative inline-flex min-h-[44px] items-center rounded-md px-3.5 py-2 text-sm font-medium text-[#485B57] transition-colors duration-150 hover:bg-[#F6F8F6] hover:text-[#142220]"
                    }
                  >
                    {active && <SharedPill layoutId="nav-active-pill" className="bg-[#E6F1EE]" />}
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Kanan Desktop */}
          <div className="hidden items-center gap-3 lg:flex">
            {status === "loading" ? (
              <div aria-hidden="true" className="skeleton-shimmer h-11 w-24 rounded-md bg-[#E6F1EE]" />
            ) : session?.user ? (
              <Link
                href="/dashboard"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#165249] bg-[#165249] px-4 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98]"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => openLogin()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B45309] px-5 py-2 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
              >
                Masuk
              </button>
            )}
          </div>

          {/* Kanan Mobile (aman di 320 px, target sentuh >= 44px) */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            {session?.user ? (
              <Link
                href="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md bg-[#165249] px-3 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98]"
              >
                <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openLogin();
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-[#B45309] px-3.5 py-2 text-xs font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
              >
                Masuk
              </button>
            )}

            <button
              ref={menuBtnRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-[#CBD7D3] bg-white text-[#142220] transition-[transform,background-color,border-color] duration-100 hover:border-[#165249] hover:bg-[#E6F1EE] active:scale-[0.96]"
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

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            key="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReduced ? 0.05 : 0.2, ease: EASE_STANDARD }}
            className="fixed inset-0 top-[64px] z-40 flex flex-col justify-between overflow-y-auto overscroll-contain bg-white px-5 py-6 text-[#142220] lg:hidden"
          >
            <div className="space-y-6">
              {session?.user ? (
                <Link
                  href="/dashboard"
                  onClick={closeMobileMenu}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-md bg-[#165249] px-4 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#0F3E37] active:scale-[0.98]"
                >
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  <span>Buka Dashboard</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openLogin();
                  }}
                  className="flex min-h-[48px] w-full items-center justify-center rounded-md bg-[#B45309] px-4 text-sm font-semibold text-white transition-[transform,background-color] duration-100 hover:bg-[#92400E] active:scale-[0.98]"
                >
                  Masuk ke Akun
                </button>
              )}

              <nav aria-label="Navigasi seluler">
                <ul className="divide-y divide-[#CBD7D3] border-y border-[#CBD7D3]">
                  {PUBLIC_NAV_ITEMS.map((item) => {
                    const active =
                      pathname === item.href ||
                      (item.href === "/pelaporan" && pathname.startsWith("/lapor-sampah"));
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={
                            active
                              ? "flex min-h-[54px] items-center justify-between px-1 text-base font-bold text-[#165249]"
                              : "flex min-h-[54px] items-center justify-between px-1 text-base font-medium text-[#142220] transition-colors hover:text-[#165249]"
                          }
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span className="rounded-md bg-[#E6F1EE] px-2 py-0.5 text-xs font-semibold text-[#165249]">
                              Aktif
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>

            <div className="border-t border-[#CBD7D3] pt-5 text-xs text-[#485B57]">
              <p className="font-semibold text-[#142220]" translate="no">
                GeoSirkul
              </p>
              <p className="mt-1">
                Sistem informasi geospasial pengelolaan sampah Kota dan Kabupaten Bandung.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
