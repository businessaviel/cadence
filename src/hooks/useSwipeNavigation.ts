import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { HAPTIC_PATTERNS, triggerHaptic } from '../utils/haptics';

export const APP_SWIPE_ROUTES = ['/app', '/stats', '/settings'] as const;
export type AppSwipeRoute = (typeof APP_SWIPE_ROUTES)[number];
export type SwipeDirection = 'next' | 'prev';

interface UseSwipeNavigationOptions {
  /** Route courante (/app, /stats ou /settings). */
  currentPath: string;
  /** Callback déclenché lorsqu'un swipe valide change de page. */
  onNavigate: (nextPath: AppSwipeRoute, direction: SwipeDirection) => void;
  /** Désactive le swipe (ex: modale ouverte, desktop). */
  enabled?: boolean;
  /** Distance horizontale minimale en px pour déclencher le changement de page. */
  threshold?: number;
  /** Vitesse minimale en px/ms pour éviter les faux positifs. */
  minVelocity?: number;
}

interface UseSwipeNavigationResult<T extends HTMLElement> {
  ref: (node: T | null) => void;
  dragOffsetX: number;
  isDragging: boolean;
  swipeProgress: number;
  containerStyle: CSSProperties;
}

const MOBILE_BREAKPOINT = 780;

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function shouldIgnoreTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest('input, textarea, select, [data-swipe-ignore="true"]')) {
    return true;
  }
  return false;
}

/**
 * Hook de navigation tactile par swipe horizontal entre /app, /stats et /settings
 * (mobile uniquement < 780px), inspiré des transitions Instagram / WhatsApp.
 *
 * - Swipe gauche → page suivante ; swipe droite → page précédente (inversé automatiquement en RTL)
 * - Cycle /app → /stats → /settings → /app
 * - Résistance élastique aux extrémités lors du glissement
 * - Verrouillage directionnel pour préserver le scroll vertical et le swipe-to-delete des habitudes
 */
export function useSwipeNavigation<T extends HTMLElement = HTMLDivElement>({
  currentPath,
  onNavigate,
  enabled = true,
  threshold = 80,
  minVelocity = 0.3,
}: UseSwipeNavigationOptions): UseSwipeNavigationResult<T> {
  const [element, setElement] = useState<T | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startTimeRef = useRef(0);
  const deltaXRef = useRef(0);
  const directionLockRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const startedInsideHabitCardRef = useRef(false);

  const currentPathRef = useRef(currentPath);
  currentPathRef.current = currentPath;
  const onNavigateRef = useRef(onNavigate);
  onNavigateRef.current = onNavigate;

  const ref = useCallback((node: T | null) => {
    setElement(node);
  }, []);

  useEffect(() => {
    if (!element || !enabled) return;

    const reset = () => {
      deltaXRef.current = 0;
      directionLockRef.current = 'none';
      startedInsideHabitCardRef.current = false;
      setIsDragging(false);
      setDragOffsetX(0);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      if (typeof window !== 'undefined' && window.innerWidth >= MOBILE_BREAKPOINT) {
        return;
      }
      if (isReducedMotionPreferred()) return;
      if (document.documentElement.dataset.habitSwiping === '1') return;
      if (shouldIgnoreTarget(event.target)) return;

      const touch = event.touches[0];
      startXRef.current = touch.clientX;
      startYRef.current = touch.clientY;
      startTimeRef.current = performance.now();
      deltaXRef.current = 0;
      directionLockRef.current = 'none';
      startedInsideHabitCardRef.current =
        event.target instanceof Element &&
        Boolean(event.target.closest('[data-habit-card="true"]'));
      setIsDragging(true);
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      if (directionLockRef.current === 'vertical') return;
      if (isReducedMotionPreferred()) return;
      if (document.documentElement.dataset.habitSwiping === '1') {
        reset();
        return;
      }

      const touch = event.touches[0];
      const deltaX = touch.clientX - startXRef.current;
      const deltaY = touch.clientY - startYRef.current;

      if (directionLockRef.current === 'none') {
        if (Math.abs(deltaX) < 10 && Math.abs(deltaY) < 10) return;

        // Laisse priorité absolue au scroll vertical
        if (Math.abs(deltaY) >= Math.abs(deltaX)) {
          directionLockRef.current = 'vertical';
          setIsDragging(false);
          setDragOffsetX(0);
          return;
        }

        // Laisse priorité au swipe-to-delete (glissement gauche sur une HabitCard)
        if (startedInsideHabitCardRef.current && deltaX < 0) {
          directionLockRef.current = 'vertical';
          setIsDragging(false);
          setDragOffsetX(0);
          return;
        }

        directionLockRef.current = 'horizontal';
      }

      const activeIdx = APP_SWIPE_ROUTES.indexOf(
        currentPathRef.current as AppSwipeRoute,
      );
      if (activeIdx === -1) return;

      const isRtl = document.documentElement.dir === 'rtl';
      // En LTR : deltaX < 0 = page suivante ; en RTL : deltaX > 0 = page suivante
      const goingNext = isRtl ? deltaX > 0 : deltaX < 0;
      const atBoundary =
        (activeIdx === 0 && !goingNext) ||
        (activeIdx === APP_SWIPE_ROUTES.length - 1 && goingNext);

      // Résistance élastique renforcée aux bornes (/app ← et → /settings)
      const factor = atBoundary ? 0.18 : 0.34;
      const maxOffset = atBoundary ? 42 : 76;
      const damped = Math.max(-maxOffset, Math.min(maxOffset, deltaX * factor));

      deltaXRef.current = deltaX;
      setDragOffsetX(damped);
    };

    const handleTouchEnd = () => {
      if (
        directionLockRef.current !== 'horizontal' ||
        isReducedMotionPreferred() ||
        document.documentElement.dataset.habitSwiping === '1'
      ) {
        reset();
        return;
      }

      const rawDeltaX = deltaXRef.current;
      const elapsed = Math.max(1, performance.now() - startTimeRef.current);
      const velocity = Math.abs(rawDeltaX) / elapsed;
      const activeIdx = APP_SWIPE_ROUTES.indexOf(
        currentPathRef.current as AppSwipeRoute,
      );

      reset();

      if (activeIdx === -1) return;
      if (Math.abs(rawDeltaX) < threshold || velocity < minVelocity) return;

      const isRtl = document.documentElement.dir === 'rtl';
      const direction: SwipeDirection = isRtl
        ? rawDeltaX > 0
          ? 'next'
          : 'prev'
        : rawDeltaX < 0
          ? 'next'
          : 'prev';

      const nextIndex =
        direction === 'next'
          ? (activeIdx + 1) % APP_SWIPE_ROUTES.length
          : (activeIdx - 1 + APP_SWIPE_ROUTES.length) % APP_SWIPE_ROUTES.length;

      triggerHaptic(HAPTIC_PATTERNS.swipe);
      onNavigateRef.current(APP_SWIPE_ROUTES[nextIndex], direction);
    };

    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: true });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });
    element.addEventListener('touchcancel', reset, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', reset);
    };
  }, [element, enabled, threshold, minVelocity]);

  const activeIdx = APP_SWIPE_ROUTES.indexOf(currentPath as AppSwipeRoute);
  const swipeProgress =
    activeIdx >= 0 ? (activeIdx + 1) / APP_SWIPE_ROUTES.length : 1 / 3;

  const reduced = isReducedMotionPreferred();
  const containerStyle: CSSProperties =
    dragOffsetX !== 0 && !reduced
      ? {
          transform: `translate3d(${dragOffsetX.toFixed(1)}px, 0, 0)`,
          transition: isDragging
            ? 'none'
            : 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        }
      : isDragging || reduced
        ? {}
        : {
            transition: 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)',
          };

  return {
    ref,
    dragOffsetX,
    isDragging,
    swipeProgress,
    containerStyle,
  };
}
