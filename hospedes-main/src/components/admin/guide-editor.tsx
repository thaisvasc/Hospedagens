"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { Guide } from "@/lib/guide";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type ListKey = "units" | "rules" | "wifi" | "recommendations";
type Item<K extends ListKey> = Guide[K][number];

const EMPTY_ITEMS: { [K in ListKey]: Item<K> } = {
  units: { name: "", guests: "", details: "" },
  rules: { title: "", description: "" },
  wifi: { network: "", password: "" },
  recommendations: { category: "", name: "", description: "", link: "" },
};

/**
 * Editor do Guia do hóspede. Mantém o estado local e envia tudo como JSON
 * no campo oculto "guide" do formulário da cidade.
 */
export function GuideEditor({ defaultValue }: { defaultValue: Guide }) {
  const [guide, setGuide] = useState<Guide>(defaultValue);

  function setField<K extends keyof Guide>(key: K, value: Guide[K]) {
    setGuide((g) => ({ ...g, [key]: value }));
  }

  function updateItem<K extends ListKey>(key: K, index: number, patch: Partial<Item<K>>) {
    setGuide((g) => ({
      ...g,
      [key]: (g[key] as Item<K>[]).map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  }

  function addItem<K extends ListKey>(key: K) {
    setGuide((g) => ({ ...g, [key]: [...(g[key] as Item<K>[]), { ...EMPTY_ITEMS[key] }] }));
  }

  function removeItem(key: ListKey, index: number) {
    setGuide((g) => ({ ...g, [key]: g[key].filter((_, i) => i !== index) }));
  }

  function moveItem(key: ListKey, index: number, dir: -1 | 1) {
    setGuide((g) => {
      const list = [...g[key]];
      const target = index + dir;
      if (target < 0 || target >= list.length) return g;
      [list[index], list[target]] = [list[target], list[index]];
      return { ...g, [key]: list };
    });
  }

  function itemActions(listKey: ListKey, index: number, total: number) {
    return (
      <div className="flex shrink-0 gap-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Mover para cima"
          disabled={index === 0}
          onClick={() => moveItem(listKey, index, -1)}
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Mover para baixo"
          disabled={index === total - 1}
          onClick={() => moveItem(listKey, index, 1)}
        >
          <ArrowDown className="h-4 w-4" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-label="Remover"
          onClick={() => removeItem(listKey, index)}
        >
          <Trash2 className="h-4 w-4 text-red-600" />
        </Button>
      </div>
    );
  }

  function addButton(listKey: ListKey, label: string) {
    return (
      <Button type="button" variant="outline" size="sm" onClick={() => addItem(listKey)}>
        <Plus className="mr-1 h-4 w-4" />
        {label}
      </Button>
    );
  }

  return (
    <div className="space-y-10">
      <input type="hidden" name="guide" value={JSON.stringify(guide)} />

      {/* Bem-vindo */}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-semibold text-stone-800">Bem-vindo</legend>
        <div>
          <Label htmlFor="guide-welcomeTitle">Título</Label>
          <Input
            id="guide-welcomeTitle"
            value={guide.welcomeTitle}
            onChange={(e) => setField("welcomeTitle", e.target.value)}
            placeholder="Um espaço pensado para o seu conforto"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="guide-welcomeText">Mensagem de boas-vindas</Label>
          <Textarea
            id="guide-welcomeText"
            rows={4}
            value={guide.welcomeText}
            onChange={(e) => setField("welcomeText", e.target.value)}
            placeholder="Deixe uma linha em branco para separar parágrafos."
            className="mt-1.5"
          />
        </div>
      </fieldset>

      {/* Check-in */}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-semibold text-stone-800">Check-in e informações</legend>
        <div>
          <Label htmlFor="guide-checkInText">Instruções</Label>
          <Textarea
            id="guide-checkInText"
            rows={3}
            value={guide.checkInText}
            onChange={(e) => setField("checkInText", e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="guide-checkInTime">Horário de check-in</Label>
            <Input
              id="guide-checkInTime"
              value={guide.checkInTime}
              onChange={(e) => setField("checkInTime", e.target.value)}
              placeholder="16h – 22h"
              className="mt-1.5"
            />
          </div>
          <div>
            <Label htmlFor="guide-checkOutTime">Horário de check-out</Label>
            <Input
              id="guide-checkOutTime"
              value={guide.checkOutTime}
              onChange={(e) => setField("checkOutTime", e.target.value)}
              placeholder="até as 13h"
              className="mt-1.5"
            />
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium text-stone-700">Unidades</p>
          {guide.units.map((unit, i) => (
            <div key={i} className="flex gap-2 rounded-lg border border-stone-200 p-3">
              <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_1fr_2fr]">
                <Input
                  aria-label="Nome da unidade"
                  value={unit.name}
                  onChange={(e) => updateItem("units", i, { name: e.target.value })}
                  placeholder="Kitnet 1"
                />
                <Input
                  aria-label="Capacidade"
                  value={unit.guests}
                  onChange={(e) => updateItem("units", i, { guests: e.target.value })}
                  placeholder="3 hóspedes"
                />
                <Input
                  aria-label="Detalhes"
                  value={unit.details}
                  onChange={(e) => updateItem("units", i, { details: e.target.value })}
                  placeholder="1 vaga para carro e 1 sofá-cama"
                />
              </div>
              {itemActions("units", i, guide.units.length)}
            </div>
          ))}
          {addButton("units", "Adicionar unidade")}
        </div>
      </fieldset>

      {/* Regras */}
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold text-stone-800">Regras da casa</legend>
        {guide.rules.map((rule, i) => (
          <div key={i} className="flex gap-2 rounded-lg border border-stone-200 p-3">
            <span className="w-6 pt-2 text-sm font-semibold text-stone-400">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="grid flex-1 gap-2">
              <Input
                aria-label="Título da regra"
                value={rule.title}
                onChange={(e) => updateItem("rules", i, { title: e.target.value })}
                placeholder="Ar-condicionado"
              />
              <Textarea
                aria-label="Descrição da regra"
                rows={2}
                value={rule.description}
                onChange={(e) => updateItem("rules", i, { description: e.target.value })}
                placeholder="Mantenha as janelas fechadas..."
              />
            </div>
            {itemActions("rules", i, guide.rules.length)}
          </div>
        ))}
        {addButton("rules", "Adicionar regra")}
      </fieldset>

      {/* Wi-Fi */}
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold text-stone-800">Wi-Fi</legend>
        <div>
          <Label htmlFor="guide-wifiText">Texto</Label>
          <Input
            id="guide-wifiText"
            value={guide.wifiText}
            onChange={(e) => setField("wifiText", e.target.value)}
            placeholder="Conecte-se à rede com o sinal mais forte..."
            className="mt-1.5"
          />
        </div>
        {guide.wifi.map((net, i) => (
          <div key={i} className="flex gap-2 rounded-lg border border-stone-200 p-3">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <Input
                aria-label="Nome da rede"
                value={net.network}
                onChange={(e) => updateItem("wifi", i, { network: e.target.value })}
                placeholder="Nome da rede"
              />
              <Input
                aria-label="Senha"
                value={net.password}
                onChange={(e) => updateItem("wifi", i, { password: e.target.value })}
                placeholder="Senha"
              />
            </div>
            {itemActions("wifi", i, guide.wifi.length)}
          </div>
        ))}
        {addButton("wifi", "Adicionar rede")}
      </fieldset>

      {/* Recomendações */}
      <fieldset className="space-y-3">
        <legend className="mb-2 font-semibold text-stone-800">Recomendações</legend>
        <div>
          <Label htmlFor="guide-recommendationsText">Texto</Label>
          <Input
            id="guide-recommendationsText"
            value={guide.recommendationsText}
            onChange={(e) => setField("recommendationsText", e.target.value)}
            placeholder="Alguns lugares nas proximidades."
            className="mt-1.5"
          />
        </div>
        {guide.recommendations.map((rec, i) => (
          <div key={i} className="flex gap-2 rounded-lg border border-stone-200 p-3">
            <div className="grid flex-1 gap-2 sm:grid-cols-2">
              <Input
                aria-label="Categoria"
                value={rec.category}
                onChange={(e) => updateItem("recommendations", i, { category: e.target.value })}
                placeholder="Categoria (ex: Padaria)"
              />
              <Input
                aria-label="Nome do lugar"
                value={rec.name}
                onChange={(e) => updateItem("recommendations", i, { name: e.target.value })}
                placeholder="Nome do lugar"
              />
              <Input
                aria-label="Descrição"
                value={rec.description}
                onChange={(e) => updateItem("recommendations", i, { description: e.target.value })}
                placeholder="Descrição curta"
                className="sm:col-span-2"
              />
              <Input
                aria-label="Link do mapa"
                value={rec.link}
                onChange={(e) => updateItem("recommendations", i, { link: e.target.value })}
                placeholder="Link do Google Maps (opcional — sem link, buscamos pelo nome)"
                className="sm:col-span-2"
              />
            </div>
            {itemActions("recommendations", i, guide.recommendations.length)}
          </div>
        ))}
        {addButton("recommendations", "Adicionar lugar")}
      </fieldset>

      {/* Avaliação */}
      <fieldset className="space-y-4">
        <legend className="mb-2 font-semibold text-stone-800">Avaliação</legend>
        <div>
          <Label htmlFor="guide-reviewTitle">Título</Label>
          <Input
            id="guide-reviewTitle"
            value={guide.reviewTitle}
            onChange={(e) => setField("reviewTitle", e.target.value)}
            placeholder="Obrigado por nos escolher"
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="guide-reviewText">Mensagem</Label>
          <Textarea
            id="guide-reviewText"
            rows={3}
            value={guide.reviewText}
            onChange={(e) => setField("reviewText", e.target.value)}
            className="mt-1.5"
          />
        </div>
        <div>
          <Label htmlFor="guide-reviewUrl">Link para avaliar (opcional)</Label>
          <Input
            id="guide-reviewUrl"
            value={guide.reviewUrl}
            onChange={(e) => setField("reviewUrl", e.target.value)}
            placeholder="Ex: link do Google, Airbnb ou Booking"
            className="mt-1.5"
          />
        </div>
      </fieldset>
    </div>
  );
}
