import { registerRootComponent } from 'expo';

import { Platform } from 'react-native';

import {
  getMessaging,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';

import App from './App';

// Configurar recepción de mensajes en segundo plano.
if (Platform.OS === 'android') {

  const messaging = getMessaging();

  setBackgroundMessageHandler(
    messaging,
    async (remoteMessage) => {

      console.log(
        'Notificación recibida en segundo plano:',
        remoteMessage
      );

    }
  );

}

// Registrar la aplicación.
registerRootComponent(App);