import { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ListadoScreen from './src/screens/ListadoScreen';
import DetalleScreen from './src/screens/DetalleScreen';
import MultimediaScreen from './src/screens/MultimediaScreen';
import HomeButton from './src/components/HomeButton';
import { startNotifications } from "./src/services/notifications";

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => startNotifications(), []);
  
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
