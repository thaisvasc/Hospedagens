import { addDaysUTC, formatDateOnly, parseDateOnly } from "./availability";

/** Regra de preço já convertida para tipos simples (sem Decimal do Prisma). */
export type PriceRuleInput = {
  startDate: Date; // inclusivo
  endDate: Date; // exclusivo
  price: number;
  weekdays: number[]; // vazio = todos os dias (0 = domingo)
  createdAt?: Date;
};

export type NightPrice = { date: string; price: number; special: boolean };

export type StayQuote = {
  nights: NightPrice[];
  total: number;
};

export const WEEKDAY_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Ordem de prioridade quando várias regras valem para a mesma noite:
 * o período mais curto (mais específico, ex.: Natal) vence o mais longo
 * (ex.: alta temporada); empate → a cadastrada por último.
 */
function byPriority(rules: PriceRuleInput[]): PriceRuleInput[] {
  const length = (r: PriceRuleInput) => r.endDate.getTime() - r.startDate.getTime();
  return [...rules].sort(
    (a, b) =>
      length(a) - length(b) ||
      (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0),
  );
}

function ruleApplies(rule: PriceRuleInput, night: Date): boolean {
  if (night < rule.startDate || night >= rule.endDate) return false;
  if (rule.weekdays.length === 0) return true;
  return rule.weekdays.includes(night.getUTCDay());
}

/** Preço de uma noite: a regra de maior prioridade que vale para ela, ou o preço base. */
export function priceForNight(
  basePrice: number,
  rules: PriceRuleInput[],
  night: Date,
): { price: number; special: boolean } {
  const rule = byPriority(rules).find((r) => ruleApplies(r, night));
  return rule ? { price: rule.price, special: true } : { price: basePrice, special: false };
}

/**
 * Preços especiais (diferentes do base) de cada noite entre from (inclusivo)
 * e to (exclusivo), no formato { "2026-12-24": 350 }.
 */
export function specialPricesInRange(
  basePrice: number,
  rules: PriceRuleInput[],
  from: Date,
  to: Date,
): Record<string, number> {
  const sorted = byPriority(rules);
  const result: Record<string, number> = {};
  for (let d = from; d < to; d = addDaysUTC(d, 1)) {
    const rule = sorted.find((r) => ruleApplies(r, d));
    if (rule && rule.price !== basePrice) result[formatDateOnly(d)] = rule.price;
  }
  return result;
}

/** Calcula as noites de checkIn até checkOut (exclusivo) e o total. */
export function quoteStay(
  basePrice: number,
  rules: PriceRuleInput[],
  checkIn: string,
  checkOut: string,
): StayQuote {
  const sorted = byPriority(rules);
  const nights: NightPrice[] = [];
  const end = parseDateOnly(checkOut);
  for (let d = parseDateOnly(checkIn); d < end; d = addDaysUTC(d, 1)) {
    const rule = sorted.find((r) => ruleApplies(r, d));
    nights.push({
      date: formatDateOnly(d),
      price: rule ? rule.price : basePrice,
      special: Boolean(rule),
    });
  }
  return { nights, total: roundMoney(nights.reduce((sum, n) => sum + n.price, 0)) };
}

/** Mesmo cálculo, no navegador, usando o mapa de preços especiais da API. */
export function quoteFromPriceMap(
  basePrice: number,
  specialPrices: Record<string, number>,
  checkIn: string,
  checkOut: string,
): StayQuote {
  const nights: NightPrice[] = [];
  const end = parseDateOnly(checkOut);
  for (let d = parseDateOnly(checkIn); d < end; d = addDaysUTC(d, 1)) {
    const key = formatDateOnly(d);
    const special = specialPrices[key];
    nights.push({
      date: key,
      price: special ?? basePrice,
      special: special !== undefined,
    });
  }
  return { nights, total: roundMoney(nights.reduce((sum, n) => sum + n.price, 0)) };
}

/** Agrupa noites seguidas de mesmo preço: "3 noites × R$ 200,00". */
export function groupNights(nights: NightPrice[]): { count: number; price: number; from: string; to: string }[] {
  const groups: { count: number; price: number; from: string; to: string }[] = [];
  for (const n of nights) {
    const last = groups[groups.length - 1];
    if (last && last.price === n.price) {
      last.count += 1;
      last.to = n.date;
    } else {
      groups.push({ count: 1, price: n.price, from: n.date, to: n.date });
    }
  }
  return groups;
}

export function toPriceRuleInput(rule: {
  startDate: Date;
  endDate: Date;
  price: { toString(): string } | number;
  weekdays: number[];
  createdAt: Date;
}): PriceRuleInput {
  return {
    startDate: rule.startDate,
    endDate: rule.endDate,
    price: Number(rule.price.toString()),
    weekdays: rule.weekdays,
    createdAt: rule.createdAt,
  };
}

/** Rótulo curto para o calendário: 350 → "350", 1250 → "1.250" (centavos arredondados) */
export function shortPrice(value: number): string {
  return Math.round(value).toLocaleString("pt-BR");
}
