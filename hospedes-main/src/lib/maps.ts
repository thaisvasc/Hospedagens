/**
 * Utilidades para links do Google Maps: tirar coordenadas e montar links/mapas.
 * Funciona no servidor e no navegador (sem dependências).
 */

export type LatLng = { lat: number; lng: number };

/** Hosts aceitos como link do Google Maps (também usados para seguir links curtos com segurança). */
const MAPS_HOSTS = [
  /^maps\.app\.goo\.gl$/,
  /^goo\.gl$/,
  /^(www\.|maps\.)?google\.[a-z.]+$/,
  /^maps\.google\.[a-z.]+$/,
];

export function isGoogleMapsUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    if (!MAPS_HOSTS.some((re) => re.test(url.hostname))) return false;
    // google.com só conta quando o caminho é de mapa
    if (/google\./.test(url.hostname) && !url.hostname.startsWith("maps.")) {
      return url.pathname.startsWith("/maps") || url.hostname === "goo.gl";
    }
    return true;
  } catch {
    return false;
  }
}

/** Links curtos (maps.app.goo.gl / goo.gl) não trazem coordenadas: precisam ser abertos. */
export function isShortMapsUrl(value: string): boolean {
  try {
    const { hostname } = new URL(value.trim());
    return hostname === "maps.app.goo.gl" || hostname === "goo.gl";
  } catch {
    return false;
  }
}

function valid(lat: number, lng: number): LatLng | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}

const NUM = String.raw`-?\d{1,3}(?:\.\d+)?`;

/**
 * Lê as coordenadas de um link do Google Maps. Ordem de preferência:
 * 1. !3d<lat>!4d<lng>  (posição exata do lugar marcado)
 * 2. q= / query= / ll= / destination= / center= com "lat,lng"
 * 3. @<lat>,<lng>      (centro da tela do mapa)
 * 4. "lat, lng" solto (alguém colou só as coordenadas)
 */
export function parseCoordinates(value: string): LatLng | null {
  const text = decodeURIComponentSafe(value.trim());

  const place = text.match(new RegExp(String.raw`!3d(${NUM})!4d(${NUM})`));
  if (place) return valid(parseFloat(place[1]), parseFloat(place[2]));

  const param = text.match(
    new RegExp(String.raw`[?&](?:q|query|ll|destination|center|daddr)=(?:loc:)?(${NUM}),\s*(${NUM})`),
  );
  if (param) return valid(parseFloat(param[1]), parseFloat(param[2]));

  const at = text.match(new RegExp(String.raw`@(${NUM}),(${NUM})`));
  if (at) return valid(parseFloat(at[1]), parseFloat(at[2]));

  const bare = text.match(new RegExp(String.raw`^(${NUM})\s*,\s*(${NUM})$`));
  if (bare) return valid(parseFloat(bare[1]), parseFloat(bare[2]));

  return null;
}

/** Nome/endereço do lugar no link (".../maps/place/Nome+do+Lugar/..." ou "?q=Endereço"). */
export function parsePlaceQuery(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const place = url.pathname.match(/\/maps\/place\/([^/]+)/);
    if (place) return decodeURIComponentSafe(place[1].replace(/\+/g, " ")).trim() || null;
    const q = url.searchParams.get("q") || url.searchParams.get("query");
    if (q && !parseCoordinates(`?q=${q}`)) return q.trim() || null;
  } catch {
    // link inválido
  }
  return null;
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** URL para o iframe do mapa (Google Maps embed, sem chave de API). */
export function mapEmbedUrl(
  coords: LatLng | null,
  placeQuery?: string | null,
  zoom = 16,
): string | null {
  const q = coords ? `${coords.lat},${coords.lng}` : placeQuery;
  if (!q) return null;
  return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=${zoom}&output=embed`;
}

/** Link "Abrir no Google Maps": o link cadastrado ou um link montado pelas coordenadas. */
export function mapsOpenUrl(mapsUrl: string | null | undefined, coords: LatLng | null): string | null {
  if (mapsUrl) return mapsUrl;
  if (coords) return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  return null;
}

/** Link "Como chegar" (rota até o local). */
export function mapsDirectionsUrl(coords: LatLng | null, placeQuery?: string | null): string | null {
  const destination = coords ? `${coords.lat},${coords.lng}` : placeQuery;
  if (!destination) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

/**
 * Abre links curtos (maps.app.goo.gl) seguindo os redirecionamentos, mas só
 * enquanto eles apontam para o Google Maps. Uso no servidor.
 */
export async function expandMapsUrl(
  link: string,
  fetchImpl: typeof fetch = fetch,
  maxHops = 5,
): Promise<string> {
  let url = link.trim();
  for (let i = 0; i < maxHops && isShortMapsUrl(url); i++) {
    const res = await fetchImpl(url, {
      redirect: "manual",
      headers: { "User-Agent": "Mozilla/5.0" },
      signal: AbortSignal.timeout(8000),
    });
    const next = res.headers.get("location");
    if (!next) break;
    const resolved = new URL(next, url).toString();
    if (!isGoogleMapsUrl(resolved)) break;
    url = resolved;
  }
  return url;
}
