export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export interface TelemetryPoint {
  _id: string;
  lat: number;
  lng: number;
  speed: number | null;
  heading: number | null;
  accuracy: number | null;
  deviceId?: string;
  capturedAt: string;
  createdAt?: string;
  origin?: "realtime" | "batch";
}

export interface TelemetryDevice {
  userId: string;
  deviceId: string;
  userName: string | null;
  userEmail: string | null;
  count: number;
  firstAt: string;
  lastAt: string;
}

export interface CollectionPoint {
  _id: string;
  name: string;
  address?: {
    street?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
  };
  location: { type: "Point"; coordinates: [number, number] };
}

export interface Session {
  token: string;
  user: { _id?: string; id?: string; name?: string; email?: string; role?: string };
}

const KEY = "ecosinos_session";

export function saveSession(s: Session) {
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {}
}
export function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch { return null; }
}
export function clearSession() {
  try { localStorage.removeItem(KEY); } catch {}
}

async function parse(res: Response) {
  return res.json().catch(() => ({}));
}

export async function login(email: string, password: string): Promise<Session> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("Não foi possível conectar ao servidor. Verifique se o backend está em execução.");
  }
  const data = await parse(res);
  if (!res.ok) throw new Error(data.message || "E-mail ou senha incorretos.");
  return { token: data.token, user: data.user };
}

export async function getCollectionPoints(): Promise<CollectionPoint[]> {
  const res = await fetch(`${API_URL}/collection-points`);
  if (!res.ok) throw new Error("Erro ao buscar pontos de coleta");
  const data = await res.json();
  return data.collectionPoints ?? [];
}

export async function getDevices(token: string): Promise<TelemetryDevice[]> {
  const res = await fetch(`${API_URL}/telemetry/devices`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("Erro ao listar dispositivos");
  const data = await res.json();
  const list: TelemetryDevice[] = data.devices ?? [];
  return list.map((d) => ({ ...d, deviceId: d.deviceId || "desconhecido", count: d.count ?? 0 }));
}

export async function getTelemetry(
  token: string,
  id: string,
  limit = 200
): Promise<TelemetryPoint[]> {
  const res = await fetch(
    `${API_URL}/telemetry/device/${encodeURIComponent(id)}?limit=${limit}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) throw new Error("Erro ao buscar telemetria");
  const data = await res.json();
  const pts: TelemetryPoint[] = data.points ?? [];
  return pts.sort(
    (a, b) => new Date(a.capturedAt).getTime() - new Date(b.capturedAt).getTime()
  );
}
