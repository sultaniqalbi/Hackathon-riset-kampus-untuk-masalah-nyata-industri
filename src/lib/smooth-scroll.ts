function animateScrollTo(targetY: number, durationMs = 660) {
  if (typeof window === "undefined") return;
  const startY = window.scrollY || document.documentElement.scrollTop || 0;
  const delta = targetY - startY;
  if (Math.abs(delta) <= 2) return;

  const startTime = performance.now();
  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const step = (now: number) => {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const nextY = Math.round(startY + delta * easeInOutCubic(progress));
    window.scrollTo({ top: nextY, behavior: "instant" });
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };

  window.requestAnimationFrame(step);
}

export function smoothScrollToTop(durationMs = 660) {
  animateScrollTo(0, durationMs);
}

export function smoothScrollToElement(elementId: string, durationMs = 660, offsetPx = 76) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(elementId);
  if (!el) return;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - offsetPx);
  animateScrollTo(top, durationMs);
}
