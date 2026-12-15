"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Star, Trash2 } from "lucide-react";
import { PhotoUploader } from "./photo-uploader";
import { Button } from "@/components/ui/button";
import type { AccommodationPhoto } from "@prisma/client";

type Props = {
  accommodationId: string;
  photos: AccommodationPhoto[];
  onAdd: (accommodationId: string, url: string, alt?: string) => Promise<void>;
  onDelete: (id: string, accommodationId: string) => Promise<void>;
  onReorder: (accommodationId: string, orderedIds: string[]) => Promise<void>;
  disabled?: boolean;
};

export function PhotoManager({
  accommodationId,
  photos,
  onAdd,
  onDelete,
  onReorder,
  disabled,
}: Props) {
  const router = useRouter();
  const [saving, startSaving] = useTransition();
  const [error, setError] = useState("");
  // Ordem mostrada na tela: muda na hora e é salva em seguida.
  const [order, setOrder] = useState<string[] | null>(null);

  const byId = new Map(photos.map((p) => [p.id, p]));
  const ordered = order
    ? [
        ...order.map((id) => byId.get(id)).filter((p): p is AccommodationPhoto => !!p),
        ...photos.filter((p) => !order.includes(p.id)),
      ]
    : photos;

  async function handleUploaded(url: string) {
    await onAdd(accommodationId, url);
    setOrder(null);
    router.refresh();
  }

  function saveOrder(ids: string[]) {
    const previous = order;
    setOrder(ids);
    setError("");
    startSaving(async () => {
      try {
        await onReorder(accommodationId, ids);
        router.refresh();
      } catch {
        setOrder(previous);
        setError("Não foi possível salvar a ordem das fotos. Tente de novo.");
      }
    });
  }

  function makeCover(id: string) {
    const ids = ordered.map((p) => p.id);
    saveOrder([id, ...ids.filter((x) => x !== id)]);
  }

  function move(index: number, dir: -1 | 1) {
    const ids = ordered.map((p) => p.id);
    const target = index + dir;
    if (target < 0 || target >= ids.length) return;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    saveOrder(ids);
  }

  function handleDelete(photo: AccommodationPhoto, isCover: boolean) {
    const message = isCover
      ? "Remover a foto de capa? A próxima foto da lista vira a capa."
      : "Remover esta foto?";
    if (!window.confirm(message)) return;
    setError("");
    startSaving(async () => {
      try {
        await onDelete(photo.id, accommodationId);
        setOrder((o) => (o ? o.filter((id) => id !== photo.id) : o));
        router.refresh();
      } catch {
        setError("Não foi possível remover a foto. Tente de novo.");
      }
    });
  }

  const busy = disabled || saving;

  return (
    <div className="space-y-6">
      <PhotoUploader onUploaded={handleUploaded} disabled={disabled} />

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {ordered.length > 0 ? (
        <div>
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-stone-600">
              {ordered.length} foto{ordered.length !== 1 ? "s" : ""} · a primeira é a capa
            </p>
            {saving && <p className="text-xs text-stone-500">Salvando...</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ordered.map((photo, index) => {
              const isCover = index === 0;
              return (
                <div
                  key={photo.id}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    isCover ? "border-brand-500 ring-2 ring-brand-500/30" : "border-stone-200"
                  }`}
                >
                  <div className="relative aspect-[4/3] bg-stone-100">
                    <Image
                      src={photo.url}
                      alt={photo.alt || ""}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 33vw"
                    />
                    <span
                      className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow ${
                        isCover ? "bg-brand-700 text-white" : "bg-white/90 text-stone-700"
                      }`}
                    >
                      {isCover && <Star className="h-3.5 w-3.5 fill-current" />}
                      {isCover ? "Capa" : index + 1}
                    </span>
                  </div>

                  <div className="space-y-1 p-2">
                    {isCover ? (
                      <p className="flex h-9 items-center px-2 text-xs text-stone-500">
                        Aparece nos cards e na página inicial
                      </p>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-full"
                        onClick={() => makeCover(photo.id)}
                        disabled={busy}
                      >
                        <Star className="mr-1.5 h-4 w-4" />
                        Usar como capa
                      </Button>
                    )}
                    <div className="flex items-center">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label="Mover para a esquerda"
                        title="Mover para a esquerda"
                        onClick={() => move(index, -1)}
                        disabled={busy || index === 0}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label="Mover para a direita"
                        title="Mover para a direita"
                        onClick={() => move(index, 1)}
                        disabled={busy || index === ordered.length - 1}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="ml-auto text-red-600 hover:bg-red-50"
                        onClick={() => handleDelete(photo, isCover)}
                        disabled={busy}
                      >
                        <Trash2 className="mr-1.5 h-4 w-4" />
                        Remover
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="text-sm text-stone-500">
          Nenhuma foto cadastrada. A primeira imagem enviada será a capa no site.
        </p>
      )}
    </div>
  );
}
