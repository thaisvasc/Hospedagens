# Villa 341

Site de hospedagens por temporada da Villa 341: kitnets em Indaiatuba e apartamento no Guarujá. Reservas por solicitação (confirmadas pelo WhatsApp/admin), calendário de disponibilidade com bloqueio manual e painel administrativo.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS + Radix UI
- Prisma + PostgreSQL
- Auth.js (NextAuth v5)

## Setup

O app fica na pasta `hospedes-main/`: rode **todos** os comandos `pnpm` de dentro dela
(na raiz do repositório não há `package.json`). Use pnpm 9 ou mais novo.

```bash
cd hospedes-main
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
| `pnpm db:migrate` | Cria/aplica migrações em desenvolvimento (`prisma migrate dev`) |
| `pnpm db:deploy` | Aplica as migrações pendentes sem criar novas (`prisma migrate deploy`) |
| `pnpm db:seed` | Seed demo data |
| `pnpm db:studio` | Prisma Studio |

## Migrações do banco

Para aplicar as migrações num banco (local, Codespace ou produção):

```bash
cd hospedes-main
pnpm install      # obrigatório antes: instala o binário do prisma
pnpm db:deploy    # o mesmo que: pnpm prisma migrate deploy
```

O `DATABASE_URL` vem do `.env` (ou da variável de ambiente, que tem prioridade).
Para mirar outro banco sem editar o `.env`:
`DATABASE_URL="postgresql://..." pnpm db:deploy`.

Se aparecer `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL  Command "prisma" not found`, as
dependências não estão instaladas nessa pasta: confira se você está em `hospedes-main/`
e rode `pnpm install` de novo (ele precisa terminar com "Done").

### Codespaces

O repositório tem um `.devcontainer`: ao criar o Codespace ele instala o pnpm 10, roda
`pnpm install` em `hospedes-main/` e cria o `.env` a partir do `.env.example`. Para ter
o PostgreSQL local, rode `docker compose up -d` dentro de `hospedes-main/` e depois
`pnpm db:deploy`. Codespaces criados antes dessa configuração precisam ser recriados
(ou rode `cd hospedes-main && pnpm install` à mão).

## Admin

- URL: `/admin/login`
- Default credentials (from seed): `admin@example.com` / `changeme123`

## Deploy na Vercel

1. Suba o projeto para um repositório no GitHub e importe-o na Vercel.
2. Crie um banco PostgreSQL (Storage > Neon, pela própria Vercel). Isso preenche `DATABASE_URL`.
3. Crie um **Blob store** no projeto (Storage > Blob). Isso preenche `BLOB_READ_WRITE_TOKEN`.
4. Em *Settings > Environment Variables*, defina: `AUTH_SECRET` (gere com `openssl rand -base64 32`),
   `AUTH_URL` (a URL final, ex.: `https://villa341.grupo-vasconcelos.com`), `ADMIN_EMAIL`,
   `ADMIN_PASSWORD` e `ADMIN_NAME` (use credenciais reais, não as do exemplo).
5. Rode uma vez, apontando para o banco de produção: `pnpm db:deploy && pnpm db:seed` (de dentro de `hospedes-main/`).
6. Em *Settings > Domains*, adicione `villa341.grupo-vasconcelos.com` e crie o registro CNAME
   indicado pela Vercel no painel de DNS do domínio.

Fotos dos imóveis ficam em `public/photos`. Fotos enviadas depois pelo admin vão para o Vercel Blob.

See [docs/spec.md](docs/spec.md) for full specification.
