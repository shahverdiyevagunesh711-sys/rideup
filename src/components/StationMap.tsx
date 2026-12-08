"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import type { Station } from "@/lib/types";

const total = (s: Station) => s.available.bike + s.available.ebike + s.available.escooter;

function icon(s: Station, selected: boolean) {
  const n = total(s);
  const cls = `ru-pin${selected ? " sel" : ""}${n === 0 ? " empty" : ""}`;
  const size = selected ? 38 : 32;
  return L.divIcon({
    className: "",
    html: `<div class="${cls}" style="width:${size}px;height:${size}px">${n}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function FlyTo({ station }: { station?: Station }) {
  const map = useMap();
  useEffect(() => {
    if (station) map.flyTo([station.lat, station.lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
  }, [station, map]);
  return null;
}

export default function StationMap({
  stations,
  selectedId,
  onSelect,
}: {
  stations: Station[];
  selectedId?: string;
  onSelect: (id: string) => void;
}) {
  const selected = stations.find((s) => s.id === selectedId);
  return (
    <MapContainer
      center={[40.3953, 49.8822]}
      zoom={12}
      scrollWheelZoom
      className="h-full w-full rounded-3xl"
      attributionControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {stations.map((s) => (
        <Marker
          key={s.id}
          position={[s.lat, s.lng]}
          icon={icon(s, s.id === selectedId)}
          eventHandlers={{ click: () => onSelect(s.id) }}
          keyboard={false}
        />
      ))}
      <FlyTo station={selected} />
    </MapContainer>
  );
}
