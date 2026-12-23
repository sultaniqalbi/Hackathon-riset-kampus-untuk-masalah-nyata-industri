"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

export function LandingHeroParallax({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [0, 32]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-20 overflow-hidden bg-[#F9FBF9]"
    >
      {prefersReduced ? (
        <div className="relative h-full w-full">
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-right-top sm:object-center"
          />
        </div>
      ) : (
        <motion.div
          style={{ y }}
          className="relative -top-2 h-[108%] w-full will-change-transform"
        >
          <Image
            src={src}
            alt={alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-right-top sm:object-center"
          />
        </motion.div>
      )}
    </div>
  );
}
