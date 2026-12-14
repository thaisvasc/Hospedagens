-- Logo do site editável pelo painel (Admin > Conteúdo). Vazio = public/brand/logo.png
ALTER TABLE "SiteSettings" ADD COLUMN "logoUrl" TEXT;
