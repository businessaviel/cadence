import { useCallback, type MouseEvent } from 'react';

/**
 * Met à jour les variables CSS --mouse-x et --mouse-y sur une carte
 * afin d'animer le halo projecteur (spotlight) au survol souris.
 * Désactivé sur écrans tactiles et si prefers-reduced-motion est actif.
 */
export function useSpotlight<T extends HTMLElement = HTMLElement>() {
  const onMouseMove = useCallback((event: MouseEvent<T>) => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    event.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    event.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  }, []);

  return { onMouseMove };
}
