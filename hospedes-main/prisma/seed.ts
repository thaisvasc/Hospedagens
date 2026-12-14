import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { INDAIATUBA_GUIDE } from "./guide-indaiatuba";

const prisma = new PrismaClient();

// Fotos dos imóveis (arquivos em public/photos). O primeiro item é a capa.
const KIT_1_PHOTOS = [
  { url: "/photos/kit-1/01.webp", alt: "Cama de casal e cozinha integrada" },
  { url: "/photos/kit-1/02.webp", alt: "Cama de casal e sofá" },
  { url: "/photos/kit-1/03.webp", alt: "Quarto com TV e ar-condicionado" },
  { url: "/photos/kit-1/04.webp", alt: "Quarto com sofá" },
  { url: "/photos/kit-1/05.webp", alt: "Cama de casal e armário" },
  { url: "/photos/kit-1/06.webp", alt: "Cama e mesa de refeições" },
  { url: "/photos/kit-1/07.webp", alt: "Visão geral do quarto" },
  { url: "/photos/kit-1/08.webp", alt: "Sofá" },
  { url: "/photos/kit-1/09.webp", alt: "Cozinha com mesa de apoio" },
  { url: "/photos/kit-1/10.webp", alt: "Cozinha equipada" },
  { url: "/photos/kit-1/11.webp", alt: "Bancada e pia da cozinha" },
  { url: "/photos/kit-1/12.webp", alt: "Cozinha com frigobar" },
  { url: "/photos/kit-1/13.webp", alt: "Utensílios e cafeteira" },
  { url: "/photos/kit-1/14.webp", alt: "Banheiro com box de vidro" },
  { url: "/photos/kit-1/15.webp", alt: "Mimos de boas-vindas" },
  { url: "/photos/kit-1/16.webp", alt: "Garagem coberta" },
  { url: "/photos/kit-1/17.webp", alt: "Área externa e entrada" },
  { url: "/photos/kit-1/18.webp", alt: "Área externa com mesa" },
  { url: "/photos/kit-1/19.webp", alt: "Pátio externo" },
  { url: "/photos/kit-1/20.webp", alt: "Corredor externo" },
  { url: "/photos/kit-1/21.webp", alt: "Portão de entrada" },
];

const KIT_2_PHOTOS = [
  { url: "/photos/kit-2/01.webp", alt: "Quarto com cama de casal e mesa" },
  { url: "/photos/kit-2/02.webp", alt: "Cama de casal" },
  { url: "/photos/kit-2/03.webp", alt: "Quarto com mesa e cadeiras" },
  { url: "/photos/kit-2/04.webp", alt: "Cama de casal e ar-condicionado" },
  { url: "/photos/kit-2/05.webp", alt: "Quarto com TV e bancada" },
  { url: "/photos/kit-2/06.webp", alt: "Cozinha com micro-ondas e frigobar" },
  { url: "/photos/kit-2/07.webp", alt: "Cozinha equipada" },
  { url: "/photos/kit-2/08.webp", alt: "Cantinho do café" },
  { url: "/photos/kit-2/09.webp", alt: "Banheiro" },
  { url: "/photos/kit-2/10.webp", alt: "Área externa" },
];

