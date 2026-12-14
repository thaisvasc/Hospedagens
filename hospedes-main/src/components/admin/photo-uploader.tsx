"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  onUploaded: (url: string) => void;
  disabled?: boolean;
  /** false = aceita só uma imagem por vez (ex.: logo). */
  multiple?: boolean;
};

const MAX_SIDE = 1600;

/** Reduz a foto no navegador (máx. 1600 px, WebP) para caber no limite da Vercel. */
async function shrinkImage(file: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", {
      type: "image/webp",
    });
  } catch {
    return file;
  }
}

export function PhotoUploader({ onUploaded, disabled = false, multiple = true }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [error, setError] = useState("");

  async function uploadFile(file: File) {
    const formData = new FormData();
    formData.append("file", await shrinkImage(file));

    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || "Erro ao enviar imagem");
    }

    onUploaded(data.url);
  }

  async function handleFiles(fileList: FileList | File[]) {
    const images = Array.from(fileList).filter((file) => file.type.startsWith("image/"));
    const files = multiple ? images : images.slice(0, 1);

    if (files.length === 0) {
      setError("Selecione apenas arquivos de imagem.");
      return;
    }

    setError("");
    setLoading(true);
    setUploadCount(files.length);

    try {
      for (const file of files) {
        await uploadFile(file);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar imagens");
    } finally {
      setLoading(false);
      setUploadCount(0);
      if (inputRef.current) inputRef.current.value = "";
    }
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
              Enviando {uploadCount > 1 ? `${uploadCount} imagens` : "imagem"}...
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
          accept="image/*"
          multiple={multiple}
          className="hidden"
          disabled={disabled || loading}
          onChange={(e) => {
            if (e.target.files?.length) void handleFiles(e.target.files);
          }}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
