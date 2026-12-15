"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  links: { href: string; label: string }[];
};

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** Menu do celular: botão ☰ que abre a lista de páginas abaixo do cabeçalho. */
export function MobileMenu({ links }: Props) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Fecha ao trocar de página
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Fecha com Esc e trava a rolagem da página enquanto aberto
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        className="flex h-11 w-11 items-center justify-center rounded-lg text-stone-700 transition hover:bg-stone-100"
      >
        {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {open && (
        <>
          {/* fundo escuro: toque fora fecha. "absolute" e não "fixed": o blur do
              cabeçalho faz "fixed" se prender a ele. */}
          <div
            className="absolute inset-x-0 top-full z-40 h-[100dvh] bg-stone-900/30"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <nav
            id="mobile-menu"
            aria-label="Menu"
            className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-90px)] overflow-y-auto border-b border-stone-200 bg-white shadow-lg"
          >
            <ul className="px-4 py-3">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(pathname, link.href) ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-3 text-base font-medium transition",
                      isActive(pathname, link.href)
                        ? "bg-brand-50 text-brand-800"
                        : "text-stone-700 hover:bg-stone-50",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="px-4 pb-5">
              <Link
                href="/acomodacoes"
                onClick={() => setOpen(false)}
                className="block rounded-lg bg-brand-700 px-4 py-3 text-center text-base font-medium text-white hover:bg-brand-800"
              >
                Reservar
              </Link>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
