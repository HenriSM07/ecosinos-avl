import React, { useRef } from "react";
import { StyleSheet, View, ScrollView } from "react-native";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import MissionSection from "@/components/MissionSection";
import ServicesSection from "@/components/ServicesSection";
import MapSection from "@/components/MapSection";
import Footer from "@/components/Footer";

export default function HomeScreen() {
    const scrollViewRef = useRef<ScrollView>(null);
    const servicesSectionRef = useRef<View>(null);

    const scrollToServices = () => {
        servicesSectionRef.current?.measureLayout(
            scrollViewRef.current?.getInnerViewNode(),
            (x, y) => {
                scrollViewRef.current?.scrollTo({ y, animated: true });
            }
        );
    };

    return (
        <View style={styles.container}>
            <Header />
            <ScrollView 
                ref={scrollViewRef} 
                style={styles.content}
            >
                <HeroSection onServicesPress={scrollToServices} />
                <MissionSection />
                <View ref={servicesSectionRef}>
                    <ServicesSection />
                </View>
                <MapSection />
                <Footer />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    content: {
        flex: 1,
    },
});