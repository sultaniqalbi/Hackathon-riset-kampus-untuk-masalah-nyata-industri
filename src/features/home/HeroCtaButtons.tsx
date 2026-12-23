"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { AlertTriangle, ArrowRight, Map } from "lucide-react";
import { useLoginModal } from "@/components/providers/LoginModalContext";

export function HeroCtaButtons() {
  const { data: session } = useSession();
  const { openLogin } = useLoginModal();

  return (
    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center">
      <Link
        href="/peta"
        className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D97706] px-6 text-sm font-bold text-[#1B2A28] shadow-sm hover:bg-[#C76C06] sm:w-auto"
      >
        <Map className="h-4 w-4" aria-hidden="true" />
        <span>Buka Peta</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
      <Link
        href="/lapor-sampah"
        onClick={(e) => {
          if (!session?.user) {
            e.preventDefault();
            openLogin("/lapor-sampah");
          }
        }}
        className="btn-tactile inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#1D5C53] bg-white/90 px-6 text-sm font-bold text-[#1D5C53] backdrop-blur-xs hover:bg-[#E6F2EF] sm:w-auto"
      >
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <span>Berikan Laporan</span>
      </Link>
    </div>
  );
}
