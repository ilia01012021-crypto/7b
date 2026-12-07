const CHANNEL_NAME = "klass_7b_live_bus";
const bus = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { body: event.data.text() };
    }
  }
  const title = data.title || "7Б класс · Омск";
  const body = data.body || "Обновление в расписании или новое объявление.";
  const tag = data.tag || `klass-7b-${Date.now()}`;

  event.waitUntil(
    self.registration.showNotification(title, {
      body: body,
      icon: data.icon || "/favicon.ico",
      badge: data.badge || "/favicon.ico",
      tag: tag,
      renotify: true,
      data: { url: data.url || "./" }
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (bus) {
    bus.postMessage({ type: "OPEN_NOTIFICATIONS" });
  }
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      if (list.length > 0) {
        return list[0].focus();
      }
      return self.clients.openWindow(event.notification.data.url || "./");
    })
  );
});