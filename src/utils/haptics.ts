/**
 * Déclenche une micro-vibration haptique discrète sur les appareils compatibles.
 * N'a aucun effet sur les navigateurs de bureau ou les appareils sans support.
 */
export function triggerHaptic(pattern: number | number[] = 10): void {
  if (typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore silencieusement les restrictions navigateur
  }
}
