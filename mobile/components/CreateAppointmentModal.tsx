import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  TextInput,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useAppointment } from "@/hooks/useAppointment";
import { useCollectionPoint } from "@/hooks/useCollectionPoint";
import { WasteType } from "@/utils/types/WasteType";
import { useAuth } from "@/hooks/useAuth";

interface CreateAppointmentModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateAppointmentModal: React.FC<CreateAppointmentModalProps> = ({
  visible,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();
  const { createAppointment, loading } = useAppointment();
  const { getCollectionPointsByUserId, loading: loadingPoints } = useCollectionPoint();

  const [collectionPoints, setCollectionPoints] = useState<any[]>([]);
  const [selectedPoint, setSelectedPoint] = useState("");
  const [wasteType, setWasteType] = useState("");
  const [estimatedWeight, setEstimatedWeight] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [dateTime, setDateTime] = useState<Date | null>(null);

  const [dateText, setDateText] = useState("");
  const [timeText, setTimeText] = useState("");

  useEffect(() => {
    if (visible) {
      loadCollectionPoints();
    }
  }, [visible]);

  const loadCollectionPoints = async () => {
    try {
      const response = await getCollectionPointsByUserId(user?._id || "");
      if (response?.collectionPoints) {
        setCollectionPoints(response.collectionPoints);
      }
    } catch (error) {
      console.error("Erro ao carregar pontos de coleta:", error);
    }
  };

  const nowPlus1Min = () => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 1);
    return d;
  };

  const ensureFuture = (dt: Date) => dt.getTime() >= nowPlus1Min().getTime();

  const handleDateChange = (_: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (!selectedDate) return;

    const base = dateTime ? new Date(dateTime) : new Date();
    const updated = new Date(selectedDate);
    updated.setHours(base.getHours(), base.getMinutes(), 0, 0);

    if (!ensureFuture(updated)) {
      Alert.alert("Data inválida", "Escolha uma data a partir de agora.");
      return;
    }
    setDateTime(updated);
  };

  const handleTimeChange = (_: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (!selectedTime) return;

    const base = dateTime ? new Date(dateTime) : new Date();
    const updated = new Date(base);
    updated.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);

    if (!ensureFuture(updated)) {
      Alert.alert("Horário inválido", "Escolha um horário no futuro.");
      return;
    }
    setDateTime(updated);
  };

  const handleDateTextChange = (text: string) => {
    let formatted = text.replace(/\D/g, "");
    if (formatted.length >= 3) {
      formatted = formatted.slice(0, 2) + "/" + formatted.slice(2);
    }
    if (formatted.length >= 6) {
      formatted = formatted.slice(0, 5) + "/" + formatted.slice(5, 9);
    }
    setDateText(formatted);
  };

  useEffect(() => {
    if (Platform.OS !== "web") return;
    if (!dateText || !timeText) return;

    const dateParts = dateText.split("/");
    if (dateParts.length !== 3) return;

    const [d, m, y] = dateParts.map((v) => parseInt(v, 10));
    const [hh, mm] = timeText.split(":").map((v) => parseInt(v, 10));

    if (
      Number.isFinite(y) &&
      Number.isFinite(m) &&
      Number.isFinite(d) &&
      Number.isFinite(hh) &&
      Number.isFinite(mm)
    ) {
      const candidate = new Date(y, m - 1, d, hh, mm, 0, 0);
      if (isNaN(candidate.getTime())) return;
      if (!ensureFuture(candidate)) return;
      setDateTime(candidate);
    }
  }, [dateText, timeText]);

  const handleWeightChange = (txt: string) => {
    const clean = txt.replace(",", ".");
    setEstimatedWeight(clean);
  };

  const handleSubmit = async () => {
    if (!user?._id) {
      Alert.alert("Erro", "Você precisa estar logado para criar agendamento.");
      return;
    }
    if (!selectedPoint || !wasteType || !estimatedWeight || !dateTime) {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }
    const weight = parseFloat(estimatedWeight);
    if (!Number.isFinite(weight) || weight <= 0) {
      Alert.alert("Erro", "Peso estimado precisa ser um número maior que zero.");
      return;
    }
    if (!ensureFuture(dateTime)) {
      Alert.alert("Erro", "A data/hora deve ser no futuro.");
      return;
    }

    try {
      await createAppointment({
        provider: user._id,
        collectionPoint: selectedPoint,
        wasteType,
        estimatedWeightKg: weight,
        date: dateTime.toISOString(),
      });

      onSuccess();
      resetForm();
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao criar agendamento");
    }
  };

  const resetForm = () => {
    setSelectedPoint("");
    setWasteType("");
    setEstimatedWeight("");
    setDateTime(null);
    setDateText("");
    setTimeText("");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Novo Agendamento</Text>

          <ScrollView style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ponto de Coleta *</Text>
              {loadingPoints ? (
                <ActivityIndicator size="small" color="#078428" />
              ) : (
                <ScrollView style={styles.pickerContainer}>
                  {collectionPoints.map((point) => (
                    <TouchableOpacity
                      key={point._id}
                      style={[
                        styles.pickerOption,
                        selectedPoint === point._id && styles.pickerOptionSelected,
                      ]}
                      onPress={() => setSelectedPoint(point._id)}
                    >
                      <Text style={styles.pickerOptionText}>{point.name}</Text>
                      <Text style={styles.pickerOptionAddress}>
                        {point.address.street}, {point.address.number} - {point.address.neighborhood}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Tipo de Resíduo *</Text>
              <ScrollView style={styles.pickerContainer} horizontal>
                {Object.values(WasteType).map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.wasteTypeOption,
                      wasteType === type && styles.wasteTypeOptionSelected,
                    ]}
                    onPress={() => setWasteType(type)}
                  >
                    <Text
                      style={[
                        styles.wasteTypeText,
                        wasteType === type && styles.wasteTypeTextSelected,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Peso Estimado (kg) *</Text>
              <TextInput
                style={styles.input}
                value={estimatedWeight}
                onChangeText={handleWeightChange}
                placeholder="Ex: 5.5"
                keyboardType="numeric"
                inputMode="decimal"
              />
            </View>

            {Platform.OS === "web" ? (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Data *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="DD/MM/YYYY"
                    value={dateText}
                    onChangeText={handleDateTextChange}
                  />
                  {dateText && !/^\d{2}\/\d{2}\/\d{4}$/.test(dateText) && (
                    <Text style={{ color: 'red', fontSize: 12, marginTop: 4 }}>
                      Formato inválido. Use DD/MM/YYYY.
                    </Text>
                  )}
                </View>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Hora *</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="HH:MM"
                    value={timeText}
                    onChangeText={setTimeText}
                  />
                </View>
                {dateTime && (
                  <Text style={styles.previewText}>
                    {dateTime.toLocaleDateString("pt-BR")}{" "}
                    {dateTime.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                  </Text>
                )}
              </>
            ) : (
              <>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Data *</Text>
                  <TouchableOpacity style={styles.input} onPress={() => setShowDatePicker(true)}>
                    <Text>
                      {dateTime ? dateTime.toLocaleDateString("pt-BR") : "Selecionar Data"}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Horário *</Text>
                  <TouchableOpacity style={styles.input} onPress={() => setShowTimePicker(true)}>
                    <Text>
                      {dateTime
                        ? dateTime.toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Selecionar Hora"}
                    </Text>
                  </TouchableOpacity>
                </View>

                {showDatePicker && (
                  <DateTimePicker
                    value={dateTime || nowPlus1Min()}
                    mode="date"
                    display={Platform.OS === "ios" ? "inline" : "default"}
                    minimumDate={nowPlus1Min()}
                    onChange={handleDateChange}
                  />
                )}

                {showTimePicker && (
                  <DateTimePicker
                    value={dateTime || nowPlus1Min()}
                    mode="time"
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={handleTimeChange}
                  />
                )}
              </>
            )}
          </ScrollView>

          <View style={styles.modalButtons}>
            <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={handleClose}>
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modalButton, styles.submitButton]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Criar Agendamento</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    width: "90%",
    maxHeight: "80%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 20,
    textAlign: "center",
  },
  form: {
    maxHeight: 460,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
  },
  pickerContainer: {
    maxHeight: 120,
  },
  pickerOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginBottom: 8,
  },
  pickerOptionSelected: {
    borderColor: "#078428",
    backgroundColor: "#f0f9f0",
  },
  pickerOptionText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  pickerOptionAddress: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  wasteTypeOption: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    marginRight: 8,
    minWidth: 100,
    alignItems: "center",
  },
  wasteTypeOptionSelected: {
    borderColor: "#078428",
    backgroundColor: "#078428",
  },
  wasteTypeText: {
    fontSize: 14,
    color: "#666",
  },
  wasteTypeTextSelected: {
    color: "#fff",
    fontWeight: "600",
  },
  previewText: {
    marginTop: 6,
    fontSize: 13,
    color: "#666",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  submitButton: {
    backgroundColor: "#078428",
  },
  cancelButtonText: {
    color: "#666",
    fontSize: 16,
    fontWeight: "600",
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});

export default CreateAppointmentModal;