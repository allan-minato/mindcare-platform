import type { Metadata } from "next";

import { HomeAiView } from "@/app/(admin)/admin/sites/site-home-view";
import { loadOnboardingSite } from "@/lib/onboarding/load";

export const instant = false;

export const metadata: Metadata = {
  title: "Documentos e IA · Onboarding · MindCare",
};

export default async function OnboardingIaPage() {
  const { site } = await loadOnboardingSite("ia");

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Envie os documentos e gere o site</h1>
        <p>
          Suba os 3 PDFs da mentoria e deixe a IA escrever a primeira versão.
          Nada entra no site sem você revisar e aplicar.
        </p>
      </header>
      <HomeAiView
        site={site}
        portal="onboarding"
        base="/app/onboarding"
        setupPending={false}
      />
    </>
  );
}
