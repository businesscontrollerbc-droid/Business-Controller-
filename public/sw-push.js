/* Business Controller Service Worker for Telegram-Style Closed-App Push Notifications (Adyan) */
const DEFAULT_ICON = '/icons/bc-icon-512.png';
const DEFAULT_BADGE = '/icons/bc-badge-96.png';
const DEFAULT_URL = '/user-app#notif';

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    try {
      payload = { title: 'Business Controller', body: event.data ? event.data.text() : '' };
    } catch {
      payload = {};
    }
  }

  const title =
    typeof payload.title === 'string' && payload.title.trim()
      ? payload.title.trim().slice(0, 120)
      : 'Business Controller';
  const rawBody =
    typeof payload.body === 'string' && payload.body.trim()
      ? payload.body.trim().slice(0, 500)
      : 'You have a new update or alert in Business Controller.';
  const kind = typeof payload.kind === 'string' ? payload.kind : 'notification';
  const tag =
    typeof payload.tag === 'string' && payload.tag.trim()
      ? payload.tag.trim().slice(0, 80)
      : 'bc-' + kind + '-' + (payload.ts || Date.now());
  const rawUrl = typeof payload.url === 'string' ? payload.url.trim() : DEFAULT_URL;
  const targetUrl = rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl : DEFAULT_URL;
  let learnMore = null;
  if (payload.learnMore && typeof payload.learnMore === 'object') {
    learnMore = payload.learnMore;
  } else if (typeof payload.learnMoreJson === 'string' && payload.learnMoreJson) {
    try { learnMore = JSON.parse(payload.learnMoreJson); } catch {}
  }
  const lmLbl = learnMore && typeof learnMore.learnMoreLabel === 'string' && learnMore.learnMoreLabel.trim()
    ? learnMore.learnMoreLabel.trim().slice(0, 32)
    : '';

  const options = {
    body: rawBody,
    icon: DEFAULT_ICON,
    badge: DEFAULT_BADGE,
    tag,
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [250, 120, 250, 120, 350],
    timestamp: Number(payload.ts) || Date.now(),
    actions: lmLbl
      ? [
          { action: 'learn_more', title: lmLbl },
          { action: 'open', title: 'OPEN APP' },
        ]
      : [
          { action: 'mark_read', title: 'MARK AS READ' },
          { action: 'open', title: 'OPEN APP' },
        ],
    data: {
      url: targetUrl,
      kind,
      tag,
      learnMore,
    },
  };

  event.waitUntil(
    Promise.all([
      self.registration.showNotification(title, options),
      typeof self.navigator !== 'undefined' && typeof self.navigator.setAppBadge === 'function'
        ? self.navigator.setAppBadge().catch(() => {})
        : Promise.resolve(),
    ]).then(async () => {
      try {
        const winClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const client of winClients) {
          client.postMessage({ type: 'BC_PUSH_RECEIVED', title, body: rawBody, kind, url: targetUrl, learnMore });
        }
      } catch {
        // ignore client broadcast errors
      }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = (event.notification && event.notification.data) || {};

  if (event.action === 'mark_read') {
    event.waitUntil(
      Promise.all([
        typeof self.navigator !== 'undefined' && typeof self.navigator.clearAppBadge === 'function'
          ? self.navigator.clearAppBadge().catch(() => {})
          : Promise.resolve(),
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
          for (const client of clientsList) {
            try {
              client.postMessage({ type: 'BC_MARK_AS_READ', kind: notifData.kind || '', tag: notifData.tag || '' });
            } catch {
              // ignore
            }
          }
        }),
      ])
    );
    return;
  }

  const rawUrl = typeof notifData.url === 'string' ? notifData.url : DEFAULT_URL;
  const targetUrl = rawUrl.startsWith('/') && !rawUrl.startsWith('//') ? rawUrl : DEFAULT_URL;
  const learnMore = notifData.learnMore && typeof notifData.learnMore === 'object' ? notifData.learnMore : null;

  event.waitUntil(
    Promise.all([
      typeof self.navigator !== 'undefined' && typeof self.navigator.clearAppBadge === 'function'
        ? self.navigator.clearAppBadge().catch(() => {})
        : Promise.resolve(),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientsList) => {
        for (const client of clientsList) {
          try {
            const cUrl = new URL(client.url);
            if (
              cUrl.origin === self.location.origin &&
              (cUrl.pathname.startsWith('/user-app') || cUrl.pathname.includes('Business_Controller_User'))
            ) {
              client.postMessage({
                type: 'BC_OPEN_NOTIF',
                url: targetUrl,
                action: event.action || '',
                learnMore,
              });
              return client.focus();
            }
          } catch {
            // ignore
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return undefined;
      }),
    ])
  );
});
