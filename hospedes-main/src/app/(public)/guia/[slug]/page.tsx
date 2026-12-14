import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BedDouble,
  Clock,
  KeyRound,
  LogOut,
  MessageCircle,
  Star,
  Users,
  Wifi,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings } from "@/lib/notifications";
import { buildWhatsAppLink, resolveWhatsAppPhone } from "@/lib/whatsapp";
import { directionsUrl, guideSections, parseGuide } from "@/lib/guide";
import { CopyButton } from "@/components/guide/copy-button";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const city = await prisma.city.findUnique({ where: { slug }, select: { name: true } });
  if (!city) return { title: "Guia não encontrado" };
  return {
    title: `Guia do hóspede — ${city.name}`,
    description: `Check-in, regras da casa, Wi-Fi e recomendações para sua estadia em ${city.name}.`,
  };
}

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p
      className={`text-xs font-medium uppercase tracking-[0.3em] ${
        light ? "text-bark-100" : "text-bark-500"
      }`}
    >
      {children}
    </p>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-guide-serif mt-3 text-3xl font-semibold leading-tight text-bark-900 sm:text-4xl">
      {children}
    </h2>
  );
}

function Paragraphs({ text, className = "" }: { text: string; className?: string }) {
  return (
    <div className={`space-y-4 leading-relaxed text-stone-600 ${className}`}>
      {text.split(/\n\s*\n/).map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
        </p>
      ))}
    </div>
  );
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const [city, settings] = await Promise.all([
    prisma.city.findUnique({ where: { slug } }),
    getSiteSettings(),
  ]);
  if (!city) notFound();

  const guide = parseGuide(city.guide);
  const sections = guideSections(guide);
  const whatsappUrl = buildWhatsAppLink(
    resolveWhatsAppPhone(settings.contactWhatsapp),
    `Olá! Estou hospedado(a) em ${city.name} e tenho uma dúvida.`,
  );

  // Seções alternam fundo branco / creme.
  const tone = (id: string) =>
    sections.findIndex((s) => s.id === id) % 2 === 0 ? "bg-white" : "bg-bark-50/60";

  return (
    <>
      {/* Capa */}
      <section className="relative isolate overflow-hidden bg-bark-900">
        {city.heroImage && (
          <Image
            src={city.heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-10 object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-bark-950/90 via-bark-900/50 to-bark-900/20" />
        <div className="mx-auto max-w-4xl px-4 pb-14 pt-24 sm:pb-20 sm:pt-32">
          <Eyebrow light>Guia do hóspede</Eyebrow>
          <h1 className="font-guide-serif mt-4 text-5xl font-semibold text-white sm:text-6xl">
            {settings.siteName}
            <span className="block text-3xl font-medium text-bark-200 sm:text-4xl">
              {city.name}
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-bark-100">
            Tudo o que você precisa saber para uma estadia tranquila, do check-in às recomendações
            da vizinhança.
          </p>
          {sections.length > 0 && (
            <nav aria-label="Seções do guia" className="mt-8 flex flex-wrap gap-2">
              {sections.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm text-white backdrop-blur transition hover:bg-white hover:text-bark-900"
                >
                  {s.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </section>

      {/* Navegação fixa das seções */}
      {sections.length > 0 && (
        <nav
          aria-label="Ir para seção"
          className="sticky top-[89px] z-30 border-b border-stone-200 bg-white/90 backdrop-blur"
        >
          <div className="mx-auto flex max-w-4xl gap-6 overflow-x-auto px-4 py-3 text-sm [scrollbar-width:none]">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="shrink-0 font-medium text-stone-500 transition hover:text-bark-700"
              >
                {s.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      {sections.length === 0 && (
        <section className="mx-auto max-w-2xl px-4 py-24 text-center">
          <Eyebrow>Em breve</Eyebrow>
          <SectionTitle>Estamos preparando este guia</SectionTitle>
          <p className="mt-4 text-stone-600">
            Enquanto isso, fale com a gente pelo WhatsApp para qualquer dúvida sobre a sua estadia.
          </p>
        </section>
      )}

      {/* Bem-vindo */}
      {guide.welcomeText && (
        <section id="bem-vindo" className={`scroll-mt-36 ${tone("bem-vindo")}`}>
          <div className="mx-auto max-w-4xl px-4 py-20">
            <Eyebrow>Seja bem-vindo</Eyebrow>
            <SectionTitle>{guide.welcomeTitle || "Que bom ter você aqui"}</SectionTitle>
            <Paragraphs text={guide.welcomeText} className="mt-8 max-w-2xl text-lg" />
          </div>
        </section>
      )}

      {/* Check-in */}
      {sections.some((s) => s.id === "check-in") && (
        <section id="check-in" className={`scroll-mt-36 ${tone("check-in")}`}>
          <div className="mx-auto max-w-4xl px-4 py-20">
            <div className="flex items-start justify-between gap-6">
              <div>
                <Eyebrow>Chegada e saída</Eyebrow>
                <SectionTitle>Check-in e informações</SectionTitle>
              </div>
              <KeyRound className="mt-6 h-10 w-10 shrink-0 text-bark-400" strokeWidth={1.25} />
            </div>

            {guide.checkInText && (
              <Paragraphs text={guide.checkInText} className="mt-8 max-w-2xl text-lg" />
            )}

            {(guide.checkInTime || guide.checkOutTime) && (
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {guide.checkInTime && (
                  <div className="rounded-2xl border border-bark-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 text-bark-500">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-[0.25em]">
                        Check-in
                      </span>
                    </div>
                    <p className="font-guide-serif mt-3 text-3xl font-semibold text-bark-900">
                      {guide.checkInTime}
                    </p>
                  </div>
                )}
                {guide.checkOutTime && (
                  <div className="rounded-2xl border border-bark-100 bg-white p-6 shadow-sm">
                    <div className="flex items-center gap-2 text-bark-500">
                      <LogOut className="h-4 w-4" />
                      <span className="text-xs font-medium uppercase tracking-[0.25em]">
                        Check-out
                      </span>
                    </div>
                    <p className="font-guide-serif mt-3 text-3xl font-semibold text-bark-900">
                      {guide.checkOutTime}
                    </p>
                  </div>
                )}
              </div>
            )}

            {guide.units.length > 0 && (
              <div className="mt-12">
                <h3 className="text-xs font-medium uppercase tracking-[0.25em] text-stone-500">
                  Nossas unidades
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {guide.units.map((unit) => (
                    <div
                      key={unit.name}
                      className="rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-bark-200 hover:shadow-sm"
                    >
                      <div className="flex items-center gap-2">
                        <BedDouble className="h-5 w-5 text-brand-700" strokeWidth={1.5} />
                        <h4 className="font-guide-serif text-xl font-semibold text-bark-900">
                          {unit.name}
                        </h4>
                      </div>
                      {unit.guests && (
                        <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium uppercase tracking-wider text-brand-800">
                          <Users className="h-3.5 w-3.5" />
                          {unit.guests}
                        </p>
                      )}
                      {unit.details && (
                        <p className="mt-3 text-sm leading-relaxed text-stone-600">
                          {unit.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Regras */}
      {guide.rules.length > 0 && (
        <section id="regras" className={`scroll-mt-36 ${tone("regras")}`}>
          <div className="mx-auto max-w-4xl px-4 py-20">
            <Eyebrow>Boa convivência</Eyebrow>
            <SectionTitle>Regras da casa</SectionTitle>
            <ol className="mt-10 divide-y divide-stone-200 border-y border-stone-200">
              {guide.rules.map((rule, i) => (
                <li key={i} className="grid gap-2 py-7 sm:grid-cols-[5rem_1fr]">
                  <span className="font-guide-serif text-3xl font-semibold text-bark-300">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    {rule.title && (
                      <h3 className="font-guide-serif text-xl font-semibold text-bark-900">
                        {rule.title}
                      </h3>
                    )}
                    {rule.description && (
                      <p className="mt-1.5 leading-relaxed text-stone-600">{rule.description}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* Wi-Fi */}
      {guide.wifi.length > 0 && (
        <section id="wifi" className={`scroll-mt-36 ${tone("wifi")}`}>
          <div className="mx-auto max-w-4xl px-4 py-20">
            <div className="flex items-start justify-between gap-6">
              <div>
                <Eyebrow>Fique conectado</Eyebrow>
                <SectionTitle>Conexão Wi-Fi</SectionTitle>
              </div>
              <Wifi className="mt-6 h-10 w-10 shrink-0 text-bark-400" strokeWidth={1.25} />
            </div>
            {guide.wifiText && <p className="mt-6 text-lg text-stone-600">{guide.wifiText}</p>}
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {guide.wifi.map((net, i) => (
                <div key={i} className="rounded-2xl border border-bark-100 bg-white p-6 shadow-sm">
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-stone-400">
                    Nome da rede
                  </p>
                  <p className="font-guide-serif mt-2 text-2xl font-semibold text-bark-900">
                    {net.network}
                  </p>
                  {net.password && (
                    <>
                      <p className="mt-5 text-xs font-medium uppercase tracking-[0.25em] text-stone-400">
                        Senha
                      </p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                        <code className="rounded-lg bg-bark-50 px-3 py-1.5 font-mono text-lg text-bark-800">
                          {net.password}
                        </code>
                        <CopyButton value={net.password} label="Copiar senha" />
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recomendações */}
      {guide.recommendations.length > 0 && (
        <section id="recomendacoes" className={`scroll-mt-36 ${tone("recomendacoes")}`}>
          <div className="mx-auto max-w-4xl px-4 py-20">
            <Eyebrow>Nos arredores</Eyebrow>
            <SectionTitle>Recomendações</SectionTitle>
            {guide.recommendationsText && (
              <p className="mt-6 text-lg text-stone-600">{guide.recommendationsText}</p>
            )}
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {guide.recommendations.map((rec, i) => (
                <a
                  key={i}
                  href={directionsUrl(rec.name, rec.link, city.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-bark-200 hover:shadow-md"
                >
                  {rec.category && (
                    <span className="text-xs font-medium uppercase tracking-[0.25em] text-bark-500">
                      {rec.category}
                    </span>
                  )}
                  <span className="font-guide-serif mt-2 text-2xl font-semibold text-bark-900">
                    {rec.name}
                  </span>
                  {rec.description && (
                    <span className="mt-2 flex-1 leading-relaxed text-stone-600">
                      {rec.description}
                    </span>
                  )}
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-bark-600 group-hover:text-bark-800">
                    Me guie aqui
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Avaliação */}
      {(guide.reviewText || guide.reviewUrl) && (
        <section id="avaliacao" className={`scroll-mt-36 ${tone("avaliacao")}`}>
          <div className="mx-auto max-w-2xl px-4 py-24 text-center">
            <Eyebrow>Sua opinião importa</Eyebrow>
            <SectionTitle>{guide.reviewTitle || "Obrigado por nos escolher"}</SectionTitle>
            {guide.reviewText && (
              <p className="mt-6 text-lg leading-relaxed text-stone-600">{guide.reviewText}</p>
            )}
            <div className="mt-8 flex justify-center gap-2" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-8 w-8 fill-bark-200 text-bark-300" strokeWidth={1.25} />
              ))}
            </div>
            {guide.reviewUrl && (
              <a
                href={guide.reviewUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-bark-800 px-6 py-3 text-sm font-medium text-white transition hover:bg-bark-900"
              >
                Deixar minha avaliação
                <ArrowRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </section>
      )}

      {/* Ajuda */}
      <section className="border-t border-stone-200 bg-bark-50/60">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 py-12 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-guide-serif text-xl font-semibold text-bark-900">
              Precisa de alguma coisa?
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Estamos por perto para ajudar durante toda a sua estadia.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-brand-800"
              >
                <MessageCircle className="h-4 w-4" />
                Falar no WhatsApp
              </a>
            <Link
              href={`/cidades/${city.slug}`}
              className="inline-flex items-center rounded-full border border-bark-200 px-5 py-2.5 text-sm font-medium text-bark-800 transition hover:bg-white"
            >
              Sobre {city.name}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