const GUARUJA_PHOTOS = [
  { url: "/photos/guaruja/01.webp", alt: "Sala integrada à varanda envidraçada" },
  { url: "/photos/guaruja/02.webp", alt: "Sala de estar" },
  { url: "/photos/guaruja/03.webp", alt: "Sala de estar" },
  { url: "/photos/guaruja/04.webp", alt: "Sala de estar" },
  { url: "/photos/guaruja/05.webp", alt: "Vista da varanda" },
  { url: "/photos/guaruja/06.webp", alt: "Varanda" },
  { url: "/photos/guaruja/07.webp", alt: "Varanda" },
  { url: "/photos/guaruja/08.webp", alt: "Varanda" },
  { url: "/photos/guaruja/09.webp", alt: "Varanda" },
  { url: "/photos/guaruja/10.webp", alt: "Churrasqueira na varanda" },
  { url: "/photos/guaruja/11.webp", alt: "Cozinha" },
  { url: "/photos/guaruja/12.webp", alt: "Cozinha" },
  { url: "/photos/guaruja/13.webp", alt: "Cozinha" },
  { url: "/photos/guaruja/14.webp", alt: "Cozinha" },
  { url: "/photos/guaruja/15.webp", alt: "Suíte" },
  { url: "/photos/guaruja/16.webp", alt: "Suíte" },
  { url: "/photos/guaruja/17.webp", alt: "Banheiro da suíte" },
  { url: "/photos/guaruja/18.webp", alt: "Banheiro da suíte" },
  { url: "/photos/guaruja/19.webp", alt: "Quarto 1" },
  { url: "/photos/guaruja/20.webp", alt: "Quarto 1" },
  { url: "/photos/guaruja/21.webp", alt: "Quarto 1" },
  { url: "/photos/guaruja/22.webp", alt: "Quarto 2" },
  { url: "/photos/guaruja/23.webp", alt: "Quarto 2" },
  { url: "/photos/guaruja/24.webp", alt: "Banheiro social" },
  { url: "/photos/guaruja/25.webp", alt: "Lavanderia" },
  { url: "/photos/guaruja/26.webp", alt: "Entrada" },
];

