import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Obtiene un jugador de Firestore utilizando
 * el identificador de su documento.
 */
export async function getPlayer(firebaseId) {
  if (!firebaseId) {
    throw new Error('No se ha proporcionado el ID del jugador.');
  }

  const playerRef = doc(db, 'players', String(firebaseId));
  const playerSnapshot = await getDoc(playerRef);

  if (!playerSnapshot.exists()) {
    throw new Error('No se ha encontrado el jugador.');
  }

  return {
    ...playerSnapshot.data(),
    firebaseId: playerSnapshot.id,
  };
}
