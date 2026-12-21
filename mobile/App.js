import React, { useEffect } from 'react';

import {
  PermissionsAndroid,
  Platform,
  Alert,
} from 'react-native';

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
  getMessaging,
  getToken,
  subscribeToTopic,
  onMessage,
} from '@react-native-firebase/messaging';

import ListadoScreen from './src/screens/ListadoScreen';
import DetalleScreen from './src/screens/DetalleScreen';
import MultimediaScreen from './src/screens/MultimediaScreen';
import HomeButton from './src/components/HomeButton';

const Stack = createNativeStackNavigator();

export default function App() {

  useEffect(() => {

    // Ejecutamos Firebase Messaging únicamente en Android.
    if (Platform.OS !== 'android') {
      return;
    }

    const messaging = getMessaging();

    // Solicitar permisos y configurar Firebase.
    const configurarNotificaciones = async () => {

      try {

        // Solicitar permiso en Android 13 o superior.
        if (Platform.Version >= 33) {

          const resultado = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
          );

          if (resultado !== PermissionsAndroid.RESULTS.GRANTED) {

            Alert.alert(
              'Permiso denegado',
              'Las notificaciones push no estarán disponibles.'
            );

          }
        }

        // Obtener el token FCM del dispositivo.
        const token = await getToken(messaging);

        console.log('Token FCM:', token);

        // Suscribirse al topic players.
        await subscribeToTopic(messaging, 'players');

        console.log('Suscripción al topic players realizada');

      } catch (error) {

        console.log(
          'Error al configurar notificaciones:',
          error
        );

      }

    };

    configurarNotificaciones();

    // Escuchar mensajes cuando la aplicación está abierta.
    const unsubscribe = onMessage(
      messaging,
      async (remoteMessage) => {

        console.log(
          'Notificación recibida:',
          remoteMessage
        );

        const titulo =
          remoteMessage.notification?.title ||
          'Nueva notificación';

        const cuerpo =
          remoteMessage.notification?.body ||
          'Se ha producido una actualización.';

        Alert.alert(titulo, cuerpo);

      }
    );

    // Limpiar el listener al desmontar el componente.
    return () => {
      unsubscribe();
    };

  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0F172A',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen
          name="Listado"
          component={ListadoScreen}
          options={{
            title: 'Nuestra plantilla',
          }}
        />

        <Stack.Screen
          name="Detalle"
          component={DetalleScreen}
          options={{
            title: 'Detalle del jugador',
            headerRight: ({ tintColor }) =>
              <HomeButton tintColor={tintColor} />,
          }}
        />

        <Stack.Screen
          name="Multimedia"
          component={MultimediaScreen}
          options={{
            title: 'En la cancha',
            headerRight: ({ tintColor }) =>
              <HomeButton tintColor={tintColor} />,
          }}
        />

      </Stack.Navigator>
    </NavigationContainer>
  );
}