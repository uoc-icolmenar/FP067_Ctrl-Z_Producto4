//Textos de las notificaciones, separados de Firebase para poder probarlos solos.

function buildCreateMessage(player) {
    return {
        title: 'Nuevo jugador',
        body: `${player.nombre} ${player.apellidos} se ha unido a la plantilla.`,
    };
}

// Devuelve { title, body }, o null si el cambio no merece una notificación.
function buildUpdateMessage(before, after) {
    const nombre = `${after.nombre} ${after.apellidos}`;

    if (before.dorsal !== after.dorsal) {
        return {
            title: `Cambio de dorsal`,
            body: `${nombre} ahora lleva el dorsal ${after.dorsal}.`,
        };
    }

    return {
        title: 'Jugador actualizado',
        body: `Se han actualizado los datos de ${nombre}.`,
    };
}

module.exports = { buildCreateMessage, buildUpdateMessage };
