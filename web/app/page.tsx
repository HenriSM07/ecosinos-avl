"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession, getCollectionPoints, getDevices, getTelemetry, loadSession,
  type CollectionPoint, type Session, type TelemetryDevice, type TelemetryPoint,
} from "@/lib/api";
import { buildTrips, fmtDateTime, fmtDist, fmtDur, isDelayed, pathDistance, segments, type Trip } from "@/lib/geo";
import SpeedChart from "@/components/SpeedChart";

const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => <div style={{ padding: 16 }}>Carregando mapa...</div>,
});

const LIVE_INTERVAL_MS = 3000;
const NO_SIGNAL_MS = 30_000;

function userIdOf(s: Session): string {
  const u = s.user || {};
  if (u._id || u.id) return (u._id || u.id) as string;
  try {
    const payload = JSON.parse(atob(s.token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return payload.id || "";
  } catch { return ""; }
}

const devKey = (d: TelemetryDevice) => `${d.userId}|${d.deviceId}`;
/** ID usado na consulta: o ID de instalação do app, ou o ID do usuário para pontos antigos sem identificador. */
const queryIdOf = (d: TelemetryDevice) => (d.deviceId && d.deviceId !== "desconhecido" ? d.deviceId : d.userId);
const devLabel = (d: TelemetryDevice) => {
  const app = !d.deviceId || d.deviceId === "desconhecido" ? "(sem ID)" : String(d.deviceId).slice(0, 8);
  return `${d.userName ?? "Usuário"} · app ${app} · ${d.count ?? 0} pts`;
};

export default function TrackingPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [cps, setCps] = useState<CollectionPoint[]>([]);
  const [devices, setDevices] = useState<TelemetryDevice[] | null>(null);
  const [devicesFailed, setDevicesFailed] = useState(false);
  const [sel, setSel] = useState("");
  const [manualId, setManualId] = useState("");
  const [mode, setMode] = useState<"live" | "replay">("live");
  const [live, setLive] = useState<TelemetryPoint[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [tripId, setTripId] = useState("");
  const [loadingTrips, setLoadingTrips] = useState(false);
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(10);
  const [follow, setFollow] = useState(true);
  const [fitTick, setFitTick] = useState(0);
  const [status, setStatus] = useState<"idle" | "ok" | "err">("idle");
  const [msg, setMsg] = useState("");
  const [now, setNow] = useState(Date.now());
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const logout = useCallback(() => { clearSession(); router.replace("/login"); }, [router]);
  const handleError = useCallback((e: any, fallback = "Sem conexão com o backend.") => {
    if (e?.message === "UNAUTHORIZED") { logout(); return; }
    setStatus("err"); setMsg(fallback);
  }, [logout]);

  // sessão
  useEffect(() => {
    const s = loadSession();
    if (!s?.token) { router.replace("/login"); return; }
    setSession(s);
  }, [router]);

  // pontos de coleta + relógio
  useEffect(() => { getCollectionPoints().then(setCps).catch(() => setMsg("Não foi possível carregar os pontos de coleta.")); }, []);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  // dispositivos que já enviaram telemetria
  useEffect(() => {
    if (!session) return;
    getDevices(session.token)
      .then((list) => {
        if (!mounted.current) return;
        setDevices(list);
        const me = userIdOf(session);
        const first = list.find((d) => d.userId === me) ?? list[0];
        if (first) setSel(devKey(first));
        else setManualId(me);
      })
      .catch((e) => {
        if (e?.message === "UNAUTHORIZED") { logout(); return; }
        setDevicesFailed(true); setManualId(userIdOf(session)); // backend sem a rota /telemetry/devices
      });
  }, [session, logout]);

  const queryId = useMemo(() => {
    if (devices && sel) { const d = devices.find((x) => devKey(x) === sel); if (d) return queryIdOf(d); }
    return manualId;
  }, [devices, sel, manualId]);

  // ---- modo ao vivo: polling ----
  useEffect(() => {
    if (mode !== "live" || !session || !queryId) return;
    let cancelled = false;
    const tick = async () => {
      try {
        const pts = await getTelemetry(session.token, queryId, 200);
        if (cancelled || !mounted.current) return;
        setLive(pts); setStatus("ok"); setMsg("");
      } catch (e) { if (!cancelled) handleError(e); }
    };
    setLive([]);
    tick();
    const t = setInterval(tick, LIVE_INTERVAL_MS);
    return () => { cancelled = true; clearInterval(t); };
  }, [mode, session, queryId, handleError]);

  // ---- modo replay: carrega todo o histórico e separa em trajetos ----
  const loadTrips = useCallback(async () => {
    if (!session || !queryId) return;
    setLoadingTrips(true); setPlaying(false);
    try {
      const pts = await getTelemetry(session.token, queryId, 20000);
      const t = buildTrips(pts);
      if (!mounted.current) return;
      setTrips(t); setTripId(t[0]?.id ?? ""); setIdx(0); setStatus("ok"); setMsg("");
      setFitTick((n) => n + 1);
    } catch (e) { handleError(e); }
    finally { if (mounted.current) setLoadingTrips(false); }
  }, [session, queryId, handleError]);

  useEffect(() => { if (mode === "replay") loadTrips(); }, [mode, loadTrips]);

  const trip = useMemo(() => trips.find((t) => t.id === tripId) ?? null, [trips, tripId]);
  const replay = trip?.points ?? [];

  // replay: avanço automático
  useEffect(() => {
    if (mode !== "replay" || !playing) return;
    const t = setInterval(() => {
      setIdx((i) => { if (i >= replay.length - 1) { setPlaying(false); return i; } return i + 1; });
    }, 500 / speed);
    return () => clearInterval(t);
  }, [mode, playing, speed, replay.length]);

  const selectTrip = (id: string) => { setTripId(id); setIdx(0); setPlaying(false); setFitTick((n) => n + 1); };

  // ---- dados exibidos ----
  const shown: TelemetryPoint[] = mode === "live" ? live : replay.slice(0, idx + 1);
  const vehicle = mode === "live" ? live[live.length - 1] ?? null : replay[idx] ?? null;
  const playedSegs = useMemo(() => segments(shown), [shown]);
  const remaining = useMemo<[number, number][]>(
    () => (mode === "replay" ? replay.slice(idx).map((p) => [p.lat, p.lng]) : []),
    [mode, replay, idx]
  );
  const fitPts = useMemo<[number, number][]>(
    () => (mode === "replay" ? replay : live).map((p) => [p.lat, p.lng]),
    [mode, replay, live]
  );
  const fitKey = `${mode}-${queryId}-${cps.length}-${mode === "replay" ? tripId : live.length > 0}-${fitTick}`;

  const stats = useMemo(() => {
    if (!vehicle) return null;
    const dist = pathDistance(shown);
    const maxKmh = shown.reduce((m, p) => Math.max(m, (p.speed ?? 0) * 3.6), 0);
    return {
      dist,
      cur: vehicle.speed !== null ? `${(vehicle.speed * 3.6).toFixed(0)} km/h` : "—",
      max: `${maxKmh.toFixed(0)} km/h`,
      heading: vehicle.heading !== null ? `${Math.round(vehicle.heading)}°` : "—",
      pos: `${vehicle.lat.toFixed(5)}, ${vehicle.lng.toFixed(5)}`,
      delayed: shown.filter(isDelayed).length,
    };
  }, [vehicle, shown]);

  const lastAgeMs = mode === "live" && vehicle ? Math.max(0, now - new Date(vehicle.capturedAt).getTime()) : 0;
  const noSignal = mode === "live" && !!vehicle && lastAgeMs > NO_SIGNAL_MS;
  const elapsed = mode === "replay" && vehicle && trip ? new Date(vehicle.capturedAt).getTime() - trip.start : 0;

  if (!session) return null;

  return (
    <div className="app">
      <aside className="side">
        <div className="side-head">
          <div className="logo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
            EcoSinos
          </div>
          <div className="who"><b>{session.user?.name ?? "Usuário"}</b>{session.user?.role ?? ""}</div>
          <button className="btn secondary small" onClick={logout}>Sair</button>
        </div>

        <div className="side-body">
          <div className="tabs" role="tablist">
            <button role="tab" className={mode === "live" ? "active" : ""} onClick={() => { setMode("live"); setPlaying(false); }}>Ao vivo</button>
            <button role="tab" className={mode === "replay" ? "active" : ""} onClick={() => { setMode("replay"); setPlaying(false); }}>Replay de trajetos</button>
          </div>

          <div>
            <p className="section-title">Dispositivo</p>
            {devices && devices.length > 0 ? (
              <select className="input" aria-label="Dispositivo" value={sel} onChange={(e) => { setSel(e.target.value); setPlaying(false); }}>
                {devices.map((d) => <option key={devKey(d)} value={devKey(d)}>{devLabel(d)}</option>)}
              </select>
            ) : (
              <input className="input" aria-label="ID do dispositivo ou usuário" placeholder="ID do usuário ou do app" value={manualId} onChange={(e) => setManualId(e.target.value.trim())} />
            )}
            {devices && devices.length === 0 && <div className="hint" style={{ marginTop: 6 }}>Nenhum dispositivo enviou telemetria ainda. Informe um ID manualmente ou inicie o rastreamento no app.</div>}
            {devicesFailed && <div className="hint" style={{ marginTop: 6 }}>A lista de dispositivos não está disponível neste backend. Informe o ID do usuário do app.</div>}
          </div>

          <div className="row">
            <span className={`badge ${status === "ok" ? (noSignal ? "warn" : "") : status === "err" ? "err" : "idle"}`}>
              {status === "err" ? "Sem conexão" : status === "idle" ? "Aguardando" : noSignal ? `Sem sinal há ${fmtDur(lastAgeMs)}` : "Conectado"}
            </span>
            {mode === "live" && <span className="hint">atualiza a cada {LIVE_INTERVAL_MS / 1000} s</span>}
          </div>
          {msg && <div className="alert" style={{ marginTop: 0 }}>{msg}</div>}

          {mode === "replay" && (
            <>
              <div>
                <p className="section-title">
                  <span>Trajetos gravados ({trips.length})</span>
                  <button className="btn secondary small" onClick={loadTrips} disabled={loadingTrips}>{loadingTrips ? "Carregando..." : "Atualizar"}</button>
                </p>
                {trips.length === 0 ? (
                  <div className="empty">{loadingTrips ? "Buscando trajetos..." : "Nenhum trajeto registrado para este dispositivo."}</div>
                ) : (
                  <div className="trips">
                    {trips.map((t) => (
                      <button key={t.id} className={`trip ${t.id === tripId ? "sel" : ""}`} onClick={() => selectTrip(t.id)}>
                        <span className="t1">
                          <span>{fmtDateTime(t.start)}</span>
                          {t.delayed > 0 && <span className="tag">{t.delayed} em lote</span>}
                        </span>
                        <span className="t2">{fmtDur(t.durationMs)} · {fmtDist(t.distanceM)} · {t.avgKmh.toFixed(0)} km/h médio · {t.points.length} pts</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {trip && (
                <div className="player">
                  <p className="section-title" style={{ margin: 0 }}>Reprodução</p>
                  <SpeedChart points={replay} index={idx} onSeek={(i) => { setPlaying(false); setIdx(i); }} />
                  <input type="range" min={0} max={Math.max(replay.length - 1, 0)} value={idx} aria-label="Progresso do replay"
                    onChange={(e) => { setPlaying(false); setIdx(Number(e.target.value)); }} />
                  <div className="timeline"><span>{fmtDur(elapsed)}</span><span>ponto {idx + 1} de {replay.length}</span><span>{fmtDur(trip.durationMs)}</span></div>
                  <div className="row">
                    <button className="btn" onClick={() => { if (idx >= replay.length - 1) setIdx(0); setPlaying((p) => !p); }}>{playing ? "Pausar" : "Reproduzir"}</button>
                    <select className="input" style={{ width: "auto" }} aria-label="Velocidade do replay" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
                      <option value={1}>1×</option><option value={5}>5×</option><option value={10}>10×</option><option value={20}>20×</option><option value={50}>50×</option>
                    </select>
                    <button className="btn secondary" onClick={() => { setPlaying(false); setIdx(0); }}>Reiniciar</button>
                  </div>
                </div>
              )}
            </>
          )}

          {mode === "live" && !vehicle && status === "ok" && (
            <div className="empty">Nenhuma posição recebida para este dispositivo. Inicie o rastreamento no aplicativo.</div>
          )}

          <div>
            <p className="section-title">{mode === "live" ? "Situação atual" : "Até o ponto atual"}</p>
            <div className="stats">
              <div className="stat"><small>Distância</small><b>{stats ? fmtDist(stats.dist) : "—"}</b></div>
              <div className="stat"><small>Velocidade</small><b>{stats?.cur ?? "—"}</b></div>
              <div className="stat"><small>Máxima</small><b>{stats?.max ?? "—"}</b></div>
              <div className="stat"><small>Direção</small><b>{stats?.heading ?? "—"}</b></div>
              <div className="stat"><small>Pontos</small><b>{shown.length}</b></div>
              <div className="stat"><small>Em lote</small><b>{stats?.delayed ?? 0}</b></div>
              <div className="stat wide"><small>Posição</small><b>{stats?.pos ?? "—"}</b></div>
              <div className="stat wide"><small>{mode === "live" ? "Última posição" : "Capturado em"}</small>
                <b>{vehicle ? (mode === "live" ? `${new Date(vehicle.capturedAt).toLocaleTimeString("pt-BR")} (há ${fmtDur(lastAgeMs)})` : new Date(vehicle.capturedAt).toLocaleString("pt-BR")) : "—"}</b></div>
            </div>
          </div>

          <div className="legend" aria-label="Legenda do mapa">
            <span><i style={{ borderColor: "#2563eb" }} />enviado em tempo real</span>
            <span><i style={{ borderColor: "#f59e0b", borderTopStyle: "dotted" }} />sincronizado em lote (offline)</span>
            {mode === "replay" && <span><i style={{ borderColor: "#94a3b8", borderTopStyle: "dashed" }} />ainda não percorrido</span>}
          </div>
          <div className="hint">{cps.length} ponto(s) de coleta cadastrado(s) no mapa (ícone verde).</div>
        </div>
      </aside>

      <main className="mapbox">
        <MapView
          collectionPoints={cps}
          played={playedSegs}
          remaining={remaining}
          vehicle={vehicle}
          start={mode === "replay" && replay.length ? replay[0] : null}
          end={mode === "replay" && replay.length ? replay[replay.length - 1] : null}
          follow={follow}
          fitPoints={fitPts}
          fitKey={fitKey}
        />
        <div className="maptools">
          <label><input type="checkbox" checked={follow} onChange={(e) => setFollow(e.target.checked)} /> Seguir veículo</label>
          <button className="btn secondary small" style={{ background: "#fff" }} onClick={() => setFitTick((n) => n + 1)}>Ajustar ao trajeto</button>
        </div>
      </main>
    </div>
  );
}
