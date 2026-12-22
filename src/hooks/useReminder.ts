import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { todayKey } from '../utils/habits';

export type ReminderPermissionState = NotificationPermission | 'unsupported';

interface ExtendedNotificationOptions extends NotificationOptions {
  renotify?: boolean;
  actions?: Array<{ action: string; title: string }>;
}

interface ReminderEnvironment {
  isSupported: boolean;
  isIOS: boolean;
  iosVersion: number | null;
  isStandalone: boolean;
  iosUnsupported: boolean;
  needsIosInstall: boolean;
}

interface UseReminderOptions {
  enabled: boolean;
  time: string;
  lastNotifiedDate?: string;
  active: boolean;
  uncheckedCount: number;
  title: string;
  formatBody: (count: number) => string;
  actionTitle: string;
  todayLabel: string;
  tomorrowLabel: string;
  formatNextLabel: (dayLabel: string, time: string) => string;
  onNotified: (dateKey: string) => void;
  onToast: (message: string) => void;
}

export interface UseReminderResult {
  permission: ReminderPermissionState;
  nextReminderLabel: string | null;
  requestPermission: () => Promise<ReminderPermissionState>;
  isSupported: boolean;
  isIOS: boolean;
  iosVersion: number | null;
  isStandalone: boolean;
  iosUnsupported: boolean;
  needsIosInstall: boolean;
}

const REMINDER_TAG = 'cadence-reminder';

function detectEnvironment(): ReminderEnvironment {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isSupported: false,
      isIOS: false,
      iosVersion: null,
      isStandalone: false,
      iosUnsupported: false,
      needsIosInstall: false,
    };
  }

  const ua = navigator.userAgent || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  let iosVersion: number | null = null;
  if (isIOS) {
    const match = ua.match(/OS (\d+)[_.](\d+)/);
    if (match) {
      const major = Number(match[1]);
      const minor = Number(match[2]);
      if (Number.isFinite(major) && Number.isFinite(minor)) {
        iosVersion = major + minor / 10;
      }
    }
  }

  const navWithStandalone = navigator as Navigator & { standalone?: boolean };
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    navWithStandalone.standalone === true;

  const hasNotificationApi =
    typeof window.Notification !== 'undefined' && 'serviceWorker' in navigator;

  const iosUnsupported = isIOS && iosVersion !== null && iosVersion < 16.4;
  const needsIosInstall = isIOS && !iosUnsupported && !isStandalone;
  const isSupported = !iosUnsupported && (hasNotificationApi || needsIosInstall);

  return {
    isSupported,
    isIOS,
    iosVersion,
    isStandalone,
    iosUnsupported,
    needsIosInstall,
  };
}

function readPermission(env: ReminderEnvironment): ReminderPermissionState {
  if (env.iosUnsupported) return 'unsupported';
  if (typeof window === 'undefined' || typeof window.Notification === 'undefined') {
    return 'unsupported';
  }
  return window.Notification.permission;
}

function computeNextReminderDate(time: string): Date | null {
  const parts = time.split(':').map(Number);
  if (parts.length < 2) return null;
  const [hh, mm] = parts;
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;

  const now = new Date();
  const target = new Date();
  target.setHours(hh, mm, 0, 0);
  if (target.getTime() <= now.getTime()) {
    target.setDate(target.getDate() + 1);
  }
  return target;
}

function postMessageToServiceWorker(message: Record<string, unknown>): void {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage(message);
    return;
  }
  navigator.serviceWorker.ready
    .then((reg) => {
      reg.active?.postMessage(message);
    })
    .catch(() => {
      // Service worker indisponible (ex. dev local sans SW)
    });
}

async function displaySystemNotification(
  title: string,
  body: string,
  actionTitle: string,
): Promise<void> {
  const options: ExtendedNotificationOptions = {
    body,
    icon: '/pwa-192x192.png',
    badge: '/favicon.svg',
    tag: REMINDER_TAG,
    renotify: true,
    data: { url: '/app' },
    actions: [{ action: 'open', title: actionTitle }],
  };

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && 'showNotification' in reg) {
        await reg.showNotification(title, options);
        return;
      }
    } catch {
      // Repli vers l'API Notification directe
    }
  }

  if (typeof window !== 'undefined' && typeof window.Notification !== 'undefined') {
    const notif = new window.Notification(title, {
      body,
      icon: '/pwa-192x192.png',
      tag: REMINDER_TAG,
    });
    notif.onclick = () => {
      window.focus();
    };
  }
}

/**
 * Planifie un rappel quotidien local (page active + relais vers le Service Worker).
 * La permission n'est jamais demandée au montage : uniquement via requestPermission()
 * appelé depuis un geste utilisateur (toggle ou bouton Réessayer).
 */
