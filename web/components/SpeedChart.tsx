"use client";
import type { TelemetryPoint } from "@/lib/api";

interface Props { points: TelemetryPoint[]; index: number; onSeek: (i: number) => void }

/** Perfil de velocidade (km/h) ao longo do trajeto, com cursor na posição atual do replay. */
export default function SpeedChart({ points, index, onSeek }: Props) {
  const W = 300, H = 64, PAD = 4;
  const n = points.length;
  if (n < 2) return null;
  const kmh = points.map((p) => (p.speed ?? 0) * 3.6);
  const max = Math.max(10, ...kmh);
  const x = (i: number) => PAD + (i / (n - 1)) * (W - PAD * 2);
  const y = (v: number) => H - PAD - (v / max) * (H - PAD * 2);
  const line = kmh.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)},${H - PAD} L${x(0).toFixed(1)},${H - PAD} Z`;
  const cx = x(Math.min(index, n - 1));

  function seek(e: React.MouseEvent<SVGSVGElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    onSeek(Math.round(ratio * (n - 1)));
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" onClick={seek} role="img" aria-label={`Perfil de velocidade, máximo ${Math.round(max)} km/h`}>
      <line x1={PAD} x2={W - PAD} y1={H - PAD} y2={H - PAD} stroke="var(--line)" />
      <path d={area} fill="var(--accent-soft)" />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1={cx} x2={cx} y1={PAD} y2={H - PAD} stroke="var(--veh)" strokeWidth="1.5" />
      <circle cx={cx} cy={y(kmh[Math.min(index, n - 1)])} r="3.5" fill="var(--veh)" stroke="#fff" strokeWidth="1.2" />
      <text x={W - PAD} y={10} textAnchor="end" fontSize="9" fill="var(--muted)">{Math.round(max)} km/h</text>
    </svg>
  );
}
