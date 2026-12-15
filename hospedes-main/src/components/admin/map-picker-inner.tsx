"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

type Props = {
  lat: number | null;
  lng: number | null;
  onChange: (lat: number, lng: number) => void;
};

function ClickHandler({ onChange }: { onChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onChange(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

/** Move o mapa quando o ponto muda por fora (link colado ou coordenadas digitadas). */
function Recenter({ lat, lng }: { lat: number | null; lng: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (lat == null || lng == null) return;
    const target = L.latLng(lat, lng);
    if (!map.getBounds().pad(-0.2).contains(target)) {
      map.setView(target, Math.max(map.getZoom(), 16));
    }
  }, [lat, lng, map]);
  return null;
}

export function MapPickerInner({ lat, lng, onChange }: Props) {
  const center: [number, number] =
    lat != null && lng != null ? [lat, lng] : [-23.09, -47.22]; // Indaiatuba

  useEffect(() => {
    L.Marker.prototype.options.icon = defaultIcon;
  }, []);

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200">
      <MapContainer
        center={center}
        zoom={lat != null && lng != null ? 16 : 8}
        className="h-72 w-full"
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        <Recenter lat={lat} lng={lng} />
        {lat != null && lng != null && <Marker position={[lat, lng]} />}
      </MapContainer>
      <p className="bg-stone-50 px-3 py-2 text-xs text-stone-500">
        Clique no mapa para marcar ou corrigir o ponto exato
      </p>
    </div>
  );
}
