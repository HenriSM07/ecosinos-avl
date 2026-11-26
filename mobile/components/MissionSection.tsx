import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MissionSection() {
    return (
        <View style={styles.missionSection}>
            <Text style={styles.missionTitle}>Nossa missão</Text>

            <Text style={styles.missionDescription}>
                O EcoSinos é uma plataforma dedicada a promover a
                sustentabilidade ambiental através de práticas inovadoras de
                educação comunitária e engajamento social.
            </Text>

            <View style={styles.missionTopics}>
                <View style={styles.topicItem}>
                    <View style={styles.topicHeader}>
                        <Ionicons
                            name="leaf"
                            size={24}
                            color="#078428"
                            style={styles.topicIcon}
                        />
                        <Text style={styles.topicTitle}>
                            Coleta Inteligente
                        </Text>
                    </View>
                    <Text style={styles.topicDescription}>
                        Rotas eficientes com participação comunitária para
                        máxima eficácia na coleta seletiva.
                    </Text>
                </View>

                <View style={styles.topicItem}>
                    <View style={styles.topicHeader}>
                        <Ionicons
                            name="school"
                            size={24}
                            color="#078428"
                            style={styles.topicIcon}
                        />
                        <Text style={styles.topicTitle}>
                            Educação ambiental
                        </Text>
                    </View>
                    <Text style={styles.topicDescription}>
                        Campanhas educativas sobre práticas sustentáveis e
                        consumo consciente.
                    </Text>
                </View>

                <View style={styles.topicItem}>
                    <View style={styles.topicHeader}>
                        <Ionicons
                            name="people"
                            size={24}
                            color="#078428"
                            style={styles.topicIcon}
                        />
                        <Text style={styles.topicTitle}>Comunidade Ativa</Text>
                    </View>
                    <Text style={styles.topicDescription}>
                        Engajamento comunitário através de ações coletivas e
                        participação voluntária.
                    </Text>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    missionSection: {
        backgroundColor: "#ffffff",
        paddingHorizontal: 20,
        paddingVertical: 30,
        marginTop: 20,
    },
    missionTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#000000",
        marginBottom: 15,
        textAlign: "left",
    },
    missionDescription: {
        fontSize: 16,
        color: "#757575",
        lineHeight: 24,
        marginBottom: 30,
        textAlign: "left",
    },
    missionTopics: {
        gap: 25,
    },
    topicItem: {
        marginBottom: 20,
    },
    topicHeader: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    topicIcon: {
        marginRight: 12,
    },
    recycleIcon: {
        fontSize: 24,
        marginRight: 12,
        color: "#078428",
    },
    topicTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#000000",
        textAlign: "left",
        flex: 1,
    },
    topicDescription: {
        fontSize: 16,
        color: "#757575",
        lineHeight: 20,
        textAlign: "left",
        marginLeft: 36,
    },
});
