"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, ArrowUpRight, MapPin } from "lucide-react";

const ALERTS = [
  {
    title: "Indikasi tumpukan sampah di bantaran Cikapundung",
    location: "Kota Bandung · 120 m dari jembatan",
    pct: "92%",
    time: "Baru saja",
  },
  {
    title: "Kapasitas TPS Pasar Sederhana mendekati penuh",
    location: "Kec. Sukajadi, Kota Bandung",
    pct: "93%",
    time: "2 menit lalu",
  },
  {
    title: "Laporan sampah plastik di saluran Citarum",
    location: "Dayeuhkolot, Kab. Bandung",
    pct: "84%",
    time: "5 menit lalu",
  },
];

export function LiveAlertMapPreview() {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const first = window.setTimeout(() => setVisible(true), prefersReduced ? 100 : 1200);
    const cycle = window.setInterval(() => {
      setVisible(false);
      window.setTimeout(() => {
        setIndex((i) => (i + 1) % ALERTS.length);
        setVisible(true);
      }, 350);
    }, 5200);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(cycle);
    };
  }, [prefersReduced]);

  const current = ALERTS[index];

  return (
    <div className="surface-dark relative flex min-h-[420px] flex-col justify-between overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#15453E] p-6 shadow-sm sm:p-8 lg:min-h-[480px]">
      <svg
        role="img"
        aria-label="Peta Kota Bandung dan Kabupaten Bandung dengan notifikasi indikasi sampah"
        viewBox="0 0 840 420"
        className="h-auto w-full flex-1"
      >
        {/* Garis kontur topografi halus */}
        <g fill="none" stroke="#E6F2EF" strokeOpacity="0.12" strokeWidth="1.2">
          <path d="M16 68 Q220 28 420 74 T824 52" />
          <path d="M16 144 Q240 100 445 148 T824 124" />
          <path d="M16 226 Q265 174 470 220 T824 194" />
          <path d="M16 306 Q230 266 465 312 T824 284" />
          <path d="M16 376 Q250 342 490 388 T824 352" />
        </g>

        {/* Batas Kabupaten Bandung */}
        <path
          d="M120 278 L210 116 L430 74 L690 124 L735 280 L600 374 L270 380 Z"
          fill="#2E6F8E"
          fillOpacity="0.24"
          stroke="#E6F2EF"
          strokeOpacity="0.55"
          strokeWidth="2"
          strokeDasharray="7 5"
        />

        {/* Batas Kota Bandung */}
        <path
          d="M296 154 L496 140 L560 228 L468 282 L308 260 Z"
          fill="#1D5C53"
          fillOpacity="0.78"
          stroke="#E6F2EF"
          strokeWidth="2.5"
        />

        {/* Titik TPS & TPA bersih */}
        <circle cx="404" cy="202" r="7" fill="#E6F2EF" stroke="#15453E" strokeWidth="2.5" />
        <circle cx="476" cy="192" r="8" fill="#D97706" stroke="#15453E" strokeWidth="2.5" />
        <circle cx="442" cy="242" r="6" fill="#E6F2EF" stroke="#15453E" strokeWidth="2" />
        <circle cx="362" cy="312" r="6" fill="#E6F2EF" stroke="#15453E" strokeWidth="2" />
        <circle cx="588" cy="284" r="7" fill="#D97706" stroke="#15453E" strokeWidth="2" />

        {/* Label wilayah murni */}
        <text x="424" y="176" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="700">
          Kota Bandung
        </text>
        <text x="580" y="338" textAnchor="middle" fill="#E6F2EF" fontSize="14" fontWeight="600">
          Kabupaten Bandung
        </text>
      </svg>

      {/* Pop-up notifikasi indikasi sampah muncul otomatis (klik -> /peta) */}
      <AnimatePresence mode="wait">
        {visible && (
          <motion.div
            key={index}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReduced
                ? { opacity: 0, transition: { duration: 0.12 } }
                : { opacity: 0, y: 10, scale: 0.97, transition: { duration: 0.2 } }
            }
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-4 bottom-4 left-4 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[340px]"
          >
            <Link
              href="/peta?tab=liar"
              className="group flex items-start gap-3 rounded-xl border border-[#D1DDD9] bg-[#FFFFFF] p-4 text-[#1B2A28] shadow-xl transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.99]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="text-[#B91C1C]">Indikasi Sampah · {current.pct}</span>
                  <span className="text-[#4B5E5B]">{current.time}</span>
                </div>
                <p className="mt-1 text-sm font-bold leading-snug text-[#1B2A28] group-hover:text-[#1D5C53]">
                  {current.title}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-[#4B5E5B]">
                  <span className="inline-flex items-center gap-1 truncate">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#1D5C53]" aria-hidden="true" />
                    <span className="truncate">{current.location}</span>
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0 text-[#1D5C53] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
