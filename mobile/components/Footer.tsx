import React from "react";
import { View, StyleSheet, TouchableOpacity, Image } from "react-native";
import { router } from "expo-router";

export default function Footer() {
    const handleLogoPress = () => {
        router.push("/");
    };

    return (
        <View style={styles.footer}>
            <TouchableOpacity
                style={styles.logoContainer}
                onPress={handleLogoPress}
                activeOpacity={0.8}>
                <Image
                    source={require("@/assets/images/logo.png")}
                    style={styles.logo}
                    resizeMode="contain"
                />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    footer: {
        backgroundColor: "#078428",
        paddingVertical: 12,
        alignItems: "center",
        justifyContent: "center",
        height: 60,
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    logoContainer: {
        alignItems: "center",
        justifyContent: "center",
    },
    logo: {
        width: 30,
        height: 30,
    },
});
