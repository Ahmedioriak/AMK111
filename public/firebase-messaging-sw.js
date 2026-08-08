/* eslint-disable no-undef */
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

// Initialize Firebase App in Service Worker using applet config credentials
firebase.initializeApp({
  apiKey: "AIzaSyAWC139ltv5A_22WwWcOIZF7bLP8wDXjSk",
  authDomain: "gen-lang-client-0861689832.firebaseapp.com",
  projectId: "gen-lang-client-0861689832",
  storageBucket: "gen-lang-client-0861689832.firebasestorage.app",
  messagingSenderId: "706610041675",
  appId: "1:706610041675:web:275d5967a48e796b2bcece"
});

const messaging = firebase.messaging();

// Background message handler
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);

  const notificationTitle = payload.notification?.title || 'تذكير أكاديمية AMK التعليمية 🌟';
  const notificationOptions = {
    body: payload.notification?.body || 'حان وقت استكمال درس اليوم ومراجعة المفرات!',
    icon: payload.notification?.icon || '/icon-192.png',
    badge: '/icon-192.png',
    data: {
      url: payload.data?.click_action || '/'
    }
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Click action on push notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (let i = 0; i < windowClients.length; i++) {
        const client = windowClients[i];
        if (client.url === targetUrl && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
