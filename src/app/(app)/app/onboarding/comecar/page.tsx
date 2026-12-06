import type { Metadata } from "next";

import { SiteStartShowcase } from "@/app/(app)/app/site-start-showcase";
import { loadOnboardingStep } from "@/lib/onboarding/load";

export const instant = false;

export const metadata: Metadata = {
  title: "Começar o site · Onboarding · MindCare",
};

export default async function OnboardingComecarPage() {
  const { professional } = await loadOnboardingStep("comecar");
  const displayName =
    professional.professional_name?.trim() ||
    professional.full_name.split(" ")[0] ||
    "você";
  const firstName = displayName.split(" ")[0] || displayName;

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Hora de criar o seu site</h1>
        <p>
          Seus documentos da mentoria viram a primeira versão do site. Depois
          você revisa, escolhe o visual e pede a publicação.
        </p>
      </header>
      <SiteStartShowcase
        name={displayName}
        photoUrl={professional.photo_url}
        firstName={firstName}
        justCompleted={false}
      />
    </>
  );
}
