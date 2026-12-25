"use client";

import { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { HelpCircle, Home, Map, Phone, RotateCcw, RefreshCw } from "lucide-react";

interface PhysicsBody {
  id: string;
  kind: "digit" | "capsule";
  label?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  angle: number;
  va: number;
  color: string;
  highlight: string;
  mass: number;
}

const GEO_PALETTE: Array<{ color: string; highlight: string }> = [
  { color: "#1D5C53", highlight: "#34D399" },
  { color: "#D97706", highlight: "#FCD34D" },
  { color: "#15453E", highlight: "#6EE7B7" },
  { color: "#B45309", highlight: "#FDE68A" },
  { color: "#0F766E", highlight: "#5EEAD4" },
  { color: "#1B2A28", highlight: "#4B5E5B" },
];

function createInitialBodies(width: number, height: number): PhysicsBody[] {
  const safeW = Math.max(width, 280);
  const safeH = Math.max(height, 250);
  const digitRadius = Math.min(Math.max(safeW * 0.088, 34), 52);
  const centerX = safeW / 2;
  const spread = digitRadius * 2.35;

  const digits: PhysicsBody[] = [
    {
      id: "d-4a",
      kind: "digit",
      label: "4",
      x: centerX - spread,
      y: safeH * 0.34,
      vx: -28,
      vy: 0,
      r: digitRadius,
      angle: -0.08,
      va: 0.38,
      color: "#1D5C53",
      highlight: "#6EE7B7",
      mass: 3.0,
    },
    {
      id: "d-0",
      kind: "digit",
      label: "0",
      x: centerX,
      y: safeH * 0.26,
      vx: 15,
      vy: -18,
      r: digitRadius * 1.04,
      angle: 0.06,
      va: -0.3,
      color: "#1B2A28",
      highlight: "#4B5E5B",
      mass: 3.2,
    },
    {
      id: "d-4b",
      kind: "digit",
      label: "4",
      x: centerX + spread,
      y: safeH * 0.36,
      vx: 25,
      vy: 10,
      r: digitRadius,
      angle: 0.1,
      va: -0.45,
      color: "#D97706",
      highlight: "#FDE68A",
      mass: 3.0,
    },
  ];

  const capRadius = Math.min(Math.max(safeW * 0.032, 14), 20);
  const capCount = safeW < 480 ? 7 : 10;
  const capsules: PhysicsBody[] = [];

  for (let i = 0; i < capCount; i++) {
    const pal = GEO_PALETTE[i % GEO_PALETTE.length];
    const colFrac = (i + 1) / (capCount + 1);
    capsules.push({
      id: `cap-${i}`,
      kind: "capsule",
      x: safeW * (0.1 + colFrac * 0.8),
      y: safeH * (0.55 + (i % 3) * 0.12),
      vx: (Math.random() - 0.5) * 90,
      vy: (Math.random() - 0.5) * 40,
      r: capRadius,
      angle: (Math.random() - 0.5) * 0.6,
      va: (Math.random() - 0.5) * 1.8,
      color: pal.color,
      highlight: pal.highlight,
      mass: 1.0,
    });
  }

  return [...digits, ...capsules];
}

export default function NotFoundPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const bodiesRef = useRef<PhysicsBody[]>([]);
  const sizeRef = useRef<{ width: number; height: number }>({ width: 640, height: 320 });
  const dragRef = useRef<{
    bodyId: string | null;
    pointerId: number | null;
    offsetX: number;
    offsetY: number;
    lastTime: number;
  }>({
    bodyId: null,
    pointerId: null,
    offsetX: 0,
    offsetY: 0,
    lastTime: 0,
  });

  const handleShake = useCallback(() => {
    bodiesRef.current.forEach((b) => {
      b.vx += (Math.random() - 0.5) * 520;
      b.vy -= 360 + Math.random() * 250;
      b.va += (Math.random() - 0.5) * 6;
    });
  }, []);

  const handleReset = useCallback(() => {
    const { width, height } = sizeRef.current;
    bodiesRef.current = createInitialBodies(width, height);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(250, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const wasEmpty = bodiesRef.current.length === 0;
      sizeRef.current = { width, height };
      if (wasEmpty) {
        bodiesRef.current = createInitialBodies(width, height);
      } else {
        bodiesRef.current.forEach((b) => {
          b.x = Math.min(width - b.r - 8, Math.max(b.r + 8, b.x));
          b.y = Math.min(height - b.r - 8, Math.max(b.r + 8, b.y));
        });
      }
    };

    syncSize();
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(container);

    let rafId = 0;
    let lastTs = performance.now();

    const drawBackground = (w: number, h: number) => {
      ctx.clearRect(0, 0, w, h);
      const pad = 12;
      ctx.save();
      ctx.strokeStyle = "rgba(209, 221, 217, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 16);
      ctx.stroke();

      // Subtle GIS coordinate grid lines
      const cols = w < 460 ? 5 : 7;
      ctx.strokeStyle = "rgba(29, 92, 83, 0.08)";
      ctx.lineWidth = 1;
      for (let i = 1; i <= cols; i++) {
        const gx = (w / (cols + 1)) * i;
        ctx.beginPath();
        ctx.moveTo(gx, pad + 3);
        ctx.lineTo(gx, h - pad - 3);
        ctx.stroke();
      }
      for (let j = 1; j <= 3; j++) {
        const gy = (h / 4) * j;
        ctx.beginPath();
        ctx.moveTo(pad + 3, gy);
        ctx.lineTo(w - pad - 3, gy);
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawBody = (b: PhysicsBody) => {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.angle);
      ctx.shadowColor = "rgba(27, 42, 40, 0.14)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;

      if (b.kind === "digit") {
        const grad = ctx.createRadialGradient(-b.r * 0.3, -b.r * 0.3, b.r * 0.12, 0, 0, b.r);
        grad.addColorStop(0, b.highlight);
        grad.addColorStop(0.5, b.color);
        grad.addColorStop(1, b.color);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowColor = "transparent";
        ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, b.r - 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.font = `800 ${Math.round(b.r * 1.1)}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.label || "", 0, 2);
      } else {
        const w = b.r * 1.35;
        const h = b.r * 0.85;
        const grad = ctx.createLinearGradient(0, -h, 0, h);
        grad.addColorStop(0, b.highlight);
        grad.addColorStop(0.55, b.color);
        grad.addColorStop(1, b.color);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.roundRect(-w, -h, w * 2, h * 2, h);
        ctx.fill();

        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
        ctx.beginPath();
        ctx.ellipse(-w * 0.15, -h * 0.35, w * 0.42, h * 0.18, -0.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const stepPhysics = (dt: number) => {
      const { width, height } = sizeRef.current;
      const bodies = bodiesRef.current;
      const gravity = 760;
      const damping = 0.994;
      const restitution = 0.68;
      const pad = 14;

      for (const b of bodies) {
        if (dragRef.current.bodyId === b.id) continue;
        b.vy += gravity * dt;
        b.vx *= damping;
        b.vy *= damping;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.angle += b.va * dt;
        b.va *= 0.985;

        if (b.x - b.r < pad) {
          b.x = pad + b.r;
          b.vx = Math.abs(b.vx) * restitution;
          b.va += b.vy * 0.002;
        } else if (b.x + b.r > width - pad) {
          b.x = width - pad - b.r;
          b.vx = -Math.abs(b.vx) * restitution;
          b.va -= b.vy * 0.002;
        }

        if (b.y - b.r < pad) {
          b.y = pad + b.r;
          b.vy = Math.abs(b.vy) * restitution;
        } else if (b.y + b.r > height - pad) {
          b.y = height - pad - b.r;
          b.vy = -Math.abs(b.vy) * restitution;
          b.vx *= 0.92;
          b.va = b.vx / Math.max(b.r, 12);
          if (Math.abs(b.vy) < 18) b.vy = 0;
        }
      }

      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distSq = dx * dx + dy * dy;
          const minDist = a.r + b.r + 2;

          if (distSq > 0.0001 && distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq);
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = minDist - dist;

            const invA = dragRef.current.bodyId === a.id ? 0 : 1 / a.mass;
            const invB = dragRef.current.bodyId === b.id ? 0 : 1 / b.mass;
            const invSum = invA + invB;
            if (invSum === 0) continue;

            a.x -= nx * overlap * (invA / invSum);
            a.y -= ny * overlap * (invA / invSum);
            b.x += nx * overlap * (invB / invSum);
            b.y += ny * overlap * (invB / invSum);

            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            if (velAlongNormal > 0) continue;

            const impulse = (-(1 + restitution) * velAlongNormal) / invSum;
            a.vx -= impulse * nx * invA;
            a.vy -= impulse * ny * invA;
            b.vx += impulse * nx * invB;
            b.vy += impulse * ny * invB;
          }
        }
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.033);
      lastTs = now;
      stepPhysics(dt);
      const { width, height } = sizeRef.current;
      drawBackground(width, height);
      for (const b of bodiesRef.current) {
        drawBody(b);
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  const getPointerCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getPointerCoords(e);
    const bodies = bodiesRef.current;
    for (let i = bodies.length - 1; i >= 0; i--) {
      const b = bodies[i];
      const dx = x - b.x;
      const dy = y - b.y;
      if (dx * dx + dy * dy <= (b.r + 10) * (b.r + 10)) {
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
          bodyId: b.id,
          pointerId: e.pointerId,
          offsetX: b.x - x,
          offsetY: b.y - y,
          lastTime: performance.now(),
        };
        b.vx = 0;
        b.vy = 0;
        b.va = 0;
        return;
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.bodyId || dragRef.current.pointerId !== e.pointerId) return;
    const body = bodiesRef.current.find((b) => b.id === dragRef.current.bodyId);
    if (!body) return;

    const { x, y } = getPointerCoords(e);
    const now = performance.now();
    const dt = Math.max((now - dragRef.current.lastTime) / 1000, 0.008);
    const { width, height } = sizeRef.current;

    const nextX = Math.min(width - body.r - 14, Math.max(body.r + 14, x + dragRef.current.offsetX));
    const nextY = Math.min(height - body.r - 14, Math.max(body.r + 14, y + dragRef.current.offsetY));

    body.vx = Math.max(-900, Math.min(900, (nextX - body.x) / dt));
    body.vy = Math.max(-900, Math.min(900, (nextY - body.y) / dt));
    body.x = nextX;
    body.y = nextY;
    dragRef.current.lastTime = now;
  };

  const handlePointerRelease = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.pointerId === e.pointerId) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
      dragRef.current.bodyId = null;
      dragRef.current.pointerId = null;
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <div className="enter-soft overflow-hidden rounded-3xl border border-[#D1DDD9] bg-white shadow-[0_12px_36px_rgba(27,42,40,0.06)]">
        <div className="h-1.5 w-full bg-gradient-to-r from-[#1D5C53] via-[#D97706] to-[#F59E0B]" />
        <div className="space-y-6 p-5 sm:p-7">
          {/* Interactive 404 Physics Canvas */}
          <div
            ref={containerRef}
            className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-[#D1DDD9] bg-[#F9FBF9] select-none sm:h-[330px]"
          >
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              className="block h-full w-full cursor-grab active:cursor-grabbing"
              style={{ touchAction: "none" }}
              aria-label="Kanvas Interaktif 404 GeoSirkul"
            />

            <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={handleShake}
                className="btn-tactile flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#D1DDD9] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#1D5C53] hover:border-[#1D5C53]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#B45309]" aria-hidden="true" />
                <span>Kocok</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="btn-tactile flex h-[44px] w-[44px] items-center justify-center rounded-lg border border-[#D1DDD9] bg-white text-[#4B5E5B] hover:text-[#1B2A28]"
                title="Reset Posisi"
                aria-label="Reset Posisi Objek"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-2.5 left-1/2 w-[calc(100%-1.5rem)] max-w-max -translate-x-1/2 rounded-md border border-[#D1DDD9] bg-white px-3 py-1 text-center text-[10px] font-bold text-[#4B5E5B] sm:px-3.5 sm:text-[11px]">
              Tarik atau lempar bola 4-0-4 &amp; kapsul geospasial di atas
            </div>
          </div>

          <div className="mx-auto max-w-xl space-y-2 px-1 text-center">
            <h1 className="text-balance text-2xl font-extrabold tracking-tight text-[#1B2A28] sm:text-3xl">
              Halaman Tidak Ditemukan
            </h1>
            <p className="text-sm leading-relaxed font-medium text-[#4B5E5B]">
              Alamat halaman yang Anda buka tidak terdaftar atau telah dipindahkan dari peta layanan
              GeoSirkul. Pilih salah satu menu resmi di bawah ini.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#D97706] px-6 py-3 text-sm font-bold text-[#1B2A28] hover:bg-[#C76C06]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Kembali ke Beranda</span>
            </Link>

            <Link
              href="/peta"
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-[#1D5C53] px-5 py-3 text-sm font-bold text-white hover:bg-[#15453E]"
            >
              <Map className="h-4 w-4" aria-hidden="true" />
              <span>Buka Peta Geospasial</span>
            </Link>

            <Link
              href="/faq"
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#D1DDD9] bg-[#F9FBF9] px-5 py-3 text-sm font-bold text-[#1B2A28] hover:border-[#1D5C53]"
            >
              <HelpCircle className="h-4 w-4 text-[#1D5C53]" aria-hidden="true" />
              <span>Pusat FAQ</span>
            </Link>

            <a
              href="https://wa.me/6281200001001"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-tactile inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-[#1D5C53]/30 bg-[#E6F2EF] px-5 py-3 text-sm font-bold text-[#1D5C53] hover:bg-[#D1DDD9]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>Chat Admin</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
