import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import { Platform } from 'react-native';

// Configuración web del proyecto Firebase (la misma base de datos del Producto 2)
const firebaseConfig = {
  apiKey: 'AIzaSyDpPKxEDbYd_3jv8DUVs92rKPGTUDOEuVw',
  authDomain: 'fp067-ctrl-z-producto2.firebaseapp.com',
  projectId: 'fp067-ctrl-z-producto2',
  storageBucket: 'fp067-ctrl-z-producto2.firebasestorage.app',
  messagingSenderId: '1043953342169',
  appId: '1:1043953342169:web:cca30db27b1476676a90c8',
};

// getApps() evita el error "duplicate-app" cuando Fast Refresh recarga este módulo.
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// En Android/iOS el canal en tiempo real (WebChannel) puede no conectar:
// el long polling usa peticiones HTTP normales y funciona siempre.
export const db = Platform.OS === 'web'
  ? getFirestore(app)
  : initializeFirestore(app, { experimentalForceLongPolling: true });