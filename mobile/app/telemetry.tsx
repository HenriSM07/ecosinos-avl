import React from "react";
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useTelemetry, TelemetryEventKind } from "@/hooks/useTelemetry";

function eventColor(kind: TelemetryEventKind) {
  switch (kind) {
    case "sent":
      return "#078428";
    case "synced":
      return "#1565C0";
    case "buffered":
      return "#E09F00";
    case "error":
      return "#D32F2F";
    default:
      return "#666666";
  }
}

function eventIcon(kind: TelemetryEventKind) {
  switch (kind) {
    case "sent":
      return "radio-outline" as const;
    case "synced":
      return "cloud-upload-outline" as const;
    case "buffered":
      return "save-outline" as const;
    case "error":
      return "alert-circle-outline" as const;
    default:
      return "information-circle-outline" as const;
  }
}

export default function TelemetryScreen() {
  const {
    isTracking,
    lastPoint,
    sentCount,
    pendingCount,
    events,
    permissionError,
    deviceId,
    startTracking,
    stopTracking,
    trySyncQueue,
  } = useTelemetry();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#078428" />
          <Text style={styles.backButtonText}>Voltar</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Telemetria (Beta)</Text>

        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.subtitle}>
          Emissor de telemetria do protótipo EcoSinos: captura a posição, a
          velocidade e a direção deste dispositivo e as envia ao backend em
          tempo real, armazenando-as localmente quando não houver conexão
          disponível.
        </Text>

        {deviceId && (
          <Text style={styles.deviceIdText}>
            ID deste dispositivo: {deviceId}
          </Text>
        )}

        {permissionError && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={20} color="#D32F2F" />
            <Text style={styles.errorBoxText}>{permissionError}</Text>
          </View>
        )}

        <View style={styles.statusRow}>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Status</Text>
            <View style={styles.statusValueRow}>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: isTracking ? "#078428" : "#999999" },
                ]}
              />
              <Text style={styles.statusValue}>
                {isTracking ? "Rastreando" : "Parado"}
              </Text>
            </View>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Enviados (tempo real)</Text>
            <Text style={styles.statusValue}>{sentCount}</Text>
          </View>
          <View style={styles.statusCard}>
            <Text style={styles.statusLabel}>Na fila (offline)</Text>
            <Text style={styles.statusValue}>{pendingCount}</Text>
          </View>
        </View>

        {lastPoint && (
          <View style={styles.lastPointBox}>
            <Text style={styles.lastPointLabel}>Última posição capturada</Text>
            <Text style={styles.lastPointText}>
              lat {lastPoint.lat.toFixed(6)} · lng {lastPoint.lng.toFixed(6)}
            </Text>
            <Text style={styles.lastPointText}>
              velocidade:{" "}
              {lastPoint.speed !== null
                ? `${(lastPoint.speed * 3.6).toFixed(1)} km/h`
                : "indisponível"}
            </Text>
            <Text style={styles.lastPointText}>
              direção:{" "}
              {lastPoint.heading !== null
                ? `${lastPoint.heading.toFixed(0)}°`
                : "indisponível"}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.mainButton, isTracking && styles.mainButtonStop]}
          onPress={isTracking ? stopTracking : startTracking}
        >
          <Ionicons
            name={isTracking ? "stop-circle" : "play-circle"}
            size={22}
            color="#ffffff"
          />
          <Text style={styles.mainButtonText}>
            {isTracking ? "Parar rastreamento" : "Iniciar rastreamento"}
          </Text>
        </TouchableOpacity>

        {pendingCount > 0 && (
          <TouchableOpacity style={styles.secondaryButton} onPress={trySyncQueue}>
            <Ionicons name="sync" size={18} color="#078428" />
            <Text style={styles.secondaryButtonText}>
              Tentar sincronizar agora ({pendingCount})
            </Text>
          </TouchableOpacity>
        )}

        <Text style={styles.logTitle}>Registro de eventos</Text>
        {events.length === 0 && (
          <Text style={styles.logEmpty}>
            Nenhum evento ainda. Toque em "Iniciar rastreamento" para começar.
          </Text>
        )}
        {events.map((event, index) => (
          <View key={`${event.at}-${index}`} style={styles.logItem}>
            <Ionicons
              name={eventIcon(event.kind)}
              size={16}
              color={eventColor(event.kind)}
              style={styles.logIcon}
            />
            <View style={styles.logTextWrapper}>
              <Text style={styles.logText}>{event.message}</Text>
              <Text style={styles.logTime}>
                {new Date(event.at).toLocaleTimeString()}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButtonText: {
    color: "#078428",
    marginLeft: 4,
    fontSize: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000000",
  },
  placeholder: {
    width: 70,
  },
  content: {
    padding: 20,
    paddingBottom: 60,
  },
  subtitle: {
    fontSize: 14,
    color: "#555555",
    lineHeight: 20,
    marginBottom: 4,
  },
  deviceIdText: {
    fontSize: 12,
    color: "#999999",
    marginBottom: 16,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fdecea",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorBoxText: {
    color: "#D32F2F",
    marginLeft: 8,
    flex: 1,
  },
  statusRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  statusCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 12,
    marginRight: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  statusLabel: {
    fontSize: 11,
    color: "#777777",
    marginBottom: 4,
  },
  statusValueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusValue: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222222",
  },
  lastPointBox: {
    backgroundColor: "#ffffff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: "#078428",
  },
  lastPointLabel: {
    fontSize: 12,
    color: "#777777",
    marginBottom: 4,
  },
  lastPointText: {
    fontSize: 14,
    color: "#222222",
  },
  mainButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#078428",
    borderRadius: 10,
    paddingVertical: 14,
    marginBottom: 10,
  },
  mainButtonStop: {
    backgroundColor: "#D32F2F",
  },
  mainButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
    marginLeft: 8,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#078428",
    borderRadius: 10,
    paddingVertical: 10,
    marginBottom: 20,
  },
  secondaryButtonText: {
    color: "#078428",
    marginLeft: 6,
    fontWeight: "500",
  },
  logTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222222",
    marginBottom: 8,
    marginTop: 8,
  },
  logEmpty: {
    color: "#999999",
    fontSize: 13,
  },
  logItem: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderRadius: 8,
    padding: 10,
    marginBottom: 6,
  },
  logIcon: {
    marginRight: 8,
    marginTop: 2,
  },
  logTextWrapper: {
    flex: 1,
  },
  logText: {
    fontSize: 13,
    color: "#333333",
  },
  logTime: {
    fontSize: 11,
    color: "#999999",
    marginTop: 2,
  },
});
