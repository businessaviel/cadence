import { useEffect, useRef, useState } from 'react';
import { useTextScramble } from '../hooks/useTextScramble';

interface TextScrambleProps {
  /** Texte final à révéler progressivement. */
  text: string;
  /** Durée maximale de l'effet en millisecondes (plafonnée à 400ms). */
  duration?: number;
  /** Classes CSS supplémentaires. */
  className?: string;
  /** Déclenche l'animation uniquement lorsque l'élément entre dans le viewport. */
  triggerOnScroll?: boolean;
}

/**
 * Composant d'affichage de titre avec effet de déchiffrement discret au chargement
 * ou à l'apparition au scroll. Désactivé sur RTL, textes longs (>40 car.) et
 * si prefers-reduced-motion est actif.
 */
export function TextScramble({
  text,
  duration,
  className,
  triggerOnScroll = false,
}: TextScrambleProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(!triggerOnScroll);

  useEffect(() => {
    if (!triggerOnScroll || visible) return;
    const node = spanRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [triggerOnScroll, visible]);

  const scrambled = useTextScramble(text, duration, visible);

  return (
    <span ref={spanRef} className={className} aria-label={text}>
      <span aria-hidden="true">{scrambled}</span>
    </span>
  );
}
