import React, { useState, useEffect, useCallback } from "react";
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
    ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";
import { useCollectionPoint } from "@/hooks/useCollectionPoint";
import { geocodeFullAddress } from "@/utils/geocoding";

interface AddressData {
    cep: string;
    logradouro: string;
    bairro: string;
    localidade: string;
    uf: string;
}

type FormState = 'editing' | 'submitting' | 'success' | 'error';

export default function CollectionPointScreen() {
    const { user } = useAuth();
    const { createCollectionPoint } = useCollectionPoint();
    const [collectionPointName, setCollectionPointName] = useState("");
    const [cep, setCep] = useState("");
    const [street, setStreet] = useState("");
    const [number, setNumber] = useState("");
    const [neighborhood, setNeighborhood] = useState("");
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [country, setCountry] = useState("Brasil");
    
    const [isLoadingCep, setIsLoadingCep] = useState(false);
    const [formState, setFormState] = useState<FormState>('editing');
    const [isGeocoding, setIsGeocoding] = useState(false);
    const [cepError, setCepError] = useState("");
    const [submitError, setSubmitError] = useState("");
    
    const [nameError, setNameError] = useState("");
    const [streetError, setStreetError] = useState("");
    const [numberError, setNumberError] = useState("");
    const [neighborhoodError, setNeighborhoodError] = useState("");
    const [cityError, setCityError] = useState("");
    const [stateError, setStateError] = useState("");

    const fetchCep = useCallback(async (cepValue: string) => {
        if (cepValue.length !== 8) return;
        
        setIsLoadingCep(true);
        setCepError("");
        
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cepValue}/json/`);
            const data: AddressData = await response.json();
            
            if (!data || !data.logradouro || data.logradouro === "") {
                setCepError("CEP não encontrado");
                clearAddressFields();
                return;
            }
            
            setStreet(data.logradouro || "");
            setNeighborhood(data.bairro || "");
            setCity(data.localidade || "");
            setState(data.uf || "");
            
            setStreetError("");
            setNeighborhoodError("");
            setCityError("");
            setStateError("");
            
        } catch (error) {
            setCepError("Erro ao buscar CEP");
            clearAddressFields();
        } finally {
            setIsLoadingCep(false);
        }
    }, []);

    const clearAddressFields = () => {
        setStreet("");
        setNeighborhood("");
        setCity("");
        setState("");
    };

    const resetForm = () => {
        setCollectionPointName("");
        setCep("");
        setStreet("");
        setNumber("");
        setNeighborhood("");
        setCity("");
        setState("");
        setCountry("Brasil");
        setFormState('editing');
        setSubmitError("");
    };

    const handleNameChange = (text: string) => {
        setCollectionPointName(text);
        if (nameError) setNameError("");
    };

    const handleStreetChange = (text: string) => {
        setStreet(text);
        if (streetError) setStreetError("");
    };

    const handleNumberChange = (text: string) => {
        setNumber(text);
        if (numberError) setNumberError("");
    };

    const handleNeighborhoodChange = (text: string) => {
        setNeighborhood(text);
        if (neighborhoodError) setNeighborhoodError("");
    };

    const handleCityChange = (text: string) => {
        setCity(text);
        if (cityError) setCityError("");
    };

    const handleStateChange = (text: string) => {
        setState(text);
        if (stateError) setStateError("");
    };

    const validateForm = () => {
        let isValid = true;

        if (!user || !user._id) {
            Alert.alert("Erro", "Você precisa estar logado para cadastrar um ponto de coleta");
            return false;
        }

        if (!collectionPointName.trim()) {
            setNameError("Nome do ponto de coleta é obrigatório");
            isValid = false;
        }

        if (!cep.trim() || cep.length !== 8) {
            setCepError("CEP deve ter 8 dígitos");
            isValid = false;
        } else if (cepError) {
            isValid = false;
        }

        if (!street.trim()) {
            setStreetError("Rua é obrigatória");
            isValid = false;
        }

        if (!number.trim()) {
            setNumberError("Número é obrigatório");
            isValid = false;
        }

        if (!neighborhood.trim()) {
            setNeighborhoodError("Bairro é obrigatório");
            isValid = false;
        }

        if (!city.trim()) {
            setCityError("Cidade é obrigatória");
            isValid = false;
        }

        if (!state.trim()) {
            setStateError("Estado é obrigatório");
            isValid = false;
        }

        return isValid;
    };

    const handleRegister = async () => {
        if (!validateForm()) return;
        
        setFormState('submitting');
        setIsGeocoding(true);
        setSubmitError("");
        
        try {
            let coordinates = { lat: 0, lng: 0 };
            
            try {
                coordinates = await geocodeFullAddress(
                    street.trim(),
                    number.trim(),
                    neighborhood.trim(),
                    city.trim(),
                    state.trim(),
                    cep.trim(),
                    country.trim()
                );
            } catch (geocodingError) {
                console.warn('Erro no geocoding, usando coordenadas padrão:', geocodingError);
                coordinates = { lat: -29.79483, lng: -51.15361 };
            }
            
            setIsGeocoding(false);

            const collectionPointData = {
                name: collectionPointName.trim(),
                owner: user?._id ?? "",
                address: {
                    street: street.trim(),
                    number: number.trim(),
                    neighborhood: neighborhood.trim(),
                    city: city.trim(),
                    state: state.trim(),
                    zip: cep.trim(),
                    country: country.trim()
                },
                location: {
                    type: "Point" as const,
                    coordinates: [coordinates.lng, coordinates.lat] as [number, number]
                }
            };
            
            const result = await createCollectionPoint(collectionPointData);
            
            if (result) {
                setFormState('success');
            } else {
                throw new Error("Falha ao criar ponto de coleta");
            }
        } catch (error: any) {
            console.error("Erro ao cadastrar ponto de coleta:", error);
            setFormState('error');
            setSubmitError(error.message || "Ocorreu um erro inesperado. Tente novamente.");
        } finally {
            setIsGeocoding(false);
        }
    };

    useEffect(() => {
        if (cep.length === 8) {
            fetchCep(cep);
        }
    }, [cep, fetchCep]);

    const renderForm = () => (
        <View style={styles.formContainer}>
            <View style={styles.headerSection}>
                <Text style={styles.title}>Cadastrar Ponto de Coleta</Text>
                <Text style={styles.subtitle}>
                    Ajude a expandir nossa rede sustentável!
                </Text>
            </View>

            {user && (
                <View style={styles.userCard}>
                    <Ionicons name="person" size={24} color="#078428" />
                    <Text style={styles.userInfo}>
                        Cadastrando como: <Text style={styles.userName}>{user.name}</Text>
                    </Text>
                </View>
            )}

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Informações do Local</Text>
                
                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Nome do ponto *</Text>
                    </View>
                    <View style={[styles.inputWrapper, nameError && styles.inputError]}>
                        <Ionicons name="business" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Ex: Ponto de Coleta Central"
                            value={collectionPointName}
                            onChangeText={handleNameChange}
                        />
                    </View>
                    {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>CEP *</Text>
                    </View>
                    <View style={[styles.inputWrapper, cepError && styles.inputError]}>
                        <Ionicons name="location" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="00000000"
                            value={cep}
                            onChangeText={(text) => setCep(text.replace(/\D/g, ''))}
                            keyboardType="numeric"
                            maxLength={8}
                        />
                        {isLoadingCep && (
                            <ActivityIndicator size="small" color="#078428" style={styles.loadingIcon} />
                        )}
                    </View>
                    {cepError ? <Text style={styles.errorText}>{cepError}</Text> : null}
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Endereço Completo</Text>
                
                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Rua *</Text>
                    </View>
                    <View style={[styles.inputWrapper, streetError && styles.inputError]}>
                        <Ionicons name="map" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Rua dos Coqueiros"
                            value={street}
                            onChangeText={handleStreetChange}
                        />
                    </View>
                    {streetError ? <Text style={styles.errorText}>{streetError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Número *</Text>
                    </View>
                    <View style={[styles.inputWrapper, numberError && styles.inputError]}>
                        <Ionicons name="home" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="123"
                            value={number}
                            onChangeText={handleNumberChange}
                            keyboardType="numeric"
                        />
                    </View>
                    {numberError ? <Text style={styles.errorText}>{numberError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Bairro *</Text>
                    </View>
                    <View style={[styles.inputWrapper, neighborhoodError && styles.inputError]}>
                        <Ionicons name="map" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Centro"
                            value={neighborhood}
                            onChangeText={handleNeighborhoodChange}
                        />
                    </View>
                    {neighborhoodError ? <Text style={styles.errorText}>{neighborhoodError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Cidade *</Text>
                    </View>
                    <View style={[styles.inputWrapper, cityError && styles.inputError]}>
                        <Ionicons name="business" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="São Leopoldo"
                            value={city}
                            onChangeText={handleCityChange}
                        />
                    </View>
                    {cityError ? <Text style={styles.errorText}>{cityError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>Estado *</Text>
                    </View>
                    <View style={[styles.inputWrapper, stateError && styles.inputError]}>
                        <Ionicons name="flag" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="RS"
                            value={state}
                            onChangeText={handleStateChange}
                            maxLength={2}
                            autoCapitalize="characters"
                        />
                    </View>
                    {stateError ? <Text style={styles.errorText}>{stateError}</Text> : null}
                </View>

                <View style={styles.inputGroup}>
                    <View style={styles.inputLabel}>
                        <Text style={styles.labelText}>País</Text>
                    </View>
                    <View style={styles.inputWrapper}>
                        <Ionicons name="globe" size={20} color="#078428" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Brasil"
                            value={country}
                            onChangeText={setCountry}
                        />
                    </View>
                </View>
            </View>

            <TouchableOpacity 
                style={[styles.registerButton, (formState === 'submitting' || isGeocoding) && styles.registerButtonDisabled]}
                onPress={handleRegister}
                disabled={formState === 'submitting' || isGeocoding || !user}
            >
                {(formState === 'submitting' || isGeocoding) ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator color="#ffffff" />
                        <Text style={styles.loadingText}>
                            {isGeocoding ? "Buscando localização..." : "Cadastrando..."}
                        </Text>
                    </View>
                ) : (
                    <Text style={styles.registerButtonText}>
                        {user ? "Cadastrar Ponto de Coleta" : "Carregando..."}
                    </Text>
                )}
            </TouchableOpacity>
        </View>
    );

    const renderSuccess = () => (
        <View style={styles.resultContainer}>
            <View style={styles.successIconContainer}>
                <Ionicons name="checkmark-circle" size={80} color="#078428" />
            </View>
            <Text style={styles.successTitle}>Ponto de Coleta Cadastrado!</Text>
            <Text style={styles.successMessage}>
                Seu ponto de coleta "{collectionPointName}" foi cadastrado com sucesso 
                e já está disponível em nosso mapa.
            </Text>
            
            <View style={styles.buttonGroup}>
                <TouchableOpacity 
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={() => router.push("/map")}
                >
                    <Text style={styles.actionButtonText}>Ver no Mapa</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={resetForm}
                >
                    <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>Cadastrar Outro</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderError = () => (
        <View style={styles.resultContainer}>
            <View style={styles.errorIconContainer}>
                <Ionicons name="close-circle" size={80} color="#ff4444" />
            </View>
            <Text style={styles.errorTitle}>Erro no Cadastro</Text>
            <Text style={styles.errorMessage}>
                {submitError || "Ocorreu um erro ao cadastrar o ponto de coleta."}
            </Text>
            
            <View style={styles.buttonGroup}>
                <TouchableOpacity 
                    style={[styles.actionButton, styles.primaryButton]}
                    onPress={() => setFormState('editing')}
                >
                    <Text style={styles.actionButtonText}>Tentar Novamente</Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                    style={[styles.actionButton, styles.secondaryButton]}
                    onPress={() => router.push("/")}
                >
                    <Text style={[styles.actionButtonText, styles.secondaryButtonText]}>Voltar ao Início</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={["left", "right", "bottom"]}>
            <Header />
            
            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.pageContent}>
                    {formState === 'success' && renderSuccess()}
                    {formState === 'error' && renderError()}
                    {(formState === 'editing' || formState === 'submitting') && renderForm()}
                </View>
            </ScrollView>
            
            <Footer />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f8f9fa",
    },
    content: {
        flex: 1,
    },
    pageContent: {
        padding: 20,
        paddingBottom: 80,
    },
    formContainer: {
        backgroundColor: "#ffffff",
        borderRadius: 20,
        padding: 25,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        marginBottom: 20,
    },
    headerSection: {
        marginBottom: 25,
        alignItems: "center",
    },
    title: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#078428",
        textAlign: "center",
        marginBottom: 10,
    },
    subtitle: {
        fontSize: 16,
        color: "#666666",
        textAlign: "center",
        lineHeight: 22,
    },
    userCard: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#f0f9f0",
        padding: 15,
        borderRadius: 12,
        marginBottom: 30,
        borderWidth: 1,
        borderColor: "#e0f3e0",
    },
    userInfo: {
        fontSize: 15,
        color: "#078428",
        marginLeft: 10,
    },
    userName: {
        fontWeight: "bold",
    },
    section: {
        marginBottom: 30,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "600",
        color: "#333",
        marginBottom: 20,
        paddingLeft: 5,
    },
    inputGroup: {
        marginBottom: 20,
    },
    inputLabel: {
        marginBottom: 8,
        paddingLeft: 5,
    },
    labelText: {
        fontSize: 15,
        fontWeight: "500",
        color: "#333",
    },
    inputWrapper: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#e0e0e0",
        borderRadius: 12,
        backgroundColor: "#ffffff",
        paddingHorizontal: 20,
        height: 56,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    inputError: {
        borderColor: "#ff4444",
        borderWidth: 2,
    },
    inputIcon: {
        marginRight: 15,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: "#333",
    },
    errorText: {
        color: "#ff4444",
        fontSize: 13,
        marginTop: 6,
        fontWeight: "500",
        marginLeft: 5,
    },
    loadingIcon: {
        marginLeft: 15,
    },
    registerButton: {
        backgroundColor: "#078428",
        paddingVertical: 18,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
        elevation: 4,
    },
    registerButtonDisabled: {
        backgroundColor: "#95d5a3",
    },
    registerButtonText: {
        color: "#ffffff",
        fontSize: 17,
        fontWeight: "600",
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    loadingText: {
        color: "#ffffff",
        marginLeft: 10,
        fontSize: 15,
    },
    resultContainer: {
        backgroundColor: "#ffffff",
        borderRadius: 20,
        padding: 40,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
        alignItems: "center",
        marginHorizontal: 20,
    },
    successIconContainer: {
        marginBottom: 25,
    },
    errorIconContainer: {
        marginBottom: 25,
    },
    successTitle: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#078428",
        textAlign: "center",
        marginBottom: 20,
    },
    errorTitle: {
        fontSize: 26,
        fontWeight: "bold",
        color: "#ff4444",
        textAlign: "center",
        marginBottom: 20,
    },
    successMessage: {
        fontSize: 16,
        color: "#666666",
        textAlign: "center",
        marginBottom: 35,
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    errorMessage: {
        fontSize: 16,
        color: "#666666",
        textAlign: "center",
        marginBottom: 35,
        lineHeight: 24,
        paddingHorizontal: 20,
    },
    buttonGroup: {
        width: "100%",
        gap: 15,
    },
    actionButton: {
        paddingVertical: 18,
        borderRadius: 15,
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    primaryButton: {
        backgroundColor: "#078428",
    },
    secondaryButton: {
        backgroundColor: "transparent",
        borderWidth: 2,
        borderColor: "#078428",
    },
    actionButtonText: {
        color: "#ffffff",
        fontSize: 17,
        fontWeight: "600",
    },
    secondaryButtonText: {
        color: "#078428",
    },
});