import path from "node:path";
import { defineConfig } from "prisma/config";

// Com um prisma.config.ts, o Prisma não lê mais o .env sozinho.
// Localmente carregamos o .env; na Vercel ele não existe e as
// variáveis vêm do painel do projeto.
try {
  process.loadEnvFile();
} catch {
  // sem .env: segue com as variáveis do ambiente
}

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
});
