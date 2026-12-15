"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { format, parse } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PhoneInput } from "@/components/ui/phone-input";
import { formatCurrency } from "@/lib/utils";
import { groupNights, quoteFromPriceMap } from "@/lib/pricing";

type Props = {
  accommodationId: string;
  maxGuests: number;
  basePrice: number;
  prices?: Record<string, number>;
  checkIn?: string;
  checkOut?: string;
};

function formatStayDate(date: string) {
  return format(parse(date, "yyyy-MM-dd", new Date()), "dd/MM/yyyy", { locale: ptBR });
}

function formatShortDate(date: string) {
  return format(parse(date, "yyyy-MM-dd", new Date()), "dd/MM", { locale: ptBR });
}

export function ReservationForm({
  accommodationId,
  maxGuests,
  basePrice,
  prices = {},
  checkIn = "",
  checkOut = "",
}: Props) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [reservationCode, setReservationCode] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const [error, setError] = useState("");
  const hasDates = Boolean(checkIn && checkOut);

  const quote = useMemo(
    () => (hasDates ? quoteFromPriceMap(basePrice, prices, checkIn, checkOut) : null),
    [hasDates, basePrice, prices, checkIn, checkOut],
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const res = await fetch("/api/reservas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, accommodationId, checkIn, checkOut }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao enviar solicitação");

      setReservationCode(data.code || "");
      setWhatsappUrl(data.whatsappUrl || "");
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-xl border border-brand-200 bg-brand-50 p-6 text-center">
        <h3 className="text-lg font-semibold text-brand-800">
          Solicitação registrada!
        </h3>
        {whatsappUrl && (
          <div className="mt-4">
            <p className="text-sm text-brand-800">
              Para concluir, envie os dados da sua reserva pelo WhatsApp. A mensagem já está
              pronta, é só tocar em enviar.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-[#1ebe5b]"
            >
              <MessageCircle className="h-5 w-5" />
              Enviar pelo WhatsApp
            </a>
          </div>
        )}
        {reservationCode && (
          <div className="mt-4 rounded-lg bg-white px-4 py-3">
            <p className="text-sm text-stone-600">Seu código de reserva</p>
            <p className="mt-1 font-mono text-xl font-bold tracking-wider text-brand-800">
              {reservationCode}
            </p>
          </div>
        )}
        <p className="mt-4 text-sm text-brand-700">
          Guarde este código para acompanhar o status da sua reserva.
        </p>
        {reservationCode && (
          <Button asChild className="mt-4" variant="outline">
            <Link href={`/reserva?codigo=${reservationCode}`}>Consultar status</Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-stone-200 bg-white p-6">
      <h3 className="text-lg font-semibold">Solicitar reserva</h3>

      {hasDates ? (
        <div className="rounded-lg bg-brand-50 px-4 py-3">
          <p className="text-sm font-medium text-brand-900">Período selecionado</p>
          <p className="mt-1 text-sm text-brand-800">
            Check-in: {formatStayDate(checkIn)} · Check-out: {formatStayDate(checkOut)}
          </p>
          {quote && quote.nights.length > 0 && (
            <div className="mt-3 border-t border-brand-200 pt-3 text-sm text-brand-900">
              <ul className="space-y-1">
                {groupNights(quote.nights).map((g) => (
                  <li key={g.from} className="flex justify-between gap-4">
                    <span>
                      {g.count} {g.count === 1 ? "noite" : "noites"} × {formatCurrency(g.price)}
                      <span className="text-brand-700">
                        {" "}
                        ({g.from === g.to
                          ? formatShortDate(g.from)
                          : `${formatShortDate(g.from)} a ${formatShortDate(g.to)}`})
                      </span>
                    </span>
                    <span>{formatCurrency(g.count * g.price)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatCurrency(quote.total)}</span>
              </p>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-500">
          Selecione check-in e check-out no calendário ao lado para continuar.
        </p>
      )}

      <div>
        <Label htmlFor="guestName">Nome completo</Label>
        <Input id="guestName" name="guestName" required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="guestPhone">Telefone</Label>
          <PhoneInput id="guestPhone" name="guestPhone" required />
        </div>
        <div>
          <Label htmlFor="guestEmail">E-mail</Label>
          <Input id="guestEmail" name="guestEmail" type="email" required />
        </div>
      </div>

      <div>
        <Label htmlFor="guestCount">Quantidade de hóspedes</Label>
        <Input
          id="guestCount"
          name="guestCount"
          type="number"
          min={1}
          max={maxGuests}
          defaultValue={2}
          required
        />
      </div>

      <div>
        <Label htmlFor="notes">Observações (opcional)</Label>
        <Textarea id="notes" name="notes" rows={3} />
      </div>

      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <p className="text-xs text-stone-500">
        Depois de solicitar, você envia os dados da reserva pelo WhatsApp com uma mensagem pronta.
      </p>

      <Button type="submit" className="w-full" disabled={loading || !hasDates}>
        {loading ? "Enviando..." : "Solicitar reserva"}
      </Button>
    </form>
  );
}
