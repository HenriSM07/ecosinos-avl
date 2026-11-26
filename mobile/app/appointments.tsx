import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
} from "react-native";
import Header from "@/components/Header";
import AppointmentCard from "@/components/AppointmentCard";
import CreateAppointmentModal from "@/components/CreateAppointmentModal";
import { useAppointment } from "@/hooks/useAppointment";
import { useAuth } from "@/hooks/useAuth";
import { useUser } from "@/hooks/useUser";
import { Appointment } from "@/utils/models/Appointment";
import { AppointmentStatus } from "@/utils/types/AppointmentStatus";

export default function Appointments() {
  const { user } = useAuth();
  const { getAllAppointments, updateAppointmentStatus, loading, error } =
    useAppointment();
  const { getUserById } = useUser();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  const [selectedAppointment, setSelectedAppointment] =
    useState<Appointment | null>(null);
  const [realWeight, setRealWeight] = useState("");

  const loadAppointments = useCallback(async () => {
    try {
      const response = await getAllAppointments(1, 50);
      if (response?.appointments) {
        setAppointments(response.appointments);
      }
      setHasLoaded(true);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar os agendamentos");
      setHasLoaded(true);
    }
  }, [getAllAppointments]);

  const loadUserRole = useCallback(async () => {
    if (user?._id) {
      const data = await getUserById(user._id);
      setUserRole(data?.role || null);
    }
  }, [user]);

  const handleStatusUpdated = (updatedAppointment: Appointment) => {
    setAppointments((prev) =>
      prev.map((app) =>
        app._id === updatedAppointment._id ? updatedAppointment : app
      )
    );
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAppointments();
    setRefreshing(false);
  };

  const handleCreateAppointment = () => {
    setShowCreateModal(true);
  };

  const handleAppointmentCreated = () => {
    setShowCreateModal(false);
    loadAppointments();
    Alert.alert("Sucesso", "Agendamento criado com sucesso!");
  };

  const handleConsumerUpdate = async (status: AppointmentStatus) => {
    if (!selectedAppointment) return;

    try {
      await updateAppointmentStatus(
        selectedAppointment._id,
        status,
        parseFloat(realWeight)
      );

      Alert.alert("Sucesso", "Agendamento atualizado!");
      setSelectedAppointment(null);
      setRealWeight("");
      loadAppointments();
    } catch (err: any) {
      Alert.alert(
        "Erro",
        err.message || "Não foi possível atualizar o agendamento"
      );
    }
  };

  useEffect(() => {
    loadAppointments();
    loadUserRole();
  }, []);

  useEffect(() => {
    if (error) {
      Alert.alert("Erro", error);
    }
  }, [error]);

  const getFilteredAppointments = (statusFilter: string) => {
    const statusMap: Record<string, string> = {
      "PENDING": "Pendente",
      "MATCHED": "Confirmado", 
      "COMPLETED": "Concluído",
      "CANCELLED": "Cancelado"
    };

    return appointments.filter((appointment) => 
      appointment.status === statusMap[statusFilter]
    );
  };

  const renderAppointmentList = (status: string, title: string) => {
    const filteredAppointments = getFilteredAppointments(status);

    if (filteredAppointments.length === 0) {
      return null;
    }

    return (
      <View style={styles.statusSection}>
        <Text style={styles.statusTitle}>{title}</Text>
        {filteredAppointments.map((item) => (
          <View key={item._id} style={{ marginBottom: 12 }}>
            <AppointmentCard
              appointment={item}
              onStatusUpdated={handleStatusUpdated}
            />
            {userRole === "COLETOR" &&
              item.status === "Pendente" && (
                <TouchableOpacity
                  style={styles.consumerButton}
                  onPress={() => setSelectedAppointment(item)}
                >
                  <Text style={styles.consumerButtonText}>Agendar Coleta</Text>
                </TouchableOpacity>
              )}
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Header />

      <View style={styles.content}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Agendamentos</Text>

          {userRole === "FORNECEDOR" && (
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleCreateAppointment}
            >
              <Text style={styles.createButtonText}>+ Novo Agendamento</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading && !hasLoaded ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#078428" />
            <Text style={styles.loadingText}>Carregando agendamentos...</Text>
          </View>
        ) : appointments.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Nenhum agendamento encontrado.</Text>
            {userRole === "FORNECEDOR" && (
              <Text style={styles.emptySubtext}>
                Clique em "Novo Agendamento" para criar seu primeiro
                agendamento.
              </Text>
            )}
          </View>
        ) : (
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={["#078428"]}
                tintColor="#078428"
              />
            }
            showsVerticalScrollIndicator={false}
          >
            {renderAppointmentList("PENDING", "Pendentes")}
            {renderAppointmentList("MATCHED", "Confirmados")}
            {renderAppointmentList("COMPLETED", "Concluídos")}
            {renderAppointmentList("CANCELLED", "Cancelados")}
          </ScrollView>
        )}
      </View>

      <CreateAppointmentModal
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleAppointmentCreated}
      />

      <Modal visible={!!selectedAppointment} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Atualizar Agendamento</Text>

            <Text style={styles.label}>Peso Real (kg)</Text>
            <TextInput
              style={styles.input}
              value={realWeight}
              onChangeText={setRealWeight}
              keyboardType="numeric"
              placeholder="Ex: 13"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#078428" }]}
                onPress={() => handleConsumerUpdate(AppointmentStatus.MATCHED)}
              >
                <Text style={styles.actionText}>Confirmar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#0077cc" }]}
                onPress={() =>
                  handleConsumerUpdate(AppointmentStatus.COMPLETED)
                }
              >
                <Text style={styles.actionText}>Concluir</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: "#cc0000" }]}
                onPress={() =>
                  handleConsumerUpdate(AppointmentStatus.CANCELLED)
                }
              >
                <Text style={styles.actionText}>Cancelar</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedAppointment(null)}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fa" },
  content: { flex: 1, padding: 20 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "bold", color: "#333" },
  createButton: {
    backgroundColor: "#078428",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  createButtonText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
  },
  loadingText: { fontSize: 16, color: "#666" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    textAlign: "center",
    marginBottom: 8,
  },
  emptySubtext: { fontSize: 14, color: "#999", textAlign: "center" },
  statusSection: { marginBottom: 20 },
  statusTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
    paddingLeft: 4,
  },
  consumerButton: {
    backgroundColor: "#078428",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
  },
  consumerButtonText: { color: "#fff", fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    width: "90%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "center",
  },
  label: { fontSize: 14, marginBottom: 6, color: "#333" },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
    alignItems: "center",
  },
  actionText: { color: "#fff", fontWeight: "600" },
  closeButton: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
  },
  closeButtonText: { color: "#333", fontWeight: "600" },
});