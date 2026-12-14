"use client";

import { useState } from "react";
import Image from "next/image";
import { PhotoUploader } from "./photo-uploader";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DEFAULT_LOGO_URL } from "@/lib/brand";

type Props = {
  name?: string;
  defaultValue?: string | null;
};

/** Campo do logo no painel: envia a imagem e guarda a URL em SiteSettings.logoUrl. */
export function LogoField({ name = "logoUrl", defaultValue = "" }: Props) {
  const [url, setUrl] = useState(defaultValue || "");

  return (
    <div className="space-y-3">
      <Label>Logo do site</Label>
      <p className="text-sm text-stone-500">
        Aparece no topo de todas as páginas. Use PNG com fundo transparente, se tiver.
        Depois de enviar, clique em &quot;Salvar configurações&quot;.
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex h-20 items-center rounded-xl border border-stone-200 bg-white px-4">
          <Image
            src={url || DEFAULT_LOGO_URL}
            alt="Prévia do logo"
            width={900}
            height={634}
            className="h-14 w-auto"
          />
        </div>
        {url ? (
          <Button type="button" variant="ghost" size="sm" onClick={() => setUrl("")}>
            Voltar ao logo padrão
          </Button>
        ) : (
          <span className="text-xs text-stone-400">Usando o logo padrão</span>
        )}
      </div>

      <input type="hidden" name={name} value={url} />

      <PhotoUploader multiple={false} onUploaded={(uploadedUrl) => setUrl(uploadedUrl)} />
    </div>
  );
}
