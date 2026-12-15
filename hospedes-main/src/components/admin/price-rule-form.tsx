"use client";

import { useState, useTransition } from "react";
import { createPriceRule } from "@/lib/admin-actions";
import { CreatableSelect, type SelectOption } from "@/components/ui/creatable-select";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { WEEKDAY_LABELS } from "@/lib/pricing";

type Props = {
  accommodations: { id: string; name: string; pricePerNight: number }[];
};

export function PriceRuleForm({ accommodations }: Props) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // muda a key para limpar o formulário depois de salvar
  const [formKey, setFormKey] = useState(0);

  const options: SelectOption[] = accommodations.map((a) => ({
    value: a.id,
    label: `${a.name} (base R$ ${a.pricePerNight.toLocaleString("pt-BR", { minimumFractionDigits: 2 })})`,
  }));

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (!formData.get("startDate")) {
      setMessage({ ok: false, text: "Escolha o período no calendário." });
      return;
    }
    startTransition(async () => {
      const result = await createPriceRule(formData);
      if (result.ok) {
        setMessage({ ok: true, text: "Preço salvo! Ele já aparece no calendário do site." });
        setFormKey((k) => k + 1);
      } else {
        setMessage({ ok: false, text: result.error });
      }
    });
  }

  return (
    <form
      key={formKey}
      onSubmit={handleSubmit}
      className="rounded-xl border border-stone-200 bg-white p-6"
    >
      <h2 className="text-lg font-semibold">Preço por data</h2>
      <p className="mt-1 text-sm text-stone-500">
        Defina um valor diferente por noite para feriados, temporada, fins de semana etc. Nos dias
        sem preço especial vale o preço base da acomodação.
      </p>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="md:col-span-2">
          <CreatableSelect
            name="accommodationId"
            label="Acomodação"
            options={options}
            placeholder="Selecione a acomodação"
            required
            allowCreate={false}
          />
        </div>

        <div className="md:col-span-2">
          <DateRangePicker
            startName="startDate"
            endName="endDate"
            label="Noites (da primeira à última noite)"
            placeholder="Selecione a primeira e a última noite"
            required
            numberOfMonths={2}
          />
        </div>

        <div>
          <Label>Preço por noite</Label>
          <CurrencyInput name="price" required className="mt-1.5" />
        </div>

        <div>
          <Label htmlFor="price-label">Nome (opcional)</Label>
          <Input
            id="price-label"
            name="label"
            placeholder="Réveillon, Carnaval, alta temporada..."
            className="mt-1.5"
          />
        </div>

        <fieldset className="md:col-span-2">
          <legend className="text-sm font-medium text-stone-700">
            Só nestes dias da semana (opcional)
          </legend>
          <p className="text-xs text-stone-500">
            Deixe tudo desmarcado para valer todos os dias do período. Ex.: marque Sex e Sáb para
            um preço de fim de semana.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {WEEKDAY_LABELS.map((day, i) => (
              <label
                key={day}
                className="flex cursor-pointer items-center gap-1.5 rounded-full border border-stone-300 px-3 py-1 text-sm has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50 has-[:checked]:text-brand-800"
              >
                <input type="checkbox" name="weekdays" value={i} className="accent-brand-700" />
                {day}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {message && (
        <p className={`mt-4 text-sm ${message.ok ? "text-brand-700" : "text-red-600"}`}>
          {message.text}
        </p>
      )}

      <Button type="submit" className="mt-6" disabled={pending}>
        {pending ? "Salvando..." : "Salvar preço"}
      </Button>
    </form>
  );
}
