import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { hasGuideContent, parseGuide } from "@/lib/guide";

export const metadata: Metadata = {
  title: "Guia do hóspede",
  description: "Check-in, regras da casa, Wi-Fi e recomendações de cada hospedagem.",
};

export default async function GuideIndexPage() {
  const cities = await prisma.city.findMany({
    orderBy: { name: "asc" },
    select: { name: true, slug: true, heroImage: true, guide: true },
  });

  const items = cities.map((city) => ({
    ...city,
    ready: hasGuideContent(parseGuide(city.guide)),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-20">
      <p className="text-xs font-medium uppercase tracking-[0.3em] text-bark-500">
        Guia do hóspede
      </p>
      <h1 className="font-guide-serif mt-3 text-4xl font-semibold text-bark-900 sm:text-5xl">
        Onde você está hospedado?
      </h1>
      <p className="mt-4 max-w-xl text-lg text-stone-600">
        Escolha a sua hospedagem para ver check-in, regras da casa, Wi-Fi e as nossas dicas da
        região.
      </p>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {items.map((city) => {
          const card = (
            <>
              <div className="relative aspect-[4/3] overflow-hidden bg-bark-100">
                {city.heroImage && (
                  <Image
                    src={city.heroImage}
                    alt={city.name}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bark-950/80 via-bark-900/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <h2 className="font-guide-serif text-3xl font-semibold text-white">
                    {city.name}
                  </h2>
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-bark-100">
                    {city.ready ? (
                      <>
                        Abrir guia
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                      </>
                    ) : (
                      "Em breve"
                    )}
                  </p>
                </div>
              </div>
            </>
          );

          return city.ready ? (
            <Link
              key={city.slug}
              href={`/guia/${city.slug}`}
              className="group overflow-hidden rounded-2xl shadow-sm ring-1 ring-stone-200 transition hover:shadow-lg"
            >
              {card}
            </Link>
          ) : (
            <div
              key={city.slug}
              className="overflow-hidden rounded-2xl opacity-70 ring-1 ring-stone-200"
              aria-disabled
            >
              {card}
            </div>
          );
        })}
      </div>
    </div>
  );
}
