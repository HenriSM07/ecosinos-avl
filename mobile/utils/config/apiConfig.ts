import Constants from "expo-constants";
import { Platform } from "react-native";

const PORT = 3000;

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

const envUrl = process.env.EXPO_PUBLIC_API_URL;

export const API_BASE_URL = envUrl
  ? envUrl.replace(/\/$/, "")
  : resolveApiBaseUrl();
