// sw.js — Coral Atoll 3D Service Worker (Web Push Decoy Notifications)
const DECOY_MESSAGES = [
  "⛵ เรือสินค้าเข้าเทียบท่าที่ Grand Port แล้ว!",
  "🎣 ฝูงปลากำลังรวมตัวที่แนวปะการัง!",
  "🌊 ทะเลสงบ อากาศกำลังดี ออกเรือตกปลากันเถอะ!",
  "⚓ มีอัปเดตใหม่ที่ท่าเรือ Grand Port"
];

const SW_PREFS_CACHE = "coral-sw-prefs-v1";
const SW_PREFS_KEY = "/__coral_sw_prefs__";
const NOTIFY_TAG = "coral-atoll-event";

async function readSwPrefs() {
  try {
    const cache = await caches.open(SW_PREFS_CACHE);
    const res = await cache.match(SW_PREFS_KEY);
    if (!res) return { appBadge: false, silentAlert: false };
    const data = await res.json();
    return {
      appBadge: Boolean(data && data.appBadge),
      silentAlert: Boolean(data && data.silentAlert)
    };
  } catch (_) {
    return { appBadge: false, silentAlert: false };
  }
}

async function clearAppBadgeSafe() {
  try {
    if (self.navigator && typeof self.navigator.clearAppBadge === "function") {
      await self.navigator.clearAppBadge();
    }
  } catch (_) {}
}

async function setAppBadgeSafe(count) {
  try {
    if (self.navigator && typeof self.navigator.setAppBadge === "function") {
      await self.navigator.setAppBadge(count);
    }
  } catch (_) {}
}

async function closeAllAppNotifications() {
  try {
    const list = await self.registration.getNotifications();
    for (const n of list) {
      try { n.close(); } catch (_) {}
    }
  } catch (_) {}
  await clearAppBadgeSafe();
}

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  const msg = DECOY_MESSAGES[Math.floor(Math.random() * DECOY_MESSAGES.length)];
  event.waitUntil(
    (async () => {
      const prefs = await readSwPrefs();
      await self.registration.showNotification("Coral Atoll 3D", {
        body: msg,
        icon: "./icon-192.png",
        badge: "./icon-192.png",
        tag: NOTIFY_TAG,
        renotify: true,
        silent: prefs.silentAlert,
        data: { url: "./" }
      });
      if (prefs.appBadge && !prefs.silentAlert) {
        await setAppBadgeSafe(1);
      }
    })()
  );
});

self.addEventListener("message", (event) => {
  if (!event.data) return;
  if (event.data.type === "CORAL_CLEAR_NOTIFICATIONS") {
    event.waitUntil(closeAllAppNotifications());
  }
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      try {
        const opts = (event.oldSubscription && event.oldSubscription.options) || { userVisibleOnly: true };
        const newSub = await self.registration.pushManager.subscribe(opts);
        const clientsList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
        for (const client of clientsList) {
          client.postMessage({
            type: "CORAL_PUSH_SUB_CHANGED",
            subscription: newSub.toJSON ? newSub.toJSON() : JSON.parse(JSON.stringify(newSub))
          });
        }
      } catch (_) {}
    })()
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "./";
  event.waitUntil(
    (async () => {
      await clearAppBadgeSafe();
      const clientList = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of clientList) {
        if ("focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })()
  );
});
