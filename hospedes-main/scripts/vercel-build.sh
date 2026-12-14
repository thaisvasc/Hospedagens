#!/bin/sh
# Build usado pela Vercel (o script "vercel-build" do package.json tem prioridade sobre "build").
# Em produção, aplica as migrações pendentes do banco antes de gerar o site,
# para que mudanças no banco não precisem ser feitas à mão.
set -e

if [ "$VERCEL_ENV" = "production" ]; then
  # Migrações precisam da conexão direta (sem pooler) do Neon, quando existir.
  DATABASE_URL="${DATABASE_URL_UNPOOLED:-$DATABASE_URL}" pnpm prisma migrate deploy
fi

pnpm next build
