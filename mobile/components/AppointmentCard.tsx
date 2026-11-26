import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Appointment } from "@/utils/models/Appointment";
import { WasteType } from "@/utils/types/WasteType";
import { AppointmentStatus } from "@/utils/types/AppointmentStatus";
import { UserRole } from "@/utils/types/UserRole";
import { useAppointment } from "@/hooks/useAppointment";
import { useUser } from "@/hooks/useUser";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AppointmentCardProps {
  appointment: Appointment;
  onStatusUpdated?: (updated: Appointment) => void;
}

export default function AppointmentCard({ appointment, onStatusUpdated }: AppointmentCardProps) {
  const { updateAppointmentStatus, loading: updating } = useAppointment();
  const { getUserById } = useUser();
  const [isCollector, setIsCollector] = useState(false);
  const [editing, setEditing] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<AppointmentStatus>(appointment.status);
  const [actualWeight, setActualWeight] = useState<string>(
    appointment.actualWeightKg ? appointment.actualWeightKg.toString() : ""
  );

  useEffect(() => {
    const checkUserRole = async () => {
      const token = await AsyncStorage.getItem("token");
      if (!token) return;

      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const userId = payload.id;
        const user = await getUserById(userId);
        setIsCollector(user?.role === UserRole.COLETOR);
      } catch (error) {
        console.error("Erro ao verificar role do usuário:", error);
      }
    };

    checkUserRole();
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAddress = (address: any) => {
    const parts = [];
    if (address.street && address.number) {
      parts.push(`${address.street}, ${address.number}`);
    }
    if (address.neighborhood) {
      parts.push(address.neighborhood);
    }
    if (address.city && address.state) {
      parts.push(`${address.city} - ${address.state}`);
    }
    return parts.length > 0 ? parts.join(", ") : "Endereço não informado";
  };

  const getStatusColor = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.PENDING:
        return "#f39c12";
      case AppointmentStatus.MATCHED:
        return "#3498db";
      case AppointmentStatus.COMPLETED:
        return "#27ae60";
      case AppointmentStatus.CANCELLED:
        return "#e74c3c";
      default:
        return "#f39c12";
    }
  };

  const getStatusText = (status: AppointmentStatus) => {
    switch (status) {
      case AppointmentStatus.PENDING:
        return "Pendente";
      case AppointmentStatus.MATCHED:
        return "Confirmado";
      case AppointmentStatus.COMPLETED:
        return "Concluído";
      case AppointmentStatus.CANCELLED:
        return "Cancelado";
      default:
        return "Pendente";
    }
  };

  const getWasteTypeText = (wasteType: WasteType) => {
    switch (wasteType) {
      case WasteType.ORGANIC:
        return "Orgânico";
      case WasteType.RECYCLABLE:
        return "Reciclável";
      case WasteType.GLASS:
        return "Vidro";
      case WasteType.PLASTIC:
        return "Plástico";
      case WasteType.PAPER:
        return "Papel";
      case WasteType.METAL:
        return "Metal";
      case WasteType.ELECTRONIC:
        return "Eletrônico";
      default:
        return wasteType;
    }
  };

  const handleUpdateStatus = async () => {
  if (!appointment._id) return;

  const weight = actualWeight ? parseFloat(actualWeight.replace(",", ".")) : undefined;

  if (
    selectedStatus === AppointmentStatus.COMPLETED &&
    (weight === undefined || weight <= 0)
  ) {
    Alert.alert("Erro", "Informe um peso real válido para concluir o agendamento.");
    return;
  }

  const token = await AsyncStorage.getItem("token");
  if (!token) {
    Alert.alert("Erro", "Usuário não autenticado");
    return;
  }

  let userId: string | undefined;
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    userId = payload.id;
  } catch (error) {
    Alert.alert("Erro", "Token inválido");
    return;
  }

  try {
    const result = await updateAppointmentStatus(
      appointment._id,
      selectedStatus,
      weight,
      userId,
    );

    if (result?.appointment) {
      Alert.alert("Sucesso", result.message || "Status atualizado com sucesso.");
      if (onStatusUpdated) {
        onStatusUpdated(result.appointment);
      }
      setEditing(false);
    }
  } catch (error: any) {
    Alert.alert("Erro", error.message || "Falha ao atualizar status.");
  }
};

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.pointName}>{appointment.collectionPoint.name}</Text>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(appointment.status) },
          ]}
        >
          <Text style={styles.statusText}>{getStatusText(appointment.status)}</Text>
        </View>
      </View>

      <Text style={styles.address}>{formatAddress(appointment.collectionPoint.address)}</Text>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Fornecedor:</Text>
        <Text style={styles.infoValue}>{appointment.provider.name}</Text>
      </View>

      {appointment.consumer && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Coletor:</Text>
          <Text style={styles.infoValue}>{appointment.consumer.name}</Text>
        </View>
      )}

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Tipo de resíduo:</Text>
        <Text style={styles.infoValue}>{getWasteTypeText(appointment.wasteType)}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Peso estimado:</Text>
        <Text style={styles.infoValue}>{appointment.estimatedWeightKg} kg</Text>
      </View>

      {appointment.actualWeightKg && (
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Peso real:</Text>
          <Text style={styles.infoValue}>{appointment.actualWeightKg} kg</Text>
        </View>
      )}

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Data:</Text>
        <Text style={styles.infoValue}>{formatDate(appointment.date)}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Horário:</Text>
        <Text style={styles.infoValue}>{formatTime(appointment.date)}</Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.infoLabel}>Situação:</Text>
        <Text style={styles.infoValue}>{appointment.done ? "Finalizado" : "Em andamento"}</Text>
      </View>

      {isCollector && !editing && (
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            setEditing(true);
            setSelectedStatus(appointment.status);
            setActualWeight(
              appointment.actualWeightKg ? appointment.actualWeightKg.toString() : ""
            );
          }}
        >
          <Text style={styles.editButtonText}>Editar Status e Peso</Text>
        </TouchableOpacity>
      )}

      {isCollector && editing && (
        <View style={styles.editForm}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status</Text>
            <Picker
              selectedValue={selectedStatus}
              onValueChange={(itemValue: AppointmentStatus) => setSelectedStatus(itemValue as AppointmentStatus)}
              style={styles.picker}
            >
              <Picker.Item label="Pendente" value={AppointmentStatus.PENDING} />
              <Picker.Item label="Confirmado" value={AppointmentStatus.MATCHED} />
              <Picker.Item label="Concluído" value={AppointmentStatus.COMPLETED} />
              <Picker.Item label="Cancelado" value={AppointmentStatus.CANCELLED} />
            </Picker>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Peso Real (kg)</Text>
            <TextInput
              style={styles.input}
              value={actualWeight}
              onChangeText={setActualWeight}
              keyboardType="numeric"
              placeholder="Ex: 10.5"
            />
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => setEditing(false)}
              disabled={updating}
            >
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.saveButton]}
              onPress={handleUpdateStatus}
              disabled={updating}
            >
              {updating ? (
                <Text style={styles.buttonText}>Salvando...</Text>
              ) : (
                <Text style={styles.buttonText}>Salvar</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  pointName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  address: {
    fontSize: 14,
    color: "#757575",
    marginBottom: 12,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: "row",
    marginBottom: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    fontWeight: "500",
    width: 100,
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    flex: 1,
  },
  editButton: {
    backgroundColor: "#078428",
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  editButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  editForm: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  inputGroup: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 10,
    fontSize: 16,
  },
  picker: {
    height: 50,
    width: "100%",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  actionButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#989898",
  },
  saveButton: {
    backgroundColor: "#078428",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});