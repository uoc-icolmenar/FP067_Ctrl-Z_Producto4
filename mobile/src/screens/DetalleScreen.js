import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getPlayer } from "../services/players";

export default function DetalleScreen({ route, navigation }) {
  // Recibimos el jugador (o su identificador) desde la navegación.
  const jugadorRecibido = route?.params?.jugador;

  const firebaseId =
    route?.params?.firebaseId ??
    jugadorRecibido?.firebaseId ??
    jugadorRecibido?.id;

  // Estados de la pantalla.
  // Si el listado ya nos pasa el jugador, lo mostramos al instante; si solo llega el firebaseId, empezamos con el spinner
  const [player, setPlayer] = useState(jugadorRecibido ?? null);
  const [loading, setLoading] = useState(!jugadorRecibido);
  const [error, setError] = useState(null);
  const [zoomVisible, setZoomVisible] = useState(false);
  const insets = useSafeAreaInsets();

  // Consultamos Firebase cuando cambia el jugador.
  useEffect(() => {
    let active = true;

    async function loadPlayer() {
      // No vaciamos `player` ni activamos `loading`: si ya hay datos, se siguen mostrando mientras se refrescan desde Firestore.
      setError(null);

      try {
        const data = await getPlayer(firebaseId);

        if (active) {
          setPlayer(data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Error al cargar el jugador.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPlayer();

    // Evitamos actualizar estados de una pantalla desmontada.
    return () => {
      active = false;
    };
  }, [firebaseId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#ff7417" />
        <Text style={styles.message}>Cargando jugador...</Text>
      </View>
    );
  }

  if (!player) {
    // Solo mostramos la pantalla de error si no tenemos nada que enseñar.
    // Si falla el refresco pero ya hay datos del listado, se mantienen.
    return (
      <View style={styles.center}>
        <Text style={styles.error}>
          {error || "No se ha encontrado el jugador."}
        </Text>
      </View>
    );
  }

  const fullName = `${player.nombre || ""} ${player.apellidos || ""}`.trim();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title}>Detalle del jugador</Text>
            <Text style={styles.subtitle}>EQUIPO BASKET</Text>
          </View>

          <View style={styles.dorsalBadge}>
            <Text style={styles.dorsalText}>#{player.dorsal ?? "-"}</Text>
          </View>
        </View>

        {player.foto ? (
          <Pressable
            onPress={() => setZoomVisible(true)}
            accessibilityRole="button"
            accessibilityLabel="Ampliar fotografía del jugador"
          >
            <Image
              source={{ uri: player.foto }}
              style={styles.photo}
              resizeMode="cover"
            />
            <Text style={styles.zoomHint}>Pulsa la imagen para ampliarla</Text>
          </Pressable>
        ) : (
          <View style={styles.noPhoto}>
            <Text style={styles.message}>Sin fotografía</Text>
          </View>
        )}

        <Text style={styles.playerName}>{fullName}</Text>
        <Text style={styles.position}>{player.posicion || "-"}</Text>

        <Text style={styles.sectionTitle}>Información personal</Text>

        <InfoRow label="Nombre" value={player.nombre} />
        <InfoRow label="Apellidos" value={player.apellidos} />
        <InfoRow label="Dorsal" value={player.dorsal} />
        <InfoRow label="Posición" value={player.posicion} />
        <InfoRow label="Edad" value={player.edad} suffix=" años" />
        <InfoRow label="Altura" value={player.altura} suffix=" m" />
        <InfoRow label="Nacionalidad" value={player.nacionalidad} />

        <Text style={styles.sectionTitle}>Estadísticas</Text>

        <View style={styles.stats}>
          <StatCard label="Puntos" value={player.puntos} />
          <StatCard label="Asistencias" value={player.asistencias} />
          <StatCard label="Rebotes" value={player.rebotes} />
        </View>

        <Text style={styles.sectionTitle}>Biografía</Text>
        <Text style={styles.biography}>
          {player.biografia || 'Sin biografía disponible.'}
        </Text>

        <Text style={styles.sectionTitle}>Multimedia</Text>

        <Pressable
          style={({ pressed }) => [styles.multimediaButton, pressed && styles.botonPulsado]}
          onPress={() =>
            navigation.navigate('Multimedia', {
              jugador: player,
            })
          }
          accessibilityRole="button"
          accessibilityLabel="Ver multimedia del jugador"
        >
          <Text style={styles.multimediaButtonText}>
            Ver multimedia
          </Text>
        </Pressable>
      </View>

      <Modal
        visible={zoomVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomVisible(false)}
      >
        <View style={styles.modalBackground}>
          <Pressable
            style={[styles.closeButton, { top: insets.top + 12 }]}
            onPress={() => setZoomVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar fotografía ampliada"
          >
            <Text style={styles.closeText}>✕</Text>
          </Pressable>

          <Image
            source={{ uri: player.foto }}
            style={styles.zoomImage}
            resizeMode="contain"
          />

          <Text style={styles.modalCaption}>{fullName}</Text>
        </View>
      </Modal>
    </ScrollView>
  );
}

// Componente reutilizable para mostrar cada dato.
function InfoRow({ label, value, suffix = '' }) {
  const hasValue = value !== undefined && value !== null && value !== "";

  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>
        {hasValue ? `${value}${suffix}` : "-"}
      </Text>
    </View>
  );
}

// Componente reutilizable para las estadísticas.
function StatCard({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value ?? "-"}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#f1f5f9",
  },
  content: {
    padding: 16,
    paddingBottom: 36,
    alignItems: "center",
  },
  card: {
    width: "100%",
    maxWidth: 650,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#10213a",
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },
  dorsalBadge: {
    backgroundColor: "#ff7417",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  dorsalText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#ffffff",
  },
  photo: {
    width: "100%",
    height: 260,
    borderRadius: 12,
    backgroundColor: "#e2e8f0",
  },
  zoomHint: {
    marginTop: 8,
    fontSize: 12,
    textAlign: "center",
    color: "#ff7417",
  },
  noPhoto: {
    height: 160,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
  },
  playerName: {
    marginTop: 18,
    fontSize: 25,
    fontWeight: "700",
    color: "#10213a",
    textAlign: "center",
  },
  position: {
    marginTop: 5,
    textAlign: "center",
    fontSize: 15,
    color: "#64748b",
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "700",
    color: "#10213a",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    gap: 12,
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748b",
  },
  infoValue: {
    flex: 1,
    textAlign: "right",
    fontSize: 14,
    fontWeight: "600",
    color: "#10213a",
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    backgroundColor: "#fff1e6",
    borderRadius: 12,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#e96912",
  },
  statLabel: {
    marginTop: 4,
    fontSize: 12,
    color: "#64748b",
  },
  biography: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 23,
  },
  multimediaButton: {
    backgroundColor: "#ff7417",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 8,
  },
  multimediaButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  botonPulsado: {
    opacity: 0.7
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  message: {
    marginTop: 12,
    color: "#64748b",
    textAlign: "center",
  },
  error: {
    fontSize: 15,
    color: "#dc2626",
    textAlign: "center",
  },
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.94)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  closeButton: {
    position: "absolute",
    right: 20,
    zIndex: 2,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#334155",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "700",
  },
  zoomImage: {
    width: "100%",
    height: "75%",
  },
  modalCaption: {
    marginTop: 12,
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
