import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';



export default function ListadoScreen({ navigation }) {
    const [jugadores, setJugadores] = useState([]);
    useEffect(() => {

  const cargarJugadores = async () => {

    try {

      const querySnapshot = await getDocs(
        collection(db, "players")
      );

    const listaJugadores = querySnapshot.docs.map(doc => ({
  ...doc.data(),
  firebaseId: doc.id,
}));

      setJugadores(listaJugadores);

    } catch (error) {

      console.log(error);

    }

  };

  cargarJugadores();

}, []);
const renderJugador = ({ item }) => {


  return (
    <View style={styles.card}>

      <Image
        source={{ uri: item.foto }}
        style={styles.imagenJugador}
        resizeMode="contain"
      />

      <Text style={styles.nombre}>
        {item.nombre}
      </Text>

      <Text style={styles.posicion}>
        {item.posicion}
      </Text>

      <Text style={styles.info}>
        {item.edad} años · {item.altura} m
      </Text>

      <TouchableOpacity
        style={styles.boton}
        onPress={() =>
          navigation.navigate('Detalle', {
            jugador: item,
          })
        }
      >
        <Text style={styles.textoBoton}>
          Ver detalle →
        </Text>
      </TouchableOpacity>

    </View>
  );
};

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>
        Nuestra plantilla
      </Text>

      <FlatList
        data={jugadores}
        keyExtractor={(item) => item.firebaseId}
        renderItem={renderJugador}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 15,
  },

  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
  },

  imagenJugador: {
  width: '100%',
  height: 180,
  borderRadius: 8,
  marginBottom: 10,
  backgroundColor: '#E2E8F0',
},

  nombre: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },

  posicion: {
    color: '#F97316',
    marginTop: 5,
  },

  info: {
    color: '#64748B',
    marginTop: 5,
    marginBottom: 10,
  },

  boton: {
    backgroundColor: '#F97316',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  textoBoton: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});