#!/bin/sh
# Build usado pela Vercel (o script "vercel-build" do package.json tem prioridade sobre "build").
# Em produção, aplica as migrações pendentes do banco antes de gerar o site,
# para que mudanças no banco não precisem ser feitas à mão.
set -e

if [ "$VERCEL_ENV" = "production" ]; then
  # Migrações precisam da conexão DIRETA do Neon, não do pooler (PgBouncer):
  # pelo pooler, o lock do Prisma pode ficar preso e o próximo deploy falha com P1002.
  # Usa a variável de conexão direta se existir; senão tira o "-pooler" do host do Neon.
  MIGRATE_URL="${DATABASE_URL_UNPOOLED:-${POSTGRES_URL_NON_POOLING:-$DATABASE_URL}}"
  MIGRATE_URL=$(printf '%s' "$MIGRATE_URL" | sed 's/-pooler\././')

  # Só roda um build de produção por vez, então o lock do Prisma não é necessário
  # (e um lock esquecido no pooler por deploys antigos não trava mais o build).
  DATABASE_URL="$MIGRATE_URL" PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=1 pnpm prisma migrate deploy
fi

pnpm next build
