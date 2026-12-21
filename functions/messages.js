//Textos de las notificaciones, separados de Firebase para poder probarlos solos.

function buildCreateMessage(player) {
    return {
        title: 'Nuevo jugador',
        body: `${player.nombre} ${player.apellidos} se ha unido a la plantilla.`,
    };
}

// Campos del modelo Player que, si cambian, merecen una notificación.
// Quedan fuera firebaseId (no se guarda en el documento) e id (interno).
const CAMPOS_NOTIFICABLES = [
    'nombre', 'apellidos', 'dorsal', 'posicion', 'edad', 'altura', 'nacionalidad', 'puntos', 'asistencias', 'rebotes', 'biografia', 'foto', 'videoUrl',
];

// Devuelve { title, body }, o null si el cambio no merece una notificación.
function buildUpdateMessage(before, after) {
    const hayCambios = CAMPOS_NOTIFICABLES.some(
        (campo) => before[campo] !== after[campo]
    );
    if (!hayCambios) return null;

    const nombre = `${after.nombre} ${after.apellidos}`;

    if (before.dorsal !== after.dorsal) {
        return {
            title: 'Cambio de dorsal',
            body: `${nombre} ahora lleva el dorsal ${after.dorsal}.`,
        };
    }

    return {
        title: 'Jugador actualizado',
        body: `Se han actualizado los datos de ${nombre}.`,
    };
}

module.exports = { buildCreateMessage, buildUpdateMessage };
