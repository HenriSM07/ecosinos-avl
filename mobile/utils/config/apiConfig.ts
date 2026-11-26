import Constants from "expo-constants";
import { Platform } from "react-native";

const PORT = 3000;

/**
 * Resolve o endereço do backend automaticamente a partir do host usado pelo
 * Metro/Expo para servir o app (Constants.expoConfig.hostUri, algo como
 * "192.168.1.14:8081"). Isso funciona tanto em dispositivo físico (Expo Go,
 * via Wi-Fi) quanto no emulador, sem precisar hardcodar o IP da máquina que
 * roda o backend — ele muda conforme a rede em que o notebook está.
 *
 * Se por algum motivo o hostUri não estiver disponível (ex.: build standalone
 * ou web), cai no fallback antigo (10.0.2.2 no emulador Android, localhost
 * nos demais casos).
 */
function resolveApiBaseUrl(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.hostUri ??
    null;

  const host = hostUri ? hostUri.split(":")[0] : null;

  if (host) {
    return `http://${host}:${PORT}/api`;
  }

  return (
    Platform.select({
      android: `http://10.0.2.2:${PORT}/api`,
      default: `http://localhost:${PORT}/api`,
    }) ?? `http://localhost:${PORT}/api`
  );
}

export const API_BASE_URL = resolveApiBaseUrl();
