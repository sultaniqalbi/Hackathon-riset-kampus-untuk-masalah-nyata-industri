export function smoothScrollToTop(durationMs = 680) {
  if (typeof window === "undefined") return;
  const startY = window.scrollY || document.documentElement.scrollTop || 0;
  if (startY <= 0) return;

  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const nextY = Math.round(startY * (1 - easeInOutCubic(progress)));
    window.scrollTo(0, nextY);
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };

  window.requestAnimationFrame(step);
}
