import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ShakeWrapperProps {
  /** Booléen déclenchant la secousse lorsqu'il passe de false à true. */
  trigger: boolean;
  /** Contenu à faire trembler (champ, formulaire, bouton). */
  children: ReactNode;
  /** Classes CSS additionnelles. */
  className?: string;
}

/**
 * Enveloppe un élément de formulaire ou d'action pour appliquer
 * une secousse horizontale (.shake) et une bordure rouge temporaire (400ms).
 * Ne se déclenche JAMAIS au montage ni lors d'un changement de route.
 */
export function ShakeWrapper({
  trigger,
  children,
  className = '',
}: ShakeWrapperProps) {
  const [isShaking, setIsShaking] = useState(false);
  const hasMountedRef = useRef(false);
  const prevTriggerRef = useRef(trigger);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevTriggerRef.current = trigger;
      return;
    }

    const wasTriggered = prevTriggerRef.current;
    prevTriggerRef.current = trigger;

    if (!trigger || wasTriggered) {
      return;
    }

    const startId = window.requestAnimationFrame(() => {
      setIsShaking(true);
    });
    const endTimer = window.setTimeout(() => {
      setIsShaking(false);
    }, 450);

    return () => {
      window.cancelAnimationFrame(startId);
      window.clearTimeout(endTimer);
    };
  }, [trigger]);

  return (
    <div
      className={`rounded-[12px] transition-colors ${
        isShaking ? 'shake shake-error-border' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
