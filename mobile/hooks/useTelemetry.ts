import { useCallback, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { getAuthHeaders } from "@/utils/auth/getAuthHeaders";
import { API_BASE_URL as baseUrl } from "@/utils/config/apiConfig";

const QUEUE_KEY = "@ecosinos_telemetry_queue";
const DEVICE_ID_KEY = "@ecosinos_device_id";
const SEND_TIMEOUT_MS = 3000;
const CAPTURE_INTERVAL_MS = 2000;
const CAPTURE_DISTANCE_M = 3;
const SYNC_INTERVAL_MS = 8000;

export interface TelemetryPoint {
  lat: number;
  lng: number;
  speed: number | null;
  accuracy: number | null;
  heading: number | null;
  deviceId: string;
  capturedAt: number;
}

export type TelemetryEventKind = "sent" | "buffered" | "synced" | "info" | "error";

export interface TelemetryEvent {
  kind: TelemetryEventKind;
  message: string;
  at: number;
}

async function readQueue(): Promise<TelemetryPoint[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  return raw ? JSON.parse(raw) : [];
}

async function writeQueue(points: TelemetryPoint[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(points));
}

async function appendToQueue(point: TelemetryPoint): Promise<number> {
  const current = await readQueue();
  current.push(point);
  await writeQueue(current);
  return current.length;
}

function generateDeviceId(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

async function getOrCreateDeviceId(): Promise<string> {
  const existing = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (existing) return existing;
  const id = generateDeviceId();
  await AsyncStorage.setItem(DEVICE_ID_KEY, id);
  return id;
}

async function postWithTimeout(path: string, body: unknown): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export function useTelemetry() {
  const [isTracking, setIsTracking] = useState(false);
  const [lastPoint, setLastPoint] = useState<TelemetryPoint | null>(null);
  const [sentCount, setSentCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [deviceId, setDeviceId] = useState<string | null>(null);

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const syncIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const deviceIdRef = useRef<string | null>(null);

  const pushEvent = useCallback((kind: TelemetryEventKind, message: string) => {
    setEvents((prev) => [{ kind, message, at: Date.now() }, ...prev].slice(0, 30));
  }, []);

  const refreshPendingCount = useCallback(async () => {
    const queue = await readQueue();
    setPendingCount(queue.length);
  }, []);

  const trySyncQueue = useCallback(async () => {
    const queue = await readQueue();
    if (queue.length === 0) return;

    const ok = await postWithTimeout("/telemetry/batch", { points: queue });
    if (ok) {
      await writeQueue([]);
      setPendingCount(0);
      pushEvent("synced", `${queue.length} ponto(s) sincronizado(s) com o backend.`);
    }
  }, [pushEvent]);

  const handleNewPosition = useCallback(
    async (location: Location.LocationObject) => {
      const point: TelemetryPoint = {
        lat: location.coords.latitude,
        lng: location.coords.longitude,
        speed: location.coords.speed,
        accuracy: location.coords.accuracy,
        heading:
          location.coords.heading !== null && location.coords.heading >= 0
            ? location.coords.heading
            : null,
        deviceId: deviceIdRef.current ?? "desconhecido",
        capturedAt: location.timestamp,
      };
      setLastPoint(point);

      const ok = await postWithTimeout("/telemetry", point);
      if (ok) {
        setSentCount((c) => c + 1);
        pushEvent(
          "sent",
          `Posição enviada em tempo real (${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}).`
        );
      } else {
        const total = await appendToQueue(point);
        setPendingCount(total);
        pushEvent(
          "buffered",
          `Sem conexão com o backend — ponto armazenado localmente (${total} na fila).`
        );
      }
    },
    [pushEvent]
  );

  const startTracking = useCallback(async () => {
    setPermissionError(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setPermissionError(
        "Permissão de localização negada. Ative-a nas configurações do dispositivo."
      );
      return;
    }

    subscriptionRef.current = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: CAPTURE_INTERVAL_MS,
        distanceInterval: CAPTURE_DISTANCE_M,
      },
      handleNewPosition
    );

    syncIntervalRef.current = setInterval(trySyncQueue, SYNC_INTERVAL_MS);
    setIsTracking(true);
    pushEvent("info", "Rastreamento iniciado.");
  }, [handleNewPosition, trySyncQueue, pushEvent]);

  const stopTracking = useCallback(() => {
    subscriptionRef.current?.remove();
    subscriptionRef.current = null;
    if (syncIntervalRef.current) {
      clearInterval(syncIntervalRef.current);
      syncIntervalRef.current = null;
    }
    setIsTracking(false);
    pushEvent("info", "Rastreamento interrompido.");
  }, [pushEvent]);

  useEffect(() => {
    refreshPendingCount();
    getOrCreateDeviceId().then((id) => {
      deviceIdRef.current = id;
      setDeviceId(id);
    });
    return () => {
      subscriptionRef.current?.remove();
      if (syncIntervalRef.current) clearInterval(syncIntervalRef.current);
    };
  }, [refreshPendingCount]);

  return {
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
  };
}
