import { z } from "zod";

/**
 * Guia do hóspede de uma cidade (salvo em City.guide e editado em Admin > Cidades).
 * Tudo é opcional: seções vazias não aparecem na página pública.
 */
const text = z.string().default("");

export const guideSchema = z.object({
  welcomeTitle: text,
  welcomeText: text,
  checkInText: text,
  checkInTime: text,
  checkOutTime: text,
  units: z
    .array(z.object({ name: text, guests: text, details: text }))
    .default([]),
  rules: z.array(z.object({ title: text, description: text })).default([]),
  wifiText: text,
  wifi: z.array(z.object({ network: text, password: text })).default([]),
  recommendationsText: text,
  recommendations: z
    .array(z.object({ category: text, name: text, description: text, link: text }))
    .default([]),
  reviewTitle: text,
  reviewText: text,
  reviewUrl: text,
});

export type Guide = z.infer<typeof guideSchema>;

export const EMPTY_GUIDE: Guide = guideSchema.parse({});

/** Lê o JSON salvo no banco de forma tolerante (dados antigos ou incompletos). */
export function parseGuide(value: unknown): Guide {
  const parsed = guideSchema.safeParse(value ?? {});
  return parsed.success ? parsed.data : EMPTY_GUIDE;
}

/** Tira espaços e remove itens em branco antes de salvar. */
export function cleanGuide(guide: Guide): Guide {
  const trimObj = <T extends Record<string, string>>(obj: T) =>
    Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v.trim()])) as T;

  return {
    welcomeTitle: guide.welcomeTitle.trim(),
    welcomeText: guide.welcomeText.trim(),
    checkInText: guide.checkInText.trim(),
    checkInTime: guide.checkInTime.trim(),
    checkOutTime: guide.checkOutTime.trim(),
    units: guide.units.map(trimObj).filter((u) => u.name),
    rules: guide.rules.map(trimObj).filter((r) => r.title || r.description),
    wifiText: guide.wifiText.trim(),
    wifi: guide.wifi.map(trimObj).filter((w) => w.network || w.password),
    recommendationsText: guide.recommendationsText.trim(),
    recommendations: guide.recommendations.map(trimObj).filter((r) => r.name),
    reviewTitle: guide.reviewTitle.trim(),
    reviewText: guide.reviewText.trim(),
    reviewUrl: guide.reviewUrl.trim(),
  };
}

export type GuideSection = { id: string; label: string };

/** Seções que têm conteúdo, na ordem em que aparecem na página. */
export function guideSections(guide: Guide): GuideSection[] {
  const sections: (GuideSection & { show: boolean })[] = [
    { id: "bem-vindo", label: "Bem-vindo", show: Boolean(guide.welcomeText) },
    {
      id: "check-in",
      label: "Check-in",
      show: Boolean(
        guide.checkInText || guide.checkInTime || guide.checkOutTime || guide.units.length,
      ),
    },
    { id: "regras", label: "Regras da Casa", show: guide.rules.length > 0 },
    { id: "wifi", label: "Wi-Fi", show: guide.wifi.length > 0 },
    { id: "recomendacoes", label: "Recomendações", show: guide.recommendations.length > 0 },
    {
      id: "avaliacao",
      label: "Avaliação",
      show: Boolean(guide.reviewText || guide.reviewUrl),
    },
  ];
  return sections.filter((s) => s.show).map(({ id, label }) => ({ id, label }));
}

export function hasGuideContent(guide: Guide): boolean {
  return guideSections(guide).length > 0;
}

/** Link "Me guie aqui": usa o link cadastrado ou busca o lugar no Google Maps. */
export function directionsUrl(name: string, link: string, cityName: string): string {
  if (link) return link;
  const query = encodeURIComponent(`${name}, ${cityName}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}
