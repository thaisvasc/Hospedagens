"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  onUploaded: (url: string) => void | Promise<void>;
  disabled?: boolean;
  /** false = aceita só uma imagem por vez (ex.: logo). */
  multiple?: boolean;
};

const MAX_SIDE = 1600;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif|hei[cf]|avif)$/i;

function isImage(file: File) {
  return file.type.startsWith("image/") || IMAGE_EXT.test(file.name);
}

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function isHeic(file: File) {
  return /hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name);
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Reduz a foto no navegador (máx. 1600 px) para caber no limite da Vercel.
 * Usa WebP; onde o navegador não gera WebP (Safari), usa JPEG.
 */
async function shrinkImage(file: File): Promise<File> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // O navegador não conseguiu abrir a imagem (ex.: HEIC no Chrome).
    if (isHeic(file)) {
      throw new Error(
        `"${file.name}" está em HEIC (formato do iPhone) e este navegador não consegue convertê-la. Envie pelo Safari, ou mude no iPhone: Ajustes > Câmera > Formatos > Mais Compatível.`,
      );
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${file.name}" não pôde ser reduzida e passa de 4 MB.`);
    }
    return file;
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const keepAlpha = file.type === "image/png"; // logos com fundo transparente
  let blob = await canvasToBlob(canvas, "image/webp", 0.82);
  if (!blob || blob.type !== "image/webp") {
    blob = keepAlpha
      ? await canvasToBlob(canvas, "image/png", 1)
      : await canvasToBlob(canvas, "image/jpeg", 0.85);
  }
  if (!blob || (blob.size > MAX_UPLOAD_BYTES && !keepAlpha)) {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.7);
  }
  if (!blob) return file;

  const ext = blob.type === "image/webp" ? ".webp" : blob.type === "image/png" ? ".png" : ".jpg";
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ext, { type: blob.type });
}

export function PhotoUploader({ onUploaded, disabled = false, multiple = true }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [errors, setErrors] = useState<string[]>([]);

  async function uploadFile(file: File) {
    const formData = new FormData();
    formData.append("file", await shrinkImage(file));

    let res: Response;
    try {
      res = await fetch("/api/upload", { method: "POST", body: formData });
    } catch {
      throw new Error(`"${file.name}": sem conexão com o servidor. Tente de novo.`);
    }

    // A Vercel pode responder sem JSON (ex.: arquivo grande demais).
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.url) {
      if (data?.error) throw new Error(data.error);
      if (res.status === 413) throw new Error(`"${file.name}" é grande demais para enviar.`);
      throw new Error(`"${file.name}": erro ${res.status} ao enviar.`);
    }

    try {
      await onUploaded(data.url);
    } catch {
      throw new Error(`"${file.name}" foi enviada, mas não foi possível salvá-la. Recarregue a página.`);
    }
  }

  async function handleFiles(fileList: FileList | File[]) {
    const images = Array.from(fileList).filter(isImage);
    const files = multiple ? images : images.slice(0, 1);

    if (files.length === 0) {
      setErrors(["Selecione apenas arquivos de imagem."]);
      return;
    }

    setErrors([]);
    setLoading(true);
    setProgress({ done: 0, total: files.length });

    // Uma foto com problema não impede as outras de subir.
    const failed: string[] = [];
    for (const file of files) {
      try {
        await uploadFile(file);
      } catch (err) {
        failed.push(err instanceof Error ? err.message : `"${file.name}": erro ao enviar.`);
      }
      setProgress((p) => ({ ...p, done: p.done + 1 }));
    }

    setErrors(failed);
    setLoading(false);
    setProgress({ done: 0, total: 0 });
    if (inputRef.current) inputRef.current.value = "";
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    if (!disabled && !loading) setDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (disabled || loading) return;
    void handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={disabled || loading ? -1 : 0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onClick={() => !disabled && !loading && inputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition",
          disabled || loading ? "cursor-not-allowed opacity-60" : "hover:border-brand-400 hover:bg-brand-50/50",
          dragging ? "border-brand-500 bg-brand-50" : "border-stone-300 bg-stone-50",
        )}
      >
        {loading ? (
          <>
            <Loader2 className="h-10 w-10 animate-spin text-brand-700" />
            <p className="mt-3 text-sm font-medium text-stone-700">
              {progress.total > 1
                ? `Enviando ${Math.min(progress.done + 1, progress.total)} de ${progress.total}...`
                : "Enviando imagem..."}
            </p>
          </>
        ) : (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
              {dragging ? (
                <Upload className="h-6 w-6 text-brand-700" />
              ) : (
                <ImagePlus className="h-6 w-6 text-brand-700" />
              )}
            </div>
            <p className="mt-3 text-sm font-medium text-stone-700">
              {dragging
                ? multiple ? "Solte as imagens aqui" : "Solte a imagem aqui"
                : multiple
                  ? "Arraste imagens ou clique para selecionar"
                  : "Arraste uma imagem ou clique para selecionar"}
            </p>
            <p className="mt-1 text-xs text-stone-500">PNG, JPG ou WEBP{multiple ? " · várias de uma vez" : ""}</p>
          </>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/*,.heic,.heif"
          multiple={multiple}
          className="hidden"
          disabled={disabled || loading}
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
          }}
        />
      </div>

      {errors.length > 0 && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-medium">
            {errors.length === 1 ? "Uma foto não foi enviada:" : `${errors.length} fotos não foram enviadas:`}
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {errors.map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
