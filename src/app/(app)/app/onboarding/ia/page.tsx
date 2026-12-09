import type { Metadata } from "next";

import { HomeAiView } from "@/app/(admin)/admin/sites/site-home-view";
import { startWithoutDocuments } from "@/lib/onboarding/actions";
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
          Suba os 3 documentos da mentoria (PDF ou Word) e deixe a IA escrever a primeira versão.
          Nada entra no site sem você revisar e aplicar.
        </p>
      </header>
      <HomeAiView
        site={site}
        portal="onboarding"
        base="/app/onboarding"
        setupPending={false}
      />
      <form action={startWithoutDocuments} className="mc-onboarding-skip">
        <p>
          <strong>Ainda não tem os documentos, ou prefere escrever com as suas palavras?</strong>{" "}
          Siga sem a IA: você escreve cada seção no passo Seus textos e pode enviar os documentos depois.
        </p>
        <button type="submit" className="portal-btn portal-btn-ghost">
          Vou escrever eu mesmo(a)
        </button>
      </form>
    </>
  );
}
