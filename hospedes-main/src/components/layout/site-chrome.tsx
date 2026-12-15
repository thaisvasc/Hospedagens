import Link from "next/link";
import Image from "next/image";
import { getSiteSettings } from "@/lib/notifications";
import { resolveWhatsAppPhone } from "@/lib/whatsapp";
import { WhatsAppFloatingButton } from "./whatsapp-button";
import { MobileMenu } from "./mobile-menu";
import { DEFAULT_LOGO_URL } from "@/lib/brand";

const navLinks = [
  { href: "/", label: "Início" },
  { href: "/acomodacoes", label: "Acomodações" },
  { href: "/reserva", label: "Minha reserva" },
  { href: "/guia", label: "Guia do hóspede" },
  { href: "/sobre", label: "Sobre" },
  { href: "/contato", label: "Contato" },
];

export async function SiteHeader() {
  const settings = await getSiteSettings();

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center" aria-label={settings.siteName}>
          {/* O logo vem do painel (Admin > Conteúdo). Sem logo lá, usa o arquivo padrão. */}
          <Image
            src={settings.logoUrl || DEFAULT_LOGO_URL}
            alt={settings.siteName}
            width={900}
            height={634}
            priority
            className="h-14 w-auto"
          />
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-stone-600 hover:text-brand-700"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/acomodacoes"
            className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white hover:bg-brand-800"
          >
            Reservar
          </Link>
        </nav>
        <MobileMenu links={navLinks} />
      </div>
    </header>
  );
}

export async function WhatsAppButton() {
  const settings = await getSiteSettings();

  return (
    <WhatsAppFloatingButton
      siteName={settings.siteName}
      phone={resolveWhatsAppPhone(settings.contactWhatsapp)}
    />
  );
}

export async function SiteFooter() {
  const settings = await getSiteSettings();

  return (
    <footer className="bg-bark-900 text-bark-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <h3 className="font-bold text-white">{settings.siteName}</h3>
          <p className="mt-2 text-sm text-bark-200">
            Kitnets em Indaiatuba e apartamento no Guarujá para hospedagem por temporada.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-white">Contato</h4>
          <ul className="mt-2 space-y-1 text-sm text-bark-200">
            {settings.contactPhone && <li>{settings.contactPhone}</li>}
            {settings.contactEmail && <li>{settings.contactEmail}</li>}
            {settings.contactAddress && <li>{settings.contactAddress}</li>}
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-white">Links</h4>
          <ul className="mt-2 space-y-1 text-sm">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-bark-200 hover:text-white">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-bark-700 py-4 text-center text-xs text-bark-300">
        © {new Date().getFullYear()} {settings.siteName}. Todos os direitos reservados.
      </div>
    </footer>
  );
}
