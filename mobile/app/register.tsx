import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { UserRole } from "@/utils/types/UserRole";
import { useUser } from "@/hooks/useUser";

export default function RegisterScreen() {
  const { createUser, loading } = useUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>();
  const [showPassword, setShowPassword] = useState(false);

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [roleError, setRoleError] = useState("");

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password: string) => password.length >= 6;

  const handleRoleSelect = (selectedRole: "coletor" | "fornecedor") => {
    setRole(
      selectedRole === "coletor" ? UserRole.COLETOR : UserRole.FORNECEDOR
    );
    if (roleError) setRoleError("");
  };

  const validateForm = () => {
    let isValid = true;

    if (!name.trim()) {
      setNameError("Nome é obrigatório");
      isValid = false;
    } else {
      setNameError("");
    }

    if (!email.trim()) {
      setEmailError("Email é obrigatório");
      isValid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Email inválido");
      isValid = false;
    } else {
      setEmailError("");
    }

    if (!password.trim()) {
      setPasswordError("Senha é obrigatória");
      isValid = false;
    } else if (!validatePassword(password)) {
      setPasswordError("Senha deve ter pelo menos 6 caracteres");
      isValid = false;
    } else {
      setPasswordError("");
    }

    if (!confirmPassword.trim()) {
      setConfirmPasswordError("Confirme a senha");
      isValid = false;
    } else if (confirmPassword !== password) {
      setConfirmPasswordError("As senhas não coincidem");
      isValid = false;
    } else {
      setConfirmPasswordError("");
    }

    if (!role) {
      setRoleError("Selecione seu papel");
      isValid = false;
    } else {
      setRoleError("");
    }

    return isValid;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      const result = await createUser(
        name.trim(),
        email.trim(),
        password,
        role!
      );

      Alert.alert("Sucesso", "Usuário cadastrado com sucesso!");
      console.log("Usuário cadastrado:", result);

      router.push("/");
    } catch (err: any) {
      Alert.alert("Erro", err.message || "Falha ao cadastrar usuário");
    }
  };

  const showRequiredTip = (field: string) => {
    Alert.alert(
      "Campo Obrigatório",
      `O campo "${field}" é obrigatório e deve ser preenchido.`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/logo.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <Text style={styles.appTitle}>Eco Sinos</Text>
          <Text style={styles.subtitle}>Crie sua conta para continuar</Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.labelText}>Nome Completo</Text>
              <TouchableOpacity onPress={() => showRequiredTip("Nome Completo")}>
                <Text style={styles.dotIcon}>●</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, nameError && styles.inputError]}>
              <Ionicons
                name="person"
                size={20}
                color="#078428"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Digite seu nome"
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (nameError) setNameError("");
                }}
                autoCapitalize="words"
              />
            </View>
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.labelText}>Email</Text>
              <TouchableOpacity onPress={() => showRequiredTip("Email")}>
                <Text style={styles.dotIcon}>●</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, emailError && styles.inputError]}>
              <Ionicons
                name="mail"
                size={20}
                color="#078428"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Digite seu email"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (emailError) setEmailError("");
                }}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
            {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.labelText}>Senha</Text>
              <TouchableOpacity onPress={() => showRequiredTip("Senha")}>
                <Text style={styles.dotIcon}>●</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, passwordError && styles.inputError]}>
              <Ionicons
                name="lock-closed"
                size={20}
                color="#078428"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Digite sua senha"
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  if (passwordError || confirmPasswordError) {
                    setPasswordError("");
                    if (confirmPassword && confirmPassword !== text) {
                      setConfirmPasswordError("As senhas não coincidem");
                    } else {
                      setConfirmPasswordError("");
                    }
                  }
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#078428"
                />
              </TouchableOpacity>
            </View>
            {passwordError ? (
              <Text style={styles.errorText}>{passwordError}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.labelText}>Confirmar Senha</Text>
              <TouchableOpacity onPress={() => showRequiredTip("Confirmar Senha")}>
                <Text style={styles.dotIcon}>●</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.inputContainer, confirmPasswordError && styles.inputError]}>
              <Ionicons
                name="checkmark-circle"
                size={20}
                color="#078428"
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Confirme sua senha"
                value={confirmPassword}
                onChangeText={(text) => {
                  setConfirmPassword(text);
                  if (confirmPasswordError) {
                    if (text === password) {
                      setConfirmPasswordError("");
                    }
                  }
                }}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Ionicons
                  name={showPassword ? "eye-off" : "eye"}
                  size={20}
                  color="#078428"
                />
              </TouchableOpacity>
            </View>
            {confirmPasswordError ? (
              <Text style={styles.errorText}>{confirmPasswordError}</Text>
            ) : null}
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.labelContainer}>
              <Text style={styles.labelText}>Qual seu papel?</Text>
              <TouchableOpacity onPress={() => showRequiredTip("Papel do usuário")}>
                <Text style={styles.dotIcon}>●</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.roleContainer}>
              <View style={styles.roleOptions}>
                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === UserRole.COLETOR && styles.roleOptionSelected,
                  ]}
                  onPress={() => handleRoleSelect("coletor")}
                >
                  <Ionicons
                    name="person"
                    size={24}
                    color={role === UserRole.COLETOR ? "#ffffff" : "#078428"}
                  />
                  <Text
                    style={[
                      styles.roleOptionText,
                      role === UserRole.COLETOR && styles.roleOptionTextSelected,
                    ]}
                  >
                    Coletor
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.roleOption,
                    role === UserRole.FORNECEDOR && styles.roleOptionSelected,
                  ]}
                  onPress={() => handleRoleSelect("fornecedor")}
                >
                  <Ionicons
                    name="business"
                    size={24}
                    color={role === UserRole.FORNECEDOR ? "#ffffff" : "#078428"}
                  />
                  <Text
                    style={[
                      styles.roleOptionText,
                      role === UserRole.FORNECEDOR && styles.roleOptionTextSelected,
                    ]}
                  >
                    Fornecedor
                  </Text>
                </TouchableOpacity>
              </View>
              {roleError ? <Text style={styles.errorText}>{roleError}</Text> : null}
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.registerButton,
              (!name.trim() ||
                !email.trim() ||
                !password.trim() ||
                !confirmPassword.trim() ||
                !role) &&
                styles.registerButtonDisabled,
            ]}
            onPress={handleRegister}
            disabled={
              !name.trim() ||
              !email.trim() ||
              !password.trim() ||
              !confirmPassword.trim() ||
              !role ||
              loading
            }
          >
            <Text style={styles.registerButtonText}>
              {loading ? "Cadastrando..." : "Cadastrar"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Já tem uma conta? </Text>
          <TouchableOpacity onPress={() => router.push("/")}>
            <Text style={styles.loginLink}>Faça login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: 40,
    marginBottom: 30,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#078428",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
  },
  formContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  inputGroup: {
    marginBottom: 24,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  labelText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  dotIcon: {
    color: "#078428",
    fontSize: 18,
    marginLeft: 6,
    fontWeight: "bold",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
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
  input: {
    flex: 1,
    fontSize: 16,
    color: "#333",
    paddingLeft: 10,
  },
  inputIcon: {
    marginRight: 12,
  },
  eyeButton: {
    padding: 8,
  },
  errorText: {
    color: "#ff4444",
    fontSize: 13,
    marginTop: 6,
    fontWeight: "500",
  },
  roleContainer: {
    marginTop: 8,
  },
  roleOptions: {
    flexDirection: "row",
    gap: 16,
  },
  roleOption: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: "#078428",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  roleOptionSelected: {
    backgroundColor: "#078428",
  },
  roleOptionText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: "600",
    color: "#078428",
  },
  roleOptionTextSelected: {
    color: "#ffffff",
  },
  registerButton: {
    backgroundColor: "#078428",
    paddingVertical: 18,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  registerButtonDisabled: {
    backgroundColor: "#cccccc",
  },
  registerButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  footerText: {
    color: "#666",
    fontSize: 15,
  },
  loginLink: {
    color: "#078428",
    fontSize: 15,
    fontWeight: "600",
    marginLeft: 4,
  },
});