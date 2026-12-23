import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { HAPTIC_PATTERNS, triggerHaptic } from '../utils/haptics';

interface UseSwipeToDeleteOptions {
  /** Action déclenchée au relâchement lorsque le glissement dépasse le seuil. */
  onDelete: () => void;
  /** Distance minimale en pixels vers la gauche pour valider la suppression. */
  threshold?: number;
}

interface UseSwipeToDeleteResult<T extends HTMLElement> {
  ref: (node: T | null) => void;
  /** Décalage horizontal courant (négatif vers la gauche). */
  offsetX: number;
  /** Vrai pendant que le doigt glisse activement. */
  isSwiping: boolean;
  /** Vrai lorsque le seuil de suppression est franchi. */
  isArmed: boolean;
  /** Styles CSS à appliquer sur la carte déplaçable. */
  cardStyle: CSSProperties;
}

/**
 * Détecte un glissement tactile horizontal vers la gauche (mobile uniquement)
 * pour révéler l'action de suppression et déclencher la modale de confirmation.
 */
export function useSwipeToDelete<T extends HTMLElement = HTMLDivElement>({
  onDelete,
  threshold = 80,
}: UseSwipeToDeleteOptions): UseSwipeToDeleteResult<T> {
  const nodeRef = useRef<T | null>(null);
  const startXRef = useRef<number>(0);
  const startYRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const directionRef = useRef<'none' | 'horizontal' | 'vertical'>('none');
  const armedRef = useRef<boolean>(false);
  const onDeleteRef = useRef(onDelete);
  onDeleteRef.current = onDelete;

  const [offsetX, setOffsetX] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [isArmed, setIsArmed] = useState(false);
  const [element, setElement] = useState<T | null>(null);

  const ref = useCallback((node: T | null) => {
    nodeRef.current = node;
    setElement(node);
  }, []);

  useEffect(() => {
    if (!element) return;

    const resetSwipe = () => {
      offsetRef.current = 0;
      armedRef.current = false;
      directionRef.current = 'none';
      if (typeof document !== 'undefined') {
        delete document.documentElement.dataset.habitSwiping;
      }
      setIsSwiping(false);
      setIsArmed(false);
      setOffsetX(0);
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      startXRef.current = touch.clientX;
      startYRef.current = touch.clientY;
      offsetRef.current = 0;
      armedRef.current = false;
      directionRef.current = 'none';
      setIsSwiping(true);
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      const deltaX = touch.clientX - startXRef.current;
      const deltaY = touch.clientY - startYRef.current;

      // Verrouille la direction du geste dès les premiers pixels déplacés
      if (directionRef.current === 'none') {
        if (Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) return;
        directionRef.current =
          Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';
      }

      if (directionRef.current === 'vertical') return;

      // Autorise uniquement le glissement vers la gauche
      const clamped = Math.min(0, Math.max(-threshold - 48, deltaX));
      if (clamped < 0) {
        event.preventDefault();
        if (typeof document !== 'undefined') {
          document.documentElement.dataset.habitSwiping = '1';
        }
      }

      offsetRef.current = clamped;
      const nextArmed = Math.abs(clamped) >= threshold;
      if (nextArmed !== armedRef.current) {
        armedRef.current = nextArmed;
        setIsArmed(nextArmed);
        // Léger retour haptique lors du franchissement du seuil
        if (nextArmed) {
          triggerHaptic(HAPTIC_PATTERNS.check);
        }
      }
      setOffsetX(clamped);
    };

    const handleTouchEnd = () => {
      const shouldDelete =
        directionRef.current === 'horizontal' &&
        Math.abs(offsetRef.current) >= threshold;
      resetSwipe();
      if (shouldDelete) {
        onDeleteRef.current();
      }
    };

    // touchmove non passif pour bloquer le défilement vertical pendant un swipe horizontal
    element.addEventListener('touchstart', handleTouchStart, { passive: true });
    element.addEventListener('touchmove', handleTouchMove, { passive: false });
    element.addEventListener('touchend', handleTouchEnd, { passive: true });
    element.addEventListener('touchcancel', resetSwipe, { passive: true });

    return () => {
      element.removeEventListener('touchstart', handleTouchStart);
      element.removeEventListener('touchmove', handleTouchMove);
      element.removeEventListener('touchend', handleTouchEnd);
      element.removeEventListener('touchcancel', resetSwipe);
    };
  }, [element, threshold]);

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const cardStyle: CSSProperties = {
    transform: `translateX(${offsetX}px)`,
    transition: isSwiping || reduced ? 'none' : 'transform 200ms ease-out',
    touchAction: 'pan-y',
  };

  return {
    ref,
    offsetX,
    isSwiping,
    isArmed,
    cardStyle,
  };
}
