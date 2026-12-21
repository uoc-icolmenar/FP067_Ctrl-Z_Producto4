const { initializeApp } = require('firebase-admin/app');
const { getMessaging } = require('firebase-admin/messaging');
const { setGlobalOptions, logger } = require('firebase-functions');
const {
    onDocumentCreated,
    onDocumentUpdated,
} = require('firebase-functions/firestore');
const { onCall, HttpsError } = require('firebase-functions/https');

const { buildCreateMessage, buildUpdateMessage } = require('./messages.js');

const TOPIC = 'players';

initializeApp();

// Misma región que la base de datos de Firestore.
setGlobalOptions({ region: 'europe-southwest1', maxInstances: 5 });

async function sendToPlayersTopic(notification, type, playerId) {
    const messageId = await getMessaging().send({
        topic: TOPIC,
        notification,
        data: { type, playerId }, // FCM solo admite strings en data
        android: { priority: 'high' },
    });
    logger.info('Notificación enviada', { type, playerId, messageId });
}

exports.onPlayerCreated = onDocumentCreated('players/{playerId}', async (event) => {
    if (!event.data) return;
    const message = buildCreateMessage(event.data.data());
    await sendToPlayersTopic(message, 'player_created', event.params.playerId);
});

exports.onPlayerUpdated = onDocumentUpdated('players/{playerId}', async (event) => {
    if (!event.data) return;
    const message = buildUpdateMessage(
        event.data.before.data(),
        event.data.after.data()
    );
    if (!message) return;
    await sendToPlayersTopic(message, 'player_updated', event.params.playerId);
});

// El SDK web no puede suscribirse a topics: lo hace el servidor con su token.
exports.registerWebToken = onCall(async (request) => {
    const token = request.data?.token;
    if (typeof token !== 'string' || token.length === 0) {
        throw new HttpsError('invalid-argument', 'Falta el token de FCM.');
    }

    const result = await getMessaging().subscribeToTopic(token, TOPIC);
    if (result.failureCount > 0) {
        logger.error('Error al suscribir el token web', result.errors);
        throw new HttpsError('internal', 'No se ha podido activar la suscripción.');
    }
    return { subscribed: true };
});
