import { describe, expect, it } from "vitest";
import { parseDateOnly } from "@/lib/availability";
import {
  groupNights,
  quoteFromPriceMap,
  quoteStay,
  shortPrice,
  specialPricesInRange,
  type PriceRuleInput,
} from "@/lib/pricing";

const rule = (
  start: string,
  endExclusive: string,
  price: number,
  weekdays: number[] = [],
  createdAt = "2026-01-01T00:00:00Z",
): PriceRuleInput => ({
  startDate: parseDateOnly(start),
  endDate: parseDateOnly(endExclusive),
  price,
  weekdays,
  createdAt: new Date(createdAt),
});

describe("quoteStay", () => {
  it("usa o preço base quando não há regras", () => {
    const q = quoteStay(200, [], "2026-12-20", "2026-12-23");
    expect(q.nights.map((n) => n.price)).toEqual([200, 200, 200]);
    expect(q.total).toBe(600);
  });

  it("não cobra a noite do check-out", () => {
    const q = quoteStay(200, [rule("2026-12-22", "2026-12-23", 500)], "2026-12-20", "2026-12-22");
    expect(q.total).toBe(400);
  });

  it("aplica preço especial só nas noites do período", () => {
    const q = quoteStay(
      200,
      [rule("2026-12-31", "2027-01-01", 800)],
      "2026-12-30",
      "2027-01-02",
    );
    expect(q.nights).toEqual([
      { date: "2026-12-30", price: 200, special: false },
      { date: "2026-12-31", price: 800, special: true },
      { date: "2027-01-01", price: 200, special: false },
    ]);
    expect(q.total).toBe(1200);
  });

  it("respeita os dias da semana (sexta e sábado)", () => {
    // 2026-12-18 é sexta-feira
    const q = quoteStay(
      150,
      [rule("2026-12-01", "2027-01-01", 220, [5, 6])],
      "2026-12-17",
      "2026-12-21",
    );
    expect(q.nights.map((n) => n.price)).toEqual([150, 220, 220, 150]);
    expect(q.total).toBe(740);
  });

  it("o período mais curto vence, mesmo cadastrado antes", () => {
    const rules = [
      rule("2026-12-24", "2026-12-27", 350, [], "2026-11-01T00:00:00Z"), // Natal
      rule("2026-12-16", "2027-01-01", 200, [5, 6], "2026-11-10T00:00:00Z"), // fins de semana
    ];
    // 25/12/2026 é sexta, 26/12 é sábado
    const q = quoteStay(150, rules, "2026-12-23", "2026-12-28");
    expect(q.nights.map((n) => n.price)).toEqual([150, 350, 350, 350, 150]);
  });

  it("com períodos iguais, a regra mais recente prevalece", () => {
    const rules = [
      rule("2026-12-24", "2026-12-26", 500, [], "2026-11-01T00:00:00Z"),
      rule("2026-12-24", "2026-12-26", 600, [], "2026-11-10T00:00:00Z"),
    ];
    const q = quoteStay(200, rules, "2026-12-24", "2026-12-26");
    expect(q.nights.map((n) => n.price)).toEqual([600, 600]);
  });

  it("um preço curto dentro de um longo", () => {
    const rules = [
      rule("2026-12-01", "2027-01-01", 300, [], "2026-11-01T00:00:00Z"),
      rule("2026-12-24", "2026-12-26", 600, [], "2026-11-10T00:00:00Z"),
    ];
    const q = quoteStay(200, rules, "2026-12-23", "2026-12-26");
    expect(q.nights.map((n) => n.price)).toEqual([300, 600, 600]);
  });

  it("soma centavos sem erro de arredondamento", () => {
    const q = quoteStay(99.9, [], "2026-12-01", "2026-12-04");
    expect(q.total).toBe(299.7);
  });
});

describe("specialPricesInRange / quoteFromPriceMap", () => {
  it("o cálculo no navegador bate com o do servidor", () => {
    const rules = [
      rule("2026-12-24", "2026-12-26", 450),
      rule("2026-12-01", "2027-02-01", 250, [6]),
    ];
    const map = specialPricesInRange(
      200,
      rules,
      parseDateOnly("2026-12-01"),
      parseDateOnly("2027-01-31"),
    );
    expect(map["2026-12-24"]).toBe(450);
    expect(map["2026-12-26"]).toBe(250); // sábado
    expect(map["2026-12-23"]).toBeUndefined();

    const server = quoteStay(200, rules, "2026-12-22", "2026-12-28");
    const client = quoteFromPriceMap(200, map, "2026-12-22", "2026-12-28");
    expect(client.total).toBe(server.total);
  });

  it("não lista regra com o mesmo valor do preço base", () => {
    const map = specialPricesInRange(
      200,
      [rule("2026-12-01", "2026-12-03", 200)],
      parseDateOnly("2026-12-01"),
      parseDateOnly("2026-12-05"),
    );
    expect(map).toEqual({});
  });
});

describe("groupNights / shortPrice", () => {
  it("agrupa noites seguidas de mesmo preço", () => {
    const q = quoteStay(200, [rule("2026-12-24", "2026-12-25", 500)], "2026-12-22", "2026-12-27");
    expect(groupNights(q.nights).map((g) => [g.count, g.price])).toEqual([
      [2, 200],
      [1, 500],
      [2, 200],
    ]);
  });

  it("mostra o valor sem centavos no calendário", () => {
    expect(shortPrice(350)).toBe("350");
    expect(shortPrice(1250)).toBe("1.250");
    expect(shortPrice(199.9)).toBe("200");
  });
});