export function useReminder({
  enabled,
  time,
  lastNotifiedDate,
  active,
  uncheckedCount,
  title,
  formatBody,
  actionTitle,
  todayLabel,
  tomorrowLabel,
  formatNextLabel,
  onNotified,
  onToast,
}: UseReminderOptions): UseReminderResult {
  const env = useMemo(() => detectEnvironment(), []);
  const [permission, setPermission] = useState<ReminderPermissionState>(() =>
    readPermission(env),
  );

  // Refs pour lire les valeurs les plus récentes lors du déclenchement du timer
  const uncheckedCountRef = useRef(uncheckedCount);
  const lastNotifiedRef = useRef(lastNotifiedDate);
  const copyRef = useRef({ title, formatBody, actionTitle });
  const callbacksRef = useRef({ onNotified, onToast });

  useEffect(() => {
    uncheckedCountRef.current = uncheckedCount;
  }, [uncheckedCount]);

  useEffect(() => {
    lastNotifiedRef.current = lastNotifiedDate;
  }, [lastNotifiedDate]);

  useEffect(() => {
    copyRef.current = { title, formatBody, actionTitle };
  }, [title, formatBody, actionTitle]);

  useEffect(() => {
    callbacksRef.current = { onNotified, onToast };
  }, [onNotified, onToast]);

  // Resynchronise l'état de permission quand l'onglet reprend le focus
  // (utile si l'utilisateur a modifié le paramètre dans son navigateur)
  useEffect(() => {
    const syncPermission = () => {
      setPermission(readPermission(env));
    };
    window.addEventListener('focus', syncPermission);
    document.addEventListener('visibilitychange', syncPermission);
    return () => {
      window.removeEventListener('focus', syncPermission);
      document.removeEventListener('visibilitychange', syncPermission);
    };
  }, [env]);

  const requestPermission = useCallback(async (): Promise<ReminderPermissionState> => {
    if (
      env.iosUnsupported ||
      env.needsIosInstall ||
      typeof window === 'undefined' ||
      typeof window.Notification === 'undefined'
    ) {
      const fallback = readPermission(env);
      setPermission(fallback);
      return fallback;
    }

    if (window.Notification.permission === 'granted') {
      setPermission('granted');
      return 'granted';
    }

    try {
      const result = await window.Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const current = readPermission(env);
      setPermission(current);
      return current;
    }
  }, [env]);

  // Planification locale + synchronisation Service Worker (sans doublon grâce à `tag`)
  useEffect(() => {
    if (
      !active ||
      !enabled ||
      permission !== 'granted' ||
      env.iosUnsupported ||
      env.needsIosInstall
    ) {
      postMessageToServiceWorker({ type: 'CANCEL_REMINDER' });
      return;
    }

    const target = computeNextReminderDate(time);
    if (!target) {
      postMessageToServiceWorker({ type: 'CANCEL_REMINDER' });
      return;
    }

    const delayMs = Math.max(0, target.getTime() - Date.now());
    const initialBody = copyRef.current.formatBody(uncheckedCountRef.current);

    postMessageToServiceWorker({
      type: 'SCHEDULE_REMINDER',
      delayMs,
      payload: {
        title: copyRef.current.title,
        body: initialBody,
        actionTitle: copyRef.current.actionTitle,
        url: '/app',
      },
    });

    const timerId = window.setTimeout(() => {
      const dateKey = todayKey();
      if (lastNotifiedRef.current === dateKey) return;

      const body = copyRef.current.formatBody(uncheckedCountRef.current);
      const currentTitle = copyRef.current.title;
      const currentAction = copyRef.current.actionTitle;

      // Annuler le timer SW pour éviter tout doublon avec l'affichage immédiat
      postMessageToServiceWorker({ type: 'CANCEL_REMINDER' });

      if (document.visibilityState === 'visible') {
        callbacksRef.current.onToast(body);
      }

      displaySystemNotification(currentTitle, body, currentAction).catch(() => {
        // Ignorer si la notification système échoue
      });

      callbacksRef.current.onNotified(dateKey);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [
    active,
    enabled,
    time,
    permission,
    uncheckedCount,
    title,
    formatBody,
    actionTitle,
    env.iosUnsupported,
    env.needsIosInstall,
  ]);

  const nextReminderLabel = useMemo(() => {
    if (
      !enabled ||
      permission !== 'granted' ||
      env.iosUnsupported ||
      env.needsIosInstall
    ) {
      return null;
    }
    const target = computeNextReminderDate(time);
    if (!target) return null;

    const now = new Date();
    const isToday =
      target.getFullYear() === now.getFullYear() &&
      target.getMonth() === now.getMonth() &&
      target.getDate() === now.getDate();

    return formatNextLabel(isToday ? todayLabel : tomorrowLabel, time);
  }, [
    enabled,
    time,
    permission,
    env.iosUnsupported,
    env.needsIosInstall,
    todayLabel,
    tomorrowLabel,
    formatNextLabel,
  ]);

  return {
    permission,
    nextReminderLabel,
    requestPermission,
    isSupported: env.isSupported,
    isIOS: env.isIOS,
    iosVersion: env.iosVersion,
    isStandalone: env.isStandalone,
    iosUnsupported: env.iosUnsupported,
    needsIosInstall: env.needsIosInstall,
  };
}
