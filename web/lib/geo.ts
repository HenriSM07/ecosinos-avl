import type { TelemetryPoint } from "./api";

/** Pontos recebidos pelo backend com mais de 10 s de atraso em relação à captura (sincronização em lote). */
export const BATCH_LAG_MS = 10_000;
/** Intervalo sem pontos que separa um trajeto do seguinte. */
export const TRIP_GAP_MS = 5 * 60_000;

const t = (iso: string) => new Date(iso).getTime();

export function isDelayed(p: TelemetryPoint): boolean {
  return !!p.createdAt && t(p.createdAt) - t(p.capturedAt) > BATCH_LAG_MS;
}

export function haversine(a: [number, number], b: [number, number]): number {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function pathDistance(pts: TelemetryPoint[]): number {
  let d = 0;
  for (let i = 1; i < pts.length; i++) d += haversine([pts[i - 1].lat, pts[i - 1].lng], [pts[i].lat, pts[i].lng]);
  return d;
}

export interface Trip {
  id: string;
  points: TelemetryPoint[];
  start: number;
  end: number;
  durationMs: number;
  distanceM: number;
  avgKmh: number;
  maxKmh: number;
  delayed: number;
}

export function buildTrips(sorted: TelemetryPoint[], gapMs = TRIP_GAP_MS): Trip[] {
  const groups: TelemetryPoint[][] = [];
  let cur: TelemetryPoint[] = [];
  for (const p of sorted) {
    if (cur.length && t(p.capturedAt) - t(cur[cur.length - 1].capturedAt) > gapMs) { groups.push(cur); cur = []; }
    cur.push(p);
  }
  if (cur.length) groups.push(cur);

  return groups
    .map((points, i) => {
      const start = t(points[0].capturedAt), end = t(points[points.length - 1].capturedAt);
      const durationMs = Math.max(end - start, 0);
      const distanceM = pathDistance(points);
      const maxMs = points.reduce((m, p) => Math.max(m, p.speed ?? 0), 0);
      return {
        id: `${start}-${i}`,
        points, start, end, durationMs, distanceM,
        avgKmh: durationMs > 0 ? (distanceM / (durationMs / 1000)) * 3.6 : 0,
        maxKmh: maxMs * 3.6,
        delayed: points.filter(isDelayed).length,
      };
    })
    .sort((a, b) => b.start - a.start); // mais recente primeiro
}

export interface Segment { pos: [number, number][]; delayed: boolean }

/** Divide o trajeto em trechos; os pontos que chegaram em lote (atrasados) formam trechos destacados. */
export function segments(pts: TelemetryPoint[]): Segment[] {
  if (pts.length < 2) return [];
  const out: Segment[] = [];
  let cur: Segment = { pos: [[pts[0].lat, pts[0].lng]], delayed: isDelayed(pts[1]) };
  for (let i = 1; i < pts.length; i++) {
    const d = isDelayed(pts[i]);
    if (d !== cur.delayed) {
      out.push(cur);
      cur = { pos: [[pts[i - 1].lat, pts[i - 1].lng]], delayed: d };
    }
    cur.pos.push([pts[i].lat, pts[i].lng]);
  }
  out.push(cur);
  return out;
}

export function fmtDur(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  const mm = String(m).padStart(h ? 2 : 1, "0"), ss = String(sec).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function fmtDist(m: number): string {
  return m >= 1000 ? `${(m / 1000).toFixed(2)} km` : `${Math.round(m)} m`;
}

export function fmtDateTime(ms: number): string {
  const d = new Date(ms);
  return `${d.toLocaleDateString("pt-BR")} ${d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;
}
