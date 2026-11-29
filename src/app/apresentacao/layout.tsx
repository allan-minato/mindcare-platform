import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";

import "@/components/portal/portal.css";
import "@/app/apresentacao/apresentacao.css";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-portal-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-portal-sans",
});

export const metadata: Metadata = {
  title: "MindCare — Apresentação da Plataforma",
  description:
    "Visão geral do que já está disponível na plataforma MindCare e das próximas etapas em evolução (BETA).",
};

export default function ApresentacaoLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className={`${display.variable} ${sans.variable} portal-root`}>
      {children}
    </div>
  );
}
