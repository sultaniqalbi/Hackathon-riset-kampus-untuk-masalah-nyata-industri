"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useLoginModal } from "@/components/providers/LoginModalContext";
import { smoothScrollToElement, smoothScrollToTop } from "@/lib/smooth-scroll";

const PUBLIC_NAV_ITEMS = [
  { href: "/peta", label: "Peta" },
  { href: "/#tentang-kami", label: "Tentang Kami" },
  { href: "/#panduan", label: "Panduan" },
  { href: "/#faq-beranda", label: "FAQ" },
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
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState<string>("");
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);

  const isLanding = pathname === "/";

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // 2-state Navbar on Landing Page: transparent over hero -> solid #F8F9FA after hero sentinel
  useEffect(() => {
    if (!isLanding) {
      setIsScrolledPastHero(true);
      return;
    }

    const sentinel = document.getElementById("hero-scroll-sentinel");
    if (sentinel && typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setIsScrolledPastHero(!entry.isIntersecting && entry.boundingClientRect.top <= 72);
        },
        { rootMargin: "-68px 0px 0px 0px", threshold: 0 }
      );
      observer.observe(sentinel);
      return () => observer.disconnect();
    }

    const onFallbackScroll = () => {
      setIsScrolledPastHero(window.scrollY > 360);
    };
    onFallbackScroll();
    window.addEventListener("scroll", onFallbackScroll, { passive: true });
    return () => window.removeEventListener("scroll", onFallbackScroll);
  }, [isLanding]);

  useEffect(() => {
    if (!isLanding) {
      setActiveHash("");
      return;
    }
    const sectionIds = ["tentang-kami", "panduan", "faq-beranda"];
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
  }, [isLanding]);

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (pathname === "/" && href.startsWith("/#")) {
      e.preventDefault();
      const id = href.slice(2);
      setMobileOpen(false);
      smoothScrollToElement(id, prefersReduced ? 0 : 620, 72);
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
  const showSolidChrome = !isLanding || isScrolledPastHero || mobileOpen;

  return (
    <header
      className={`${
        isLanding ? "fixed inset-x-0 top-0" : "sticky top-0"
      } z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 ${
        showSolidChrome
          ? "border-[#D1DDD9] bg-[#F8F9FA] shadow-xs"
          : "border-transparent bg-transparent shadow-none"
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={(e) => {
            if (pathname === "/" && window.scrollY > 20) {
              e.preventDefault();
              smoothScrollToTop(prefersReduced ? 0 : 580);
            }
          }}
          aria-label="GeoSirkul — Beranda"
          className="inline-flex min-h-[44px] shrink-0 items-center py-1"
        >
          <Image
            src="/images/logo-geosirkul.png"
            alt="GeoSirkul"
            width={148}
            height={51}
            priority
            className="h-9 w-auto object-contain mix-blend-multiply sm:h-10"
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
                    ? "inline-flex min-h-[44px] items-center rounded-lg bg-[#E6F2EF] px-3.5 text-sm font-bold text-[#1D5C53] transition-[background-color,color] duration-150"
                    : "inline-flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-semibold text-[#1B2A28] transition-[background-color,color] duration-150 hover:bg-[#E6F2EF]/80 hover:text-[#1D5C53]"
                }
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA (Melingkar pill rounded-full sesuai referensi) */}
        <div className="hidden items-center gap-2 md:flex">
          {status === "loading" ? (
            <span className="inline-flex min-h-[44px] items-center px-4 text-sm font-medium text-[#4B5E5B]">
              Memuat…
            </span>
          ) : session?.user ? (
            <Link
              href="/dashboard"
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#1D5C53] px-5 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              Dashboard
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openLogin()}
              className="btn-tactile group inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-[#D97706] px-6 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              <span>Masuk</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          {!session?.user && status !== "loading" && (
            <button
              type="button"
              onClick={() => openLogin()}
              className="btn-tactile inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full bg-[#D97706] px-4 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              <span>Masuk</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-lg border border-[#D1DDD9] bg-white text-[#1B2A28] transition-colors duration-150 hover:border-[#1D5C53] hover:text-[#1D5C53]"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, height: "auto" }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: prefersReduced ? 0.08 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[#D1DDD9] bg-[#F8F9FA] px-4 md:hidden"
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
                        : "flex min-h-[44px] items-center rounded-lg px-3.5 text-sm font-semibold text-[#1B2A28] hover:bg-[#E6F2EF]/60"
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
                  className="mt-2 flex min-h-[44px] items-center justify-center rounded-full bg-[#1D5C53] px-4 text-sm font-bold text-white hover:bg-[#15453E]"
                >
                  Buka Dashboard
                </Link>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
