"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { SharedPill } from "@/components/motion/Primitives";
import { smoothScrollToElement, smoothScrollToTop } from "@/lib/smooth-scroll";

const PUBLIC_NAV_ITEMS = [
  { href: "/peta", label: "Peta" },
  { href: "/#tentang-kami", label: "Tentang Kami" },
  { href: "/#panduan", label: "Panduan" },
  { href: "/faq", label: "FAQ" },
] as const;

const AUTH_NAV_ITEMS = [
  { href: "/peta", label: "Peta" },
  { href: "/lapor-sampah", label: "Lapor Sampah" },
  { href: "/rekomendasi-ai", label: "AI Daur Ulang" },
  { href: "/#tentang-kami", label: "Tentang Kami" },
  { href: "/#panduan", label: "Panduan" },
  { href: "/faq", label: "FAQ" },
] as const;

const STRICT_PORTAL_PREFIXES = [
  "/dashboard",
  "/input-data",
  "/cctv",
  "/laporan",
  "/histori-truk",
  "/lapor-sampah",
  "/rekomendasi-ai",
  "/akun",
];

const DASHBOARD_SHELL_PREFIXES = [
  ...STRICT_PORTAL_PREFIXES,
  "/peta",
  "/faq",
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const { openLogin } = useLoginModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveHash("");
      return;
    }
    const sectionIds = ["tentang-kami", "panduan"];
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      if (sectionIds.includes(targetId)) {
        requestAnimationFrame(() => {
          smoothScrollToElement(targetId, 660, 72);
        });
      }
    }
    const onScroll = () => {
      const y = window.scrollY + 140;
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) current = `/#${id}`;
      }
      setActiveHash(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === "/" && href.startsWith("/#")) {
      e.preventDefault();
      const id = href.slice(2);
      setMobileOpen(false);
      smoothScrollToElement(id, 660, 72);
      window.history.replaceState(null, "", href);
    }
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  if (pathname.startsWith("/lacak-truk")) {
    return null;
  }

  const isDashboardShell =
    STRICT_PORTAL_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    (Boolean(session?.user) &&
      DASHBOARD_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix)));

  if (isDashboardShell) {
    return null;
  }

  const navItems = session?.user ? AUTH_NAV_ITEMS : PUBLIC_NAV_ITEMS;

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-[#D1DDD9] bg-[#F8F9FA]">
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={(e) => {
            if (pathname === "/" && window.scrollY > 20) {
              e.preventDefault();
              smoothScrollToTop(620);
            }
          }}
          aria-label="GeoSirkul — Beranda"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg py-1"
        >
          <Image
            src="/images/geosirkul-logo.jpg"
            alt="GeoSirkul"
            width={136}
            height={47}
            priority
            className="h-9 w-auto rounded-md object-contain"
          />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive =
              item.href === pathname ||
              (pathname === "/" && item.href === activeHash) ||
              (!item.href.startsWith("/#") && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                aria-current={isActive ? "page" : undefined}
                className={
                  isActive
                    ? "relative inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-bold text-[#1D5C53] transition-colors duration-150"
                    : "relative inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-[#1B2A28] transition-[background-color,color] duration-150 hover:bg-[#E6F2EF]/60 hover:text-[#1D5C53]"
                }
              >
                {isActive && (
                  <SharedPill layoutId="public-nav-pill" className="bg-[#E6F2EF]" />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-2 md:flex">
          {status === "loading" ? (
            <span className="inline-flex min-h-[44px] items-center px-4 text-sm font-medium text-[#4B5E5B]">
              Memuat...
            </span>
          ) : session?.user ? (
            <Link
              href="/dashboard"
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D5C53] px-4 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLogin()}
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D97706] px-5 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              Masuk
            </button>
          )}
        </div>

        {/* Mobile top-right CTA only (hamburger sits cleanly below header, scrolls with page) */}
        <div className="flex items-center gap-2 md:hidden">
          {status === "loading" ? (
            <span className="inline-flex min-h-[44px] items-center px-3 text-xs font-medium text-[#4B5E5B]">
              Memuat...
            </span>
          ) : session?.user ? (
            <Link
              href="/dashboard"
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D5C53] px-4 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLogin()}
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D97706] px-4 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              Masuk
            </button>
          )}
        </div>
      </div>
    </header>

    {/* Mobile Amber Hamburger Row — Top-Left below Navbar, scrolls naturally (tidak menimpa teks saat scroll) */}
    <div className="relative z-30 bg-[#F9FBF9] px-4 pt-3 pb-1 md:hidden">
      <button
        type="button"
        onClick={() => setMobileOpen((v) => !v)}
        aria-expanded={mobileOpen}
        aria-controls="mobile-nav-drawer"
        aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
        className="btn-tactile inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl border border-[#B45309]/25 bg-[#D97706] text-[#1B2A28] shadow-sm hover:bg-[#C76C06]"
      >
        {mobileOpen ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Menu className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </div>

    {/* Mobile floating drawer & backdrop */}
    <AnimatePresence>
      {mobileOpen && (
        <>
          <motion.div
            key="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-40 bg-[#1B2A28]/35 md:hidden"
            aria-hidden="true"
          />
          <motion.div
            key="mobile-nav-drawer"
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-[128px] right-4 left-4 z-50 overflow-hidden rounded-xl border border-[#D1DDD9] bg-white px-3 shadow-xl md:hidden"
          >
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1 py-3">
              {navItems.map((item) => {
                const isActive =
                  item.href === pathname ||
                  (!item.href.startsWith("/#") && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => {
                      setMobileOpen(false);
                      handleNavClick(e, item.href);
                    }}
                    className={
                      isActive
                        ? "flex min-h-[44px] items-center rounded-lg bg-[#E6F2EF] px-3.5 text-sm font-bold text-[#1D5C53]"
                        : "flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-medium text-[#1B2A28] hover:bg-[#E6F2EF]/60"
                    }
                  >
                    {item.label}
                  </Link>
                );
              })}
              {session?.user && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#1D5C53] px-4 text-sm font-bold text-white hover:bg-[#15453E]"
                >
                  Buka Dashboard
                </Link>
              )}
            </nav>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </>
  );
}
