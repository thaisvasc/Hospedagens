import type { Metadata } from "next";
import { Lora } from "next/font/google";

const serif = Lora({
  variable: "--font-guide-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

// O guia mostra senhas de Wi-Fi e instruções de acesso: fica fora dos buscadores.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function GuideLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${serif.variable} bg-white`}>{children}</div>;
}
