import { Alert, PermissionsAndroid, Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';

const TOPIC = 'players';

// RNFirebase falla al importarse si no están sus módulos nativos (Expo Go),
// por eso carga con require() y solo en el dev build de Android.
function loadMessaging() {
    if (Platform.OS !== 'android' || isRunningInExpoGo()) return null;
    return require('@react-native-firebase/messaging');
}

// Devuelve true si se pueden mostrar notificaciones.
async function pedirPermiso() {
    // Antes de Android 13 no hace falta pedir permiso.
    if (Platform.Version < 33) return true;

    const resultado = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );

    // Con NEVER_ASK_AGAIN no se avisa: se repetiría en cada arranque.
    if (resultado === PermissionsAndroid.RESULTS.DENIED) {
        Alert.alert(
            'Permiso denegado',
            'Las notificaciones push no estarán disponibles.'
        );
    }

    return resultado === PermissionsAndroid.RESULTS.GRANTED;
}

async function subscribirse(fcm, messaging) {
    try {
        if (!(await pedirPermiso())) return;

        const token = await fcm.getToken(messaging);
        if (__DEV__) console.log('Token FCM:', token);

        await fcm.subscribeToTopic(messaging, TOPIC);
    } catch (error) {
        console.log('Error al configurar notificaciones:', error);
    }
}

// Debe llamarse desde index.js, fuera de los componentes.
export function registerBackgroundHandler() {
    const fcm = loadMessaging();
    if (!fcm) return;

    // Android ya muestra solo los mensajes con "notification".
    fcm.setBackgroundMessageHandler(fcm.getMessaging(), async (remoteMessage) => {
        console.log('Notificación en segundo plano:', remoteMessage.messageId);
    });
}

// Activa las notificaciones y devuelve la función de limpieza.
export function startNotifications() {
    const fcm = loadMessaging();
    if (!fcm) return undefined;

    const messaging = fcm.getMessaging();
    subscribirse(fcm, messaging);

    return fcm.onMessage(messaging, ({ notification, data }) => {
        Alert.alert(
            notification?.title ?? data?.title ?? 'Nueva notificación',
            notification?.body ?? data?.body ?? 'Se ha producido una actualización.'
        );
    });
}
