import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { auth } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// A Vercel limita o corpo de uma função a ~4,5 MB. O painel já reduz as fotos
// no navegador antes de enviar (veja photo-uploader.tsx), então isso é só uma trava.
const MAX_BYTES = 4 * 1024 * 1024;

const EXT_BY_TYPE: Record<string, string> = {
  "image/webp": ".webp",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Arquivo não enviado" }, { status: 400 });
    }

    const ext = EXT_BY_TYPE[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Formato não suportado. Use JPG, PNG ou WEBP." },
        { status: 400 },
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Imagem muito grande (máx. 4 MB)." },
        { status: 413 },
      );
    }

    const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;

    // Produção (Vercel): salva no Vercel Blob. O disco da Vercel é temporário.
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`uploads/${filename}`, file, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json({ url: blob.url });
    }

    // Desenvolvimento local: salva em public/uploads.
    const uploadDir = process.env.UPLOAD_DIR || "public/uploads";
    const fullDir = path.join(process.cwd(), uploadDir);
    await mkdir(fullDir, { recursive: true });
    await writeFile(path.join(fullDir, filename), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ url: `/${uploadDir.replace("public/", "")}/${filename}` });
  } catch {
    return NextResponse.json({ error: "Erro no upload" }, { status: 500 });
  }
}
