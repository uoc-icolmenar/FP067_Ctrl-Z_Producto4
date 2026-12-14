import { Pressable, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { SymbolView } from "expo-symbols";

const ICONOS_INICIO = { ios: 'house.fill', android: 'home', web: 'home' };

export default function HomeButton({ tintColor = '#FFFFFF' }) {
    const navigation = useNavigation();

    return (
        <Pressable
            onPress={() => navigation.popToTop()}
            style={({ pressed }) => [styles.boton, pressed && styles.pulsado]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Volver al incio"
        >
            <SymbolView name={ICONOS_INICIO} tintColor={tintColor} size={24} />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    boton: {
        paddingHorizontal: 4,
    },
    pulsado: {
        opacity: 0.6,
    },
});