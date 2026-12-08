import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

/** Evita pré-render no build Docker (sem Postgres no stage de build). */
export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Villa 341 | Hospedagens em Indaiatuba e Guarujá",
    template: "%s | Villa 341",
  },
  description:
    "Kitnets em Indaiatuba e apartamento no Guarujá para hospedagem por temporada. Reserve direto com a Villa 341.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        {children}
      </body>
    </html>
  );
}
