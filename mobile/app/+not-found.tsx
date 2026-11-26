import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View, Image } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Página Não Encontrada" }} />
      <View style={styles.container}>
        <Image
          source={require("@/assets/images/notFound.png")}
          style={styles.image}
          resizeMode="contain"
        />

        <Text style={styles.title}>Página Não Encontrada</Text>
        <Text style={styles.subtitle}>
          A tela que você está procurando não existe.
        </Text>

        <Link href="/home" style={styles.button} accessibilityLabel="Voltar para a tela inicial">
          <Text style={styles.buttonText}>Voltar para Início</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
    backgroundColor: "#f8fff8",
  },
  image: {
    width: "60%",
    height: "60%",
    marginBottom: 5,
    borderRadius: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#078428",
    textAlign: "center",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 24,
  },
  button: {
    flexDirection: "row",
    backgroundColor: "#078428",
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  buttonText: {
    fontSize: 16,
    color: "#ffffff",
    fontWeight: "600",
  },
});