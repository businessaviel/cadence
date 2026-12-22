import { useEffect, useRef, useState } from 'react';

const SCRAMBLE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const FRAME_INTERVAL_MS = 40;
const MAX_SCRAMBLE_LENGTH = 40;
const MAX_DURATION_MS = 400;
const ARABIC_PATTERN = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isRtlContext(text: string): boolean {
  if (typeof document !== 'undefined' && document.documentElement.dir === 'rtl') {
    return true;
  }
  return ARABIC_PATTERN.test(text);
}

/**
 * Anime l'apparition d'un texte court par effet de déchiffrement rapide et neutre.
 * Désactivé automatiquement pour le RTL (arabe), les textes > 40 caractères
 * et lorsque prefers-reduced-motion est actif.
 */
export function useTextScramble(
  text: string,
  duration?: number,
  enabled = true,
): string {
  const [output, setOutput] = useState<string>(text);
  const hasPlayedRef = useRef<boolean>(false);
  const textRef = useRef<string>(text);
  textRef.current = text;

  useEffect(() => {
    if (!enabled) return;

    const shouldSkip =
      hasPlayedRef.current ||
      !text ||
      text.length > MAX_SCRAMBLE_LENGTH ||
      prefersReducedMotion() ||
      isRtlContext(text);

    if (shouldSkip) {
      hasPlayedRef.current = true;
      setOutput(text);
      return;
    }

    const computedDuration = Math.min(
      MAX_DURATION_MS,
      duration !== undefined
        ? Math.min(duration, MAX_DURATION_MS)
        : 50 + text.length * 15,
    );

    const target = textRef.current;
    const length = target.length;
    const startTime = performance.now();
    let lastFrameTime = 0;
    let frameId = 0;
    let active = true;

    const tick = (now: number) => {
      if (!active) return;
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / Math.max(1, computedDuration));

      if (now - lastFrameTime >= FRAME_INTERVAL_MS || progress >= 1) {
        lastFrameTime = now;
        const revealedCount = Math.floor(progress * length);
        let next = '';

        for (let i = 0; i < length; i += 1) {
          const char = target[i];
          if (i < revealedCount || char === ' ') {
            next += char;
          } else {
            const randomIndex = Math.floor(
              Math.random() * SCRAMBLE_CHARS.length,
            );
            next += SCRAMBLE_CHARS[randomIndex];
          }
        }

        setOutput(progress >= 1 ? textRef.current : next);
      }

      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      } else {
        hasPlayedRef.current = true;
        setOutput(textRef.current);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      active = false;
      if (frameId) window.cancelAnimationFrame(frameId);
      hasPlayedRef.current = true;
      setOutput(textRef.current);
    };
  }, [duration, enabled, text]);

  return output;
}
