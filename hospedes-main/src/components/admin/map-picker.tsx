"use client";

import { useState, useTransition } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, ExternalLink, Loader2, MapPin, TriangleAlert } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { resolveMapsLink } from "@/lib/admin-actions";
import { isGoogleMapsUrl, parseCoordinates } from "@/lib/maps";

const MapPickerInner = dynamic(
  () => import("./map-picker-inner").then((m) => m.MapPickerInner),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-72 items-center justify-center rounded-xl border border-stone-200 bg-stone-50 text-sm text-stone-500">
        Carregando mapa...
      </div>
    ),
  },
);

type Status =
  | { kind: "idle" }
  | { kind: "found" }
  | { kind: "no-coords" }
  | { kind: "error"; message: string };

type Props = {
  lat: number | null;
  lng: number | null;
  mapsUrl: string;
  onLatLngChange: (lat: number | null, lng: number | null) => void;
  onMapsUrlChange: (url: string) => void;
};

export function MapPicker({ lat, lng, mapsUrl, onLatLngChange, onMapsUrlChange }: Props) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [resolving, startResolving] = useTransition();

  function applyLink(value: string) {
    const link = value.trim();
    if (!link) {
      setStatus({ kind: "idle" });
      return;
    }
    if (!isGoogleMapsUrl(link)) {
      setStatus({ kind: "error", message: "Esse não parece ser um link do Google Maps." });
      return;
    }

    // Links completos já trazem as coordenadas: não precisa ir ao servidor.
    const local = parseCoordinates(link);
    if (local) {
      onLatLngChange(local.lat, local.lng);
      setStatus({ kind: "found" });
      return;
    }

    // Links curtos (maps.app.goo.gl) são abertos no servidor.
    startResolving(async () => {
      try {
        const { coords } = await resolveMapsLink(link);
        if (coords) {
          onLatLngChange(coords.lat, coords.lng);
          setStatus({ kind: "found" });
        } else {
          setStatus({ kind: "no-coords" });
        }
      } catch {
        setStatus({ kind: "no-coords" });
      }
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <Label htmlFor="mapsUrl">Link do Google Maps</Label>
        <div className="mt-1.5 flex gap-2">
          <Input
            id="mapsUrl"
            type="url"
            inputMode="url"
            value={mapsUrl}
            onChange={(e) => {
              onMapsUrlChange(e.target.value);
              setStatus({ kind: "idle" });
            }}
            onPaste={(e) => {
              const pasted = e.clipboardData.getData("text");
              // espera o valor entrar no campo antes de ler o link
              setTimeout(() => applyLink(pasted), 0);
            }}
            placeholder="https://maps.app.goo.gl/..."
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => applyLink(mapsUrl)}
            disabled={!mapsUrl.trim() || resolving}
          >
            {resolving ? <Loader2 className="h-4 w-4 animate-spin" /> : <MapPin className="h-4 w-4" />}
            <span className="ml-2 hidden sm:inline">Mostrar no mapa</span>
          </Button>
        </div>
        <p className="mt-1.5 text-xs text-stone-500">
          No Google Maps, abra o local, toque em <strong>Compartilhar</strong>{" "}e copie o link. O
          hóspede vê esse link no botão &quot;Abrir no Google Maps&quot;.
        </p>

        {resolving && <p className="mt-2 text-sm text-stone-500">Buscando o local do link...</p>}
        {status.kind === "found" && !resolving && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-brand-700">
            <CheckCircle2 className="h-4 w-4" />
            Local encontrado e marcado no mapa abaixo. Confira e ajuste se precisar.
          </p>
        )}
        {status.kind === "no-coords" && !resolving && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-amber-700">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
            Não consegui ler o ponto exato desse link. O link fica salvo para o botão do Google
            Maps; para o mapa da página, clique no local exato no mapa abaixo.
          </p>
        )}
        {status.kind === "error" && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-red-600">
            <TriangleAlert className="h-4 w-4" />
            {status.message}
          </p>
        )}
        {mapsUrl.trim() && isGoogleMapsUrl(mapsUrl) && (
          <a
            href={mapsUrl.trim()}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-sm text-brand-700 hover:underline"
          >
            Testar link
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="space-y-3">
        <Label>Ponto no mapa</Label>
        <MapPickerInner lat={lat} lng={lng} onChange={(a, b) => onLatLngChange(a, b)} />
      </div>

      <details className="group rounded-lg border border-stone-200 px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium text-stone-700">
          Coordenadas (avançado)
          {lat != null && lng != null && (
            <span className="ml-2 font-normal text-stone-500">
              {lat.toFixed(6)}, {lng.toFixed(6)}
            </span>
          )}
        </summary>
        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="lat">Latitude</Label>
            <Input
              id="lat"
              type="number"
              step="any"
              value={lat ?? ""}
              onChange={(e) =>
                onLatLngChange(e.target.value ? parseFloat(e.target.value) : null, lng)
              }
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="lng">Longitude</Label>
            <Input
              id="lng"
              type="number"
              step="any"
              value={lng ?? ""}
              onChange={(e) =>
                onLatLngChange(lat, e.target.value ? parseFloat(e.target.value) : null)
              }
              className="mt-1.5"
            />
          </div>
        </div>
        {(lat != null || lng != null) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-3 text-red-600"
            onClick={() => onLatLngChange(null, null)}
          >
            Remover ponto do mapa
          </Button>
        )}
      </details>
    </div>
  );
}
