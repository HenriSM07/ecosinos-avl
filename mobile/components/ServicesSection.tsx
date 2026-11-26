import React, { useState } from "react";
import { StyleSheet, View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

interface AccordionItemProps {
    title: string;
    description: string;
    icon: string;
    isExpanded: boolean;
    onToggle: () => void;
}

function AccordionItem({
    title,
    description,
    icon,
    isExpanded,
    onToggle,
}: AccordionItemProps) {
    return (
        <View style={styles.accordionItem}>
            <TouchableOpacity
                style={styles.accordionHeader}
                onPress={onToggle}
                activeOpacity={0.7}>
                <View style={styles.accordionTitleContainer}>
                    <Text style={styles.accordionIcon}>{icon}</Text>
                    <Text style={styles.accordionTitle}>{title}</Text>
                </View>
                <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={20}
                    color="#078428"
                />
            </TouchableOpacity>

            {isExpanded && (
                <View style={styles.accordionContent}>
                    <Text style={styles.accordionDescription}>
                        {description}
                    </Text>
                </View>
            )}
        </View>
    );
}

export default function ServicesSection() {
    const [expandedItems, setExpandedItems] = useState<number[]>([]);

    const services = [
        {
            id: 0,
            icon: "📍",
            title: "Mapa de Pontos de Coleta",
            description:
                "Explore nossa rede completa de pontos de coleta seletiva em tempo real. Encontre o ponto mais próximo de você, visualize horários de funcionamento e tipos de materiais aceitos. Navegue pelo mapa interativo e descubra como contribuir para a sustentabilidade da sua comunidade.",
        },
        {
            id: 1,
            icon: "📝",
            title: "Cadastro de Pontos de Coleta",
            description:
                "Ajude a expandir nossa rede sustentável! Cadastre novos pontos de coleta em sua região. Seja parte ativa da transformação ambiental do Vale dos Sinos.",
        },
        {
            id: 2,
            icon: "♻️",
            title: "Conexão Sustentável",
            description:
                "Conectamos pessoas e instituições que possuem resídos recicláveis com entidades, cooperativas e consumidores que podem reaproveitá-los, promovendo uma economia circular e mais consciente.",
        },
    ];

    const toggleAccordion = (id: number) => {
        setExpandedItems((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    return (
        <View style={styles.servicesSection}>
            <Text style={styles.servicesTitle}>Nossos serviços</Text>

            <View style={styles.accordionContainer}>
                {services.map((service) => (
                    <AccordionItem
                        key={service.id}
                        icon={service.icon}
                        title={service.title}
                        description={service.description}
                        isExpanded={expandedItems.includes(service.id)}
                        onToggle={() => toggleAccordion(service.id)}
                    />
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    servicesSection: {
        backgroundColor: "#f8f9fa",
        paddingHorizontal: 20,
        paddingVertical: 30,
        marginTop: 20,
    },
    servicesTitle: {
        fontSize: 24,
        fontWeight: "bold",
        color: "#000000",
        marginBottom: 25,
        textAlign: "left",
    },
    accordionContainer: {
        gap: 12,
    },
    accordionItem: {
        backgroundColor: "#ffffff",
        borderRadius: 12,
        overflow: "hidden",
        elevation: 2,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    accordionHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingVertical: 18,
        backgroundColor: "#ffffff",
    },
    accordionTitleContainer: {
        flexDirection: "row",
        alignItems: "center",
        flex: 1,
    },
    accordionIcon: {
        fontSize: 20,
        marginRight: 12,
    },
    accordionTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#333333",
        flex: 1,
    },
    accordionContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: "#fafafa",
    },
    accordionDescription: {
        fontSize: 14,
        color: "#666666",
        lineHeight: 20,
        textAlign: "left",
    },
});
