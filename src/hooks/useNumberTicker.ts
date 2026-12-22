import { useEffect, useRef, useState } from 'react';

/**
 * Détecte si l'utilisateur préfère réduire les animations système.
 */
function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Anime une valeur numérique entre son ancienne et sa nouvelle cible
 * avec un easing easeOutQuart via requestAnimationFrame.
 */
export function useNumberTicker(targetValue: number, duration = 600): number {
  const safeTarget = Number.isFinite(targetValue) ? targetValue : 0;
  const [displayValue, setDisplayValue] = useState<number>(() =>
    prefersReducedMotion() ? safeTarget : safeTarget,
  );
  const currentRef = useRef<number>(safeTarget);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      currentRef.current = safeTarget;
      setDisplayValue(safeTarget);
      return;
    }

    const startValue = currentRef.current;
    const diff = safeTarget - startValue;
    if (diff === 0) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / Math.max(1, duration));
      // Courbe easeOutQuart pour un ralentissement fluide en fin d'animation
      const eased = 1 - Math.pow(1 - progress, 4);
      const next = Math.round(startValue + diff * eased);

      currentRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameRef.current = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = safeTarget;
        setDisplayValue(safeTarget);
        frameRef.current = null;
      }
    };

    frameRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [safeTarget, duration]);

  return displayValue;
}
