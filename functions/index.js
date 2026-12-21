// SDK de Cloud Functions para crear triggers y escribir logs.
const {logger} = require("firebase-functions");
const {onDocumentUpdated} = require("firebase-functions/v2/firestore");

// SDK de Firebase Admin.
const {initializeApp} = require("firebase-admin/app");
const {getMessaging} = require("firebase-admin/messaging");

// Inicializar Firebase Admin.
initializeApp();

// Campos del jugador que queremos comprobar.
const camposVisibles = [
  "nombre",
  "apellidos",
  "dorsal",
  "edad",
  "altura",
  "posicion",
  "biografia",
  "foto",
  "videoUrl",
];

// Detectar modificaciones en los jugadores.
exports.notificarJugadorActualizado = onDocumentUpdated(
  "players/{playerId}",
  async (event) => {
    const antes = event.data.before.data();
    const despues = event.data.after.data();

    // Comprobar si ha cambiado algún campo relevante.
    const camposModificados = camposVisibles.filter(
      (campo) =>
        JSON.stringify(antes[campo]) !==
        JSON.stringify(despues[campo]),
    );

    // Si no hay cambios relevantes, no enviamos notificación.
    if (camposModificados.length === 0) {
      logger.info("No hay cambios relevantes en el jugador.");
      return;
    }

    const nombreJugador = [
      despues.nombre,
      despues.apellidos,
    ].filter(Boolean).join(" ");

    // Preparar la notificación.
    const mensaje = {
      topic: "players",
      notification: {
        title: "Jugador actualizado",
        body: `Se ha actualizado la información de ${nombreJugador}.`,
      },
    };

    // Evitar envíos reales de FCM durante las pruebas locales.
if (process.env.FUNCTIONS_EMULATOR === "true") {
  logger.info("SIMULACIÓN: notificación preparada", {
    playerId: event.params.playerId,
    camposModificados,
    mensaje,
  });

  return;
}

    try {
      // Enviar la notificación mediante Firebase Cloud Messaging.
      const respuesta = await getMessaging().send(mensaje);

      logger.info("Notificación enviada correctamente", {
        playerId: event.params.playerId,
        camposModificados,
        respuesta,
      });
    } catch (error) {
      logger.error("Error al enviar la notificación", {
        playerId: event.params.playerId,
        error: error.message,
      });

      throw error;
    }
  },
);