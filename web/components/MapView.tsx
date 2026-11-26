"use client";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, LayersControl, Marker, Popup, Polyline, useMap } from "react-leaflet";
import type { CollectionPoint, TelemetryPoint } from "@/lib/api";
import type { Segment } from "@/lib/geo";

const cpIcon = L.divIcon({
  className: "",
  html: '<div class="cp"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg></div>',
  iconSize: [24, 24], iconAnchor: [12, 12],
});
const startIcon = L.divIcon({ className: "", html: '<div class="pin start">A</div>', iconSize: [22, 22], iconAnchor: [11, 11] });
const endIcon = L.divIcon({ className: "", html: '<div class="pin end">B</div>', iconSize: [22, 22], iconAnchor: [11, 11] });

function vehIcon(heading: number | null) {
  const rot = heading ?? 0;
  return L.divIcon({
    className: "",
    html: `<div class="veh"><svg width="14" height="14" viewBox="0 0 14 14" style="transform:rotate(${rot}deg)"><polygon points="7,1 12,12 7,9 2,12" fill="#fff"/></svg></div>`,
    iconSize: [26, 26], iconAnchor: [13, 13],
  });
}

function Follow({ vehicle, follow }: { vehicle: TelemetryPoint | null; follow: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (follow && vehicle) map.panTo([vehicle.lat, vehicle.lng], { animate: true });
  }, [vehicle, follow, map]);
  return null;
}

function Fit({ points, signal }: { points: [number, number][]; signal: string }) {
  const map = useMap();
  useEffect(() => {
    if (points.length > 0) map.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 17 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signal]);
  return null;
}

export interface MapViewProps {
  collectionPoints: CollectionPoint[];
  played: Segment[];          // trecho já percorrido (azul; laranja = pontos sincronizados em lote)
  remaining: [number, number][]; // trecho que ainda vai ser reproduzido (cinza)
  vehicle: TelemetryPoint | null;
  start: TelemetryPoint | null;
  end: TelemetryPoint | null;
  follow: boolean;
  fitPoints: [number, number][];
  fitKey: string;
}

export default function MapView({ collectionPoints, played, remaining, vehicle, start, end, follow, fitPoints, fitKey }: MapViewProps) {
  const cpLL = collectionPoints.map((p) => [p.location.coordinates[1], p.location.coordinates[0]] as [number, number]);
  const center: [number, number] = cpLL[0] ?? [-29.7, -51.15];

  return (
    <MapContainer center={center} zoom={13} style={{ height: "100%", width: "100%" }}>
      <LayersControl position="topright">
        <LayersControl.BaseLayer checked name="Ruas">
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        </LayersControl.BaseLayer>
        <LayersControl.BaseLayer name="Satélite">
          <TileLayer attribution="Imagens &copy; Esri" url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
        </LayersControl.BaseLayer>
      </LayersControl>

      {collectionPoints.map((p) => {
        const a = p.address;
        const addr = a ? [a.street && `${a.street}${a.number ? ", " + a.number : ""}`, a.neighborhood, a.city].filter(Boolean).join(" - ") : "";
        return (
          <Marker key={p._id} position={[p.location.coordinates[1], p.location.coordinates[0]]} icon={cpIcon}>
            <Popup><b>{p.name}</b><br />{addr}</Popup>
          </Marker>
        );
      })}

      {remaining.length > 1 && <Polyline positions={remaining} pathOptions={{ color: "#94a3b8", weight: 3, opacity: 0.7, dashArray: "6 8" }} />}
      {played.map((s, i) => (
        <Polyline key={i} positions={s.pos}
          pathOptions={{ color: s.delayed ? "#f59e0b" : "#2563eb", weight: 5, opacity: 0.9, dashArray: s.delayed ? "2 8" : undefined, lineCap: "round" }} />
      ))}

      {start && <Marker position={[start.lat, start.lng]} icon={startIcon}><Popup>Início do trajeto<br />{new Date(start.capturedAt).toLocaleString("pt-BR")}</Popup></Marker>}
      {end && <Marker position={[end.lat, end.lng]} icon={endIcon}><Popup>Fim do trajeto<br />{new Date(end.capturedAt).toLocaleString("pt-BR")}</Popup></Marker>}
      {vehicle && <Marker position={[vehicle.lat, vehicle.lng]} icon={vehIcon(vehicle.heading)} zIndexOffset={1000} />}

      <Follow vehicle={vehicle} follow={follow} />
      <Fit points={fitPoints.length ? fitPoints : cpLL} signal={fitKey} />
    </MapContainer>
  );
}
