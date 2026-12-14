import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { VideoView, useVideoPlayer } from 'expo-video';
import { useEvent } from 'expo';
import { SymbolView } from 'expo-symbols';

const ICONOS = {
  retroceder: { ios: 'gobackward.10', android: 'replay_10', web: 'replay_10' },
  reproducir: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  pausar: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  avanzar: { ios: 'goforward.10', android: 'forward_10', web: 'forward_10' },
  reiniciar: { ios: 'arrow.counterclockwise', android: 'replay', web: 'replay'  },
};

function BotonControl({ icono, onPress, accessibilityLabel }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.boton, pressed && styles.botonPulsado]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <SymbolView name={icono} tintColor="#FFFFFF" size={28}/>
    </Pressable>
  );
}

export default function MultimediaScreen({ route }) {
  const { jugador } = route.params;

  const videoUrl = jugador?.videoUrl ?? null;

  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
  });

  const { isPlaying } = useEvent(player, 'playingChange', {
    isPlaying: player.playing,
  });

  const alternarReproduccion = () => {
    if (isPlaying) {
      player.pause();
    } else if (player.duration > 0 && player.currentTime >= player.duration) {
      player.replay();
    } else {
      player.play();
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contenido}
    >
      <Text style={styles.titulo}>En la cancha</Text>

      {videoUrl ? (
        <>
          <VideoView
            style={styles.videoContainer}
            player={player}
            fullscreenOptions={{ enable: true }}
            allowsPictureInPicture
            nativeControls={false}
          />

          <View style={styles.controles}>
            <BotonControl
              icono={ICONOS.retroceder}
              onPress={() => player.seekBy(-10)}
              accessibilityLabel="Retroceder 10 segundos"
            />

            <BotonControl
              icono={isPlaying ? ICONOS.pausar : ICONOS.reproducir}
              onPress={alternarReproduccion}
              accessibilityLabel={isPlaying ? 'Pausar' : 'Reproducir'}
            />

            <BotonControl
              icono={ICONOS.avanzar}
              onPress={() => player.seekBy(10)}
              accessibilityLabel="Avanzar 10 segundos"
            />

            <BotonControl
              icono={ICONOS.reiniciar}
              onPress={() => player.replay()}
              accessibilityLabel="Reiniciar vídeo"
            />
          </View>
        </>
      ) : (
        <View style={[styles.videoContainer, styles.sinVideo]}>
          <Text style={styles.sinVideoTexto}>
            Este jugador todavía no tiene vídeo.
          </Text>
        </View>
      )}

      <Text style={styles.nombre}>{jugador.nombre}</Text>

      <Text style={styles.descripcion}>
        {jugador.biografia}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  contenido: {
    padding: 20,
    paddingBottom: 40,
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 20,
  },
  videoContainer: {
    width: '100%',
    height: 220,
    borderRadius: 10,
    marginBottom: 20,
    backgroundColor: '#0F172A',
  },
  controles: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 28,
  },
  boton: {
    backgroundColor: '#F97316',
    width: 64,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonPulsado: {
    opacity: 0.7,
  },
  sinVideo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sinVideoTexto: {
    color: '#CBD5E1',
    fontSize: 15,
  },
  nombre: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 10,
  },
  descripcion: {
    color: '#64748B',
    fontSize: 15,
    lineHeight: 22,
  },
});
