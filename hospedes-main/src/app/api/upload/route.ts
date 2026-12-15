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

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** Traduz erros do Vercel Blob em mensagens que dizem o que fazer. */
function blobErrorMessage(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (/private/i.test(message)) {
    return "O armazenamento de fotos (Vercel Blob) foi criado como privado. Crie um Blob store público na Vercel e ligue ao projeto.";
  }
  if (/token|unauthori[sz]ed|forbidden|access denied/i.test(message)) {
    return "O armazenamento de fotos (Vercel Blob) recusou o acesso. Confira a variável BLOB_READ_WRITE_TOKEN do projeto na Vercel.";
  }
  if (/suspended|quota|limit/i.test(message)) {
    return "O armazenamento de fotos (Vercel Blob) atingiu o limite do plano.";
  }
  return `Erro ao salvar a foto no armazenamento: ${message}`;
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) {
    return fail("Sua sessão expirou. Entre de novo no painel.", 401);
  }

  let file: File | null;
  try {
    const formData = await request.formData();
    file = formData.get("file") as File | null;
  } catch (err) {
    console.error("[upload] corpo inválido", err);
    return fail("Não foi possível ler o arquivo enviado.", 400);
  }

  if (!file) {
    return fail("Arquivo não enviado.", 400);
  }

  if (/hei[cf]/i.test(file.type) || /\.hei[cf]$/i.test(file.name)) {
    return fail(
      `"${file.name}" está em HEIC (formato do iPhone), que este navegador não consegue converter. Envie em JPG — no iPhone: Ajustes > Câmera > Formatos > Mais Compatível — ou envie pelo Safari.`,
      415,
    );
  }

  const ext = EXT_BY_TYPE[file.type];
  if (!ext) {
    return fail(`"${file.name}": formato não suportado. Use JPG, PNG ou WEBP.`, 415);
  }

  if (file.size > MAX_BYTES) {
    return fail(`"${file.name}" é muito grande (máx. 4 MB depois de reduzida).`, 413);
  }

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;

  // Produção (Vercel): salva no Vercel Blob. O disco da Vercel é temporário.
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const blob = await put(`uploads/${filename}`, file, {
        access: "public",
        contentType: file.type,
      });
      return NextResponse.json({ url: blob.url });
    } catch (err) {
      console.error("[upload] Vercel Blob", err);
      return fail(blobErrorMessage(err), 502);
    }
  }

  // Na Vercel sem Blob configurado não há onde guardar a foto.
  if (process.env.VERCEL) {
    return fail(
      "O armazenamento de fotos não está configurado. Na Vercel, abra o projeto > Storage > crie um Blob store (público) e conecte ao projeto; depois faça um novo deploy.",
      503,
    );
  }

  // Desenvolvimento local: salva em public/uploads.
  try {
    const uploadDir = process.env.UPLOAD_DIR || "public/uploads";
    const fullDir = path.join(process.cwd(), uploadDir);
    await mkdir(fullDir, { recursive: true });
    await writeFile(path.join(fullDir, filename), Buffer.from(await file.arrayBuffer()));
    return NextResponse.json({ url: `/${uploadDir.replace("public/", "")}/${filename}` });
  } catch (err) {
    console.error("[upload] disco local", err);
    return fail("Erro ao salvar a foto no disco.", 500);
  }
}
