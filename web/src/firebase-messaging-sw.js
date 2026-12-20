// Service worker de Firebase Cloud Messaging.
// Recibe los mensajes push cuando la app está en segundo plano o cerrada.
// No pasa por el build de Angular: no puede importar environment.ts, así que la configuración se repite aquí y debe coincidir con environment.firebase.

importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyDpPKxEDbYd_3jv8DUVs92rKPGTUDOEuVw",
  authDomain: "fp067-ctrl-z-producto2.firebaseapp.com",
  projectId: "fp067-ctrl-z-producto2",
  storageBucket: "fp067-ctrl-z-producto2.firebasestorage.app",
  messagingSenderId: "1043953342169",
  appId: "1:1043953342169:web:cca30db27b1476676a90c8",
});

const messaging = firebase.messaging();

// Si el mensaje trae "notification", el SDK ya la muestra solo.
// Aquí solo se tratan los mensajes "data" para no duplicarla.
messaging.onBackgroundMessage((payload) => {
  if (payload.notification) return;

  const data = payload.data || {};
  self.registration.showNotification(data.title || "Ctrl + Z", {
    body: data.body || "",
    icon: "/favicon.ico",
    data,
  });
});
