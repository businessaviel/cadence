export const HAPTIC_PATTERNS = {
  check: 10,
  badge: [10, 50, 10],
  milestone: [20, 30, 20],
  error: [5, 20, 5],
  swipe: 5,
} as const;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Déclenche une micro-vibration haptique discrète sur les appareils compatibles.
 * Respecte prefers-reduced-motion et n'a aucun effet sans navigator.vibrate.
 */
export function triggerHaptic(pattern: number | readonly number[] = 10): void {
  if (prefersReducedMotion()) return;
  if (typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(Array.isArray(pattern) ? [...pattern] : (pattern as number));
  } catch {
    // Ignore silencieusement les restrictions navigateur
  }
}
