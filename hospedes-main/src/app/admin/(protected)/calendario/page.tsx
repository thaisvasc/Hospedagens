import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/utils";
import {
  formatDateOnly,
  formatInclusivePeriod,
  parseDateOnly,
  toInclusiveEnd,
} from "@/lib/availability";
import { deleteAvailabilityBlock, deletePriceRule } from "@/lib/admin-actions";
import { WEEKDAY_LABELS } from "@/lib/pricing";
import { BlockForm } from "@/components/admin/block-form";
import { PriceRuleForm } from "@/components/admin/price-rule-form";
import { Button } from "@/components/ui/button";
import { RESERVATION_STATUS_LABELS } from "@/lib/validations";

/** 2026-12-24 → 24/12/2026 */
function brDate(date: Date): string {
  const [y, m, d] = formatDateOnly(date).split("-");
  return `${d}/${m}/${y}`;
}

function brPeriod(start: Date, exclusiveEnd: Date): string {
  const last = toInclusiveEnd(exclusiveEnd);
  return last.getTime() <= start.getTime()
    ? brDate(start)
    : `${brDate(start)} a ${brDate(last)}`;
}

export default async function AdminCalendarPage() {
  // preços que já acabaram não interessam mais
  const today = parseDateOnly(formatDateOnly(new Date()));
  const accommodations = await prisma.accommodation.findMany({
    include: {
      blocks: { orderBy: { startDate: "asc" } },
      priceRules: {
        where: { endDate: { gt: today } },
        orderBy: [{ startDate: "asc" }, { createdAt: "asc" }],
      },
      reservations: {
        where: { status: { in: ["PENDENTE", "CONFIRMADA"] } },
        orderBy: { checkIn: "asc" },
      },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold">Calendário</h1>
      <p className="mt-2 text-stone-600">
        Gerencie preços por data, bloqueios e visualize ocupação
      </p>

      <div className="mt-8 grid gap-8 xl:grid-cols-2">
        <PriceRuleForm
          accommodations={accommodations.map((a) => ({
            id: a.id,
            name: a.name,
            pricePerNight: Number(a.pricePerNight.toString()),
          }))}
        />
        <BlockForm
          accommodations={accommodations.map((a) => ({ id: a.id, name: a.name }))}
        />
      </div>

      <div className="mt-12 space-y-8">
        {accommodations.map((acc) => (
          <div key={acc.id} className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-semibold">{acc.name}</h2>
            <p className="text-sm text-stone-500">
              Preço base: {formatCurrency(acc.pricePerNight.toString())} por noite
            </p>

            <div className="mt-4">
              <h3 className="text-sm font-medium text-stone-500">Preços por data</h3>
              {acc.priceRules.length === 0 ? (
                <p className="mt-2 text-sm text-stone-400">
                  Nenhum preço especial: todas as noites custam o preço base
                </p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {acc.priceRules.map((rule) => (
                    <li key={rule.id} className="flex items-center justify-between gap-4 text-sm">
                      <span>
                        <span className="font-semibold text-amber-700">
                          {formatCurrency(rule.price.toString())}
                        </span>{" "}
                        · {brPeriod(rule.startDate, rule.endDate)}
                        {rule.weekdays.length > 0 &&
                          ` · só ${rule.weekdays.map((d) => WEEKDAY_LABELS[d]).join(", ")}`}
                        {rule.label && <span className="text-stone-500"> ({rule.label})</span>}
                      </span>
                      <form action={deletePriceRule.bind(null, rule.id)}>
                        <Button type="submit" size="sm" variant="ghost">
                          Remover
                        </Button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
              {acc.priceRules.length > 1 && (
                <p className="mt-2 text-xs text-stone-400">
                  Se dois preços valem para a mesma noite, vale o de período mais curto (ex.: Natal vence alta temporada). Empate: o cadastrado por último.
                </p>
              )}
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-medium text-stone-500">Bloqueios manuais</h3>
              {acc.blocks.length === 0 ? (
                <p className="mt-2 text-sm text-stone-400">Nenhum bloqueio</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {acc.blocks.map((block) => (
                    <li key={block.id} className="flex items-center justify-between text-sm">
                      <span>
                        {formatInclusivePeriod(block.startDate, block.endDate)}
                        {block.reason && ` (${block.reason})`}
                      </span>
                      <form action={deleteAvailabilityBlock.bind(null, block.id)}>
                        <Button type="submit" size="sm" variant="ghost">
                          Remover
                        </Button>
                      </form>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-medium text-stone-500">Reservas ativas</h3>
              {acc.reservations.length === 0 ? (
                <p className="mt-2 text-sm text-stone-400">Nenhuma reserva</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {acc.reservations.map((res) => (
                    <li key={res.id} className="text-sm">
                      {formatDate(res.checkIn)} — {formatDate(res.checkOut)} · {res.guestName} ·{" "}
                      {RESERVATION_STATUS_LABELS[res.status]}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
