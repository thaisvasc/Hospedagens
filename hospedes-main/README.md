# Villa 341

Site de hospedagens por temporada da Villa 341: kitnets em Indaiatuba e apartamento no Guarujá. Reservas por solicitação (confirmadas pelo WhatsApp/admin), calendário de disponibilidade com bloqueio manual e painel administrativo.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + Radix UI
- Prisma + PostgreSQL
- Auth.js (NextAuth v5)

## Setup

```bash
pnpm install
cp .env.example .env

# Start PostgreSQL
docker compose up -d

# Run migrations and seed
pnpm db:migrate
pnpm db:seed

# Dev server
pnpm dev
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Development server |
| `pnpm build` | Production build |
| `pnpm test` | Unit tests (Vitest) |
| `pnpm test:e2e` | E2E tests (Playwright) |
| `pnpm db:migrate` | Run Prisma migrations |
| `pnpm db:seed` | Seed demo data |
| `pnpm db:studio` | Prisma Studio |

## Admin

- URL: `/admin/login`
- Default credentials (from seed): `admin@example.com` / `changeme123`

## Trocar o logo

Pelo painel: **Admin > Conteúdo > Logo do site**. Envie a imagem, confira a prévia e clique em **Salvar configurações**. O botão "Voltar ao logo padrão" desfaz.

Pelo código (logo padrão): substitua `public/brand/logo.png` mantendo o mesmo nome. O ícone da aba do navegador é `src/app/icon.png`.

## Deploy na Vercel

1. Suba o projeto para um repositório no GitHub e importe-o na Vercel.
2. Crie um banco PostgreSQL (Storage > Neon, pela própria Vercel). Isso preenche `DATABASE_URL`.
3. Crie um **Blob store** no projeto (Storage > Blob). Isso preenche `BLOB_READ_WRITE_TOKEN`.
4. Em *Settings > Environment Variables*, defina: `AUTH_SECRET` (gere com `openssl rand -base64 32`),
   `AUTH_URL` (a URL final, ex.: `https://villa341.grupo-vasconcelos.com`), `ADMIN_EMAIL`,
   `ADMIN_PASSWORD` e `ADMIN_NAME` (use credenciais reais, não as do exemplo).
5. Rode uma vez, apontando para o banco de produção: `pnpm prisma migrate deploy && pnpm db:seed`.
   Depois disso, cada deploy de produção aplica sozinho as migrações novas
   (script `vercel-build`, em `scripts/vercel-build.sh`, que usa a conexão direta do Neon, sem o pooler).
6. Em *Settings > Domains*, adicione `villa341.grupo-vasconcelos.com` e crie o registro CNAME
   indicado pela Vercel no painel de DNS do domínio.

Fotos dos imóveis ficam em `public/photos`. Fotos enviadas depois pelo admin vão para o Vercel Blob.

See [docs/spec.md](docs/spec.md) for full specification.
