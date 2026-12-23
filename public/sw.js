// Service worker léger pour la mise en cache statique de Cadence en production.
const CACHE_NAME = 'cadence-shell-v2';
const SHELL_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Stratégie network-first pour les navigations SPA afin d'avoir toujours la dernière version
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('/index.html')),
    );
    return;
  }

  // Cache-first pour les assets statiques hashés
  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ||
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});

// Gestion des rappels locaux via messages depuis l'application
const REMINDER_TAG = 'cadence-reminder';
let reminderTimerId = null;

function clearScheduledReminder() {
  if (reminderTimerId !== null) {
    clearTimeout(reminderTimerId);
    reminderTimerId = null;
  }
}

function showReminderNotification(payload) {
  const title =
    typeof payload?.title === 'string' && payload.title.trim()
      ? payload.title
      : "Cadence — C'est l'heure de tes habitudes";
  const body =
    typeof payload?.body === 'string' && payload.body.trim()
      ? payload.body
      : "Tu as des habitudes à cocher aujourd'hui";
  const actionTitle =
    typeof payload?.actionTitle === 'string' && payload.actionTitle.trim()
      ? payload.actionTitle
      : 'Ouvrir Cadence';
  const targetUrl =
    typeof payload?.url === 'string' && payload.url.startsWith('/')
      ? payload.url
      : '/app';

  return self.registration.showNotification(title, {
    body,
    icon: '/pwa-192x192.png',
    badge: '/favicon.svg',
    tag: REMINDER_TAG,
    renotify: true,
    data: { url: targetUrl },
    actions: [{ action: 'open', title: actionTitle }],
  });
}

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;

  if (data.type === 'CANCEL_REMINDER') {
    clearScheduledReminder();
    return;
  }

  if (data.type === 'SHOW_REMINDER_NOW') {
    event.waitUntil(showReminderNotification(data.payload));
    return;
  }

  if (data.type === 'SCHEDULE_REMINDER') {
    clearScheduledReminder();
    const delayMs = Number(data.delayMs);
    if (!Number.isFinite(delayMs) || delayMs < 0) return;

    // setTimeout côté SW fonctionne tant que le service worker reste actif / app ouverte
    reminderTimerId = setTimeout(() => {
      reminderTimerId = null;
      showReminderNotification(data.payload).catch(() => {
        // Ignorer si la permission a été révoquée entre-temps
      });
    }, delayMs);
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification.data &&
      typeof event.notification.data.url === 'string' &&
      event.notification.data.url.startsWith('/') &&
      event.notification.data.url) ||
    '/app';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((windowClients) => {
        for (const client of windowClients) {
          if (new URL(client.url).origin === self.location.origin) {
            const navigatePromise =
              'navigate' in client && new URL(client.url).pathname !== targetUrl
                ? client.navigate(targetUrl).catch(() => client)
                : Promise.resolve(client);
            return navigatePromise.then((c) => (c && 'focus' in c ? c.focus() : undefined));
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      }),
  );
});

