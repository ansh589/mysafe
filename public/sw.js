/* SafeCircle – Service Worker for volunteer Web Push (vibration, high-priority) */
self.addEventListener("push", function (event) {
  if (!event.data) return;
  let data;
  try {
    data = event.data.json();
  } catch {
    data = { title: "SafeCircle", body: event.data.text() || "New alert" };
  }
  const title = data.title || "Someone needs help nearby";
  const body = data.body || "Open the app to respond";
  const url = data.url || "/volunteer";
  const tag = data.tag || "sos";
  const vibrate = Array.isArray(data.vibrate) ? data.vibrate : [200, 100, 200, 100, 200];
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      tag,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      vibrate,
      requireInteraction: true,
      data: { url, alertId: data.alertId },
    })
  );
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  const url = event.notification.data?.url || "/volunteer";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      for (const client of clientList) {
        if (client.url.includes(self.registration.scope) && "focus" in client) {
          client.navigate(url);
          return client.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
