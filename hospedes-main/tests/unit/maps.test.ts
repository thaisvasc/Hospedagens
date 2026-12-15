import { describe, it, expect } from "vitest";
import {
  expandMapsUrl,
  isGoogleMapsUrl,
  isShortMapsUrl,
  mapEmbedUrl,
  mapsDirectionsUrl,
  parseCoordinates,
  parsePlaceQuery,
} from "@/lib/maps";

describe("maps", () => {
  it("lê a posição exata do lugar (!3d/!4d) antes do centro da tela (@)", () => {
    const url =
      "https://www.google.com/maps/place/Villa+341/@-23.0900000,-47.2200000,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d-23.0816123!4d-47.2108456!16s";
    expect(parseCoordinates(url)).toEqual({ lat: -23.0816123, lng: -47.2108456 });
  });

  it("lê @lat,lng", () => {
    expect(parseCoordinates("https://www.google.com/maps/@-23.9934,-46.2567,15z")).toEqual({
      lat: -23.9934,
      lng: -46.2567,
    });
  });

  it("lê q=lat,lng e query=lat,lng", () => {
    expect(parseCoordinates("https://maps.google.com/?q=-23.08,-47.21")).toEqual({
      lat: -23.08,
      lng: -47.21,
    });
    expect(
      parseCoordinates("https://www.google.com/maps/search/?api=1&query=-23.08%2C-47.21"),
    ).toEqual({ lat: -23.08, lng: -47.21 });
  });

  it("aceita coordenadas coladas soltas", () => {
    expect(parseCoordinates("-23.0816, -47.2108")).toEqual({ lat: -23.0816, lng: -47.2108 });
  });

  it("retorna null sem coordenadas ou com valores impossíveis", () => {
    expect(parseCoordinates("https://maps.app.goo.gl/abc123")).toBeNull();
    expect(parseCoordinates("https://www.google.com/maps/@95.1,-47.2,15z")).toBeNull();
  });

  it("reconhece links do Google Maps", () => {
    expect(isGoogleMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
    expect(isGoogleMapsUrl("https://www.google.com/maps/place/X")).toBe(true);
    expect(isGoogleMapsUrl("https://www.google.com.br/maps/@-23,-47,15z")).toBe(true);
    expect(isGoogleMapsUrl("https://maps.google.com/?q=1,2")).toBe(true);
    expect(isGoogleMapsUrl("https://www.google.com/search?q=x")).toBe(false);
    expect(isGoogleMapsUrl("https://evil.com/maps")).toBe(false);
    expect(isShortMapsUrl("https://maps.app.goo.gl/abc123")).toBe(true);
  });

  it("lê o nome do lugar", () => {
    expect(
      parsePlaceQuery("https://www.google.com/maps/place/Rua+Exemplo,+341+-+Indaiatuba/@-23,-47,17z"),
    ).toBe("Rua Exemplo, 341 - Indaiatuba");
  });

  it("monta os links do mapa", () => {
    expect(mapEmbedUrl({ lat: -23.08, lng: -47.21 })).toBe(
      "https://maps.google.com/maps?q=-23.08%2C-47.21&z=16&output=embed",
    );
    expect(mapEmbedUrl(null, null)).toBeNull();
    expect(mapsDirectionsUrl({ lat: -23.08, lng: -47.21 })).toContain("destination=-23.08%2C-47.21");
  });

  it("segue o link curto até o link completo do Google Maps", async () => {
    const full =
      "https://www.google.com/maps/place/Villa+341/@-23.09,-47.22,17z/data=!3m1!4b1!8m2!3d-23.0816!4d-47.2108";
    const fakeFetch = (async () =>
      new Response(null, { status: 302, headers: { location: full } })) as typeof fetch;
    const url = await expandMapsUrl("https://maps.app.goo.gl/abc123", fakeFetch);
    expect(url).toBe(full);
    expect(parseCoordinates(url)).toEqual({ lat: -23.0816, lng: -47.2108 });
  });

  it("não segue redirecionamento para fora do Google Maps", async () => {
    let calls = 0;
    const fakeFetch = (async () => {
      calls++;
      return new Response(null, { status: 302, headers: { location: "https://evil.com/x" } });
    }) as typeof fetch;
    const url = await expandMapsUrl("https://maps.app.goo.gl/abc123", fakeFetch);
    expect(url).toBe("https://maps.app.goo.gl/abc123");
    expect(calls).toBe(1);
  });
});