async function main() {
  const passwordHash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || "changeme123",
    12,
  );

  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL || "admin@example.com" },
    update: {},
    create: {
      email: process.env.ADMIN_EMAIL || "admin@example.com",
      passwordHash,
      name: process.env.ADMIN_NAME || "Administrador",
    },
  });

  // O seed só CRIA dados. Se algo já existir, não sobrescreve o que foi
  // editado no painel admin (update: {}).
  await prisma.siteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteName: "Villa 341",
      homeHeroTitle: "Sua estadia com conforto e praticidade",
      homeHeroSubtitle:
        "Kitnets em Indaiatuba e apartamento no Guarujá para hospedagem por temporada",
      homeHeroImages: ["/photos/kit-1/01.webp"],
      aboutTitle: "Sobre a Villa 341",
      // RASCUNHO — edite em Admin > Conteúdo
      aboutContent:
        "A Villa 341 reúne hospedagens por temporada pensadas para quem quer conforto, praticidade e um atendimento próximo.\n\nSão kitnets em Indaiatuba e um apartamento no Guarujá, todos equipados para você chegar e se sentir em casa. Reserve direto com a gente e fale com a Thais pelo WhatsApp para tirar dúvidas ou combinar sua estadia.",
      contactPhone: "(19) 99576-7281",
      contactWhatsapp: "5519995767281",
      contactAddress: "Indaiatuba, SP",
      socialInstagram: "https://www.instagram.com/villa341.indaia",
      notificationEmail: process.env.ADMIN_EMAIL || "admin@example.com",
      mapLat: -23.0816,
      mapLng: -47.2108,
    },
  });

  const indaiatuba = await prisma.city.upsert({
    where: { slug: "indaiatuba" },
    update: {},
    create: {
      name: "Indaiatuba",
      slug: "indaiatuba",
      // RASCUNHO — edite em Admin > Cidades
      description:
        "Cidade do interior de São Paulo, tranquila e bem estruturada, ótima para quem viaja a trabalho, visita família ou quer um fim de semana sem pressa.",
      heroImage: "/photos/kit-1/01.webp",
      attractions: [],
      gallery: ["/photos/cidades/indaiatuba-fachada-villa341.webp"],
      guide: INDAIATUBA_GUIDE,
    },
  });

  // Preenche o guia só se ainda estiver vazio (não sobrescreve edições do admin).
  const indaiatubaGuide = indaiatuba.guide as Record<string, unknown> | null;
  if (!indaiatubaGuide || Object.keys(indaiatubaGuide).length === 0) {
    await prisma.city.update({
      where: { id: indaiatuba.id },
      data: { guide: INDAIATUBA_GUIDE },
    });
  }

  const guaruja = await prisma.city.upsert({
    where: { slug: "guaruja" },
    update: {},
    create: {
      name: "Guarujá",
      slug: "guaruja",
      // RASCUNHO — edite em Admin > Cidades
      description:
        "Praias no litoral paulista, a poucos minutos da areia. Ideal para temporadas de descanso em família ou com amigos.",
      heroImage: "/photos/cidades/guaruja-praia-enseada.webp",
      attractions: [],
      gallery: [],
    },
  });

  // ATENÇÃO: preços, capacidade e comodidades abaixo são PROVISÓRIOS.
  // Ajuste cada imóvel em Admin > Acomodações antes de divulgar.
  const accommodations = [
    {
      data: {
        cityId: indaiatuba.id,
        name: "Kitnet 1",
        slug: "kitnet-1",
        type: "KITNET",
        maxGuests: 2,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        pricePerNight: 150,
        featured: true,
        published: true,
        description:
          "Kitnet completa em Indaiatuba, com cama de casal, sofá, cozinha equipada, banheiro com box de vidro e garagem coberta. Acesso por self check-in e mimos de boas-vindas.",
        amenities: [
          "Ar-condicionado",
          "TV",
          "Cozinha equipada",
          "Frigobar",
          "Cafeteira",
          "Garagem coberta",
          "Self check-in",
          "Mimos de boas-vindas",
        ],
        rules: ["Não é permitido fumar", "Silêncio após as 22h"],
      },
      photos: KIT_1_PHOTOS,
    },
    {
      data: {
        cityId: indaiatuba.id,
        name: "Kitnet 2",
        slug: "kitnet-2",
        type: "KITNET",
        maxGuests: 2,
        bedrooms: 1,
        beds: 1,
        bathrooms: 1,
        pricePerNight: 150,
        featured: true,
        published: true,
        description:
          "Kitnet aconchegante em Indaiatuba, com cama de casal, mesa com cadeiras, cozinha com micro-ondas, frigobar e cantinho do café, banheiro e área externa. Acesso por self check-in.",
        amenities: [
          "Ar-condicionado",
          "TV",
          "Cozinha equipada",
          "Micro-ondas",
          "Frigobar",
          "Cafeteira",
          "Self check-in",
        ],
        rules: ["Não é permitido fumar", "Silêncio após as 22h"],
      },
      photos: KIT_2_PHOTOS,
    },
    {
      data: {
        cityId: guaruja.id,
        name: "Apartamento Guarujá",
        slug: "apartamento-guaruja",
        type: "APARTAMENTO",
        maxGuests: 4,
        bedrooms: 1,
        beds: 2,
        bathrooms: 1,
        pricePerNight: 300,
        featured: true,
        // Fica oculto até as fotos e os dados reais serem cadastrados.
        published: false,
        description: "Apartamento no Guarujá. Descrição em breve.",
        amenities: [],
        rules: [],
      },
      photos: GUARUJA_PHOTOS,
    },
  ];

  for (const { data, photos } of accommodations) {
    const accommodation = await prisma.accommodation.upsert({
      where: { slug: data.slug },
      update: {},
      create: data,
    });

    const hasPhotos = await prisma.accommodationPhoto.findFirst({
      where: { accommodationId: accommodation.id },
    });

    if (!hasPhotos && photos.length > 0) {
      await prisma.accommodationPhoto.createMany({
        data: photos.map((photo, index) => ({
          accommodationId: accommodation.id,
          url: photo.url,
          alt: `${data.name} — ${photo.alt}`,
          sortOrder: index,
        })),
      });
    }
  }

  console.log("Seed completed successfully");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
