import React from "react";
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Image,
    Dimensions,
} from "react-native";

const { height } = Dimensions.get("window");

interface HeroSectionProps {
    onServicesPress: () => void;
}

export default function HeroSection({ onServicesPress }: HeroSectionProps) {
    return (
        <View style={styles.heroSection}>
            <Image
                source={require("@/assets/images/recicle.png")}
                style={styles.heroImage}
                resizeMode="cover"
            />

            <View style={styles.heroOverlay}>
                <Text style={styles.heroTitle}>
                    Transformando o Futuro com Sustentabilidade
                </Text>

                <Text style={styles.heroDescription}>
                    Promovemos a coleta seletiva, educação ambiental e
                    engajamento comunitário para um planeta mais verde.
                </Text>

                <TouchableOpacity 
                    style={styles.serviceButton}
                    onPress={onServicesPress}
                >
                    <Text style={styles.serviceButtonText}>
                        Nossos serviços
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    heroSection: {
        position: "relative",
        height: height * 0.6,
        width: "100%",
    },
    heroImage: {
        width: "100%",
        height: "100%",
    },
    heroOverlay: {
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 20,
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#ffffff",
        textAlign: "center",
        marginBottom: 20,
        lineHeight: 36,
        textShadowColor: "rgba(0, 0, 0, 0.5)",
        textShadowOffset: { width: 0.5, height: 0.5 },
        textShadowRadius: 0.5,
    },
    heroDescription: {
        fontSize: 16,
        color: "#ffffff",
        textAlign: "center",
        marginBottom: 30,
        lineHeight: 24,
        textShadowColor: "rgba(0, 0, 0, 0.5)",
        textShadowOffset: { width: 0.5, height: 0.5 },
        textShadowRadius: 0.5,
    },
    serviceButton: {
        backgroundColor: "#078428",
        paddingHorizontal: 30,
        paddingVertical: 15,
        borderRadius: 10,
        elevation: 3,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    serviceButtonText: {
        color: "#ffffff",
        fontSize: 16,
        fontWeight: "600",
        textAlign: "center",
    },
});
