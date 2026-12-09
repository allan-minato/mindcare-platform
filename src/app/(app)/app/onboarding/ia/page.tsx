import type { Metadata } from "next";

import { HomeAiView } from "@/app/(admin)/admin/sites/site-home-view";
import { PageTour } from "@/components/portal/beta-guide";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";
import { startWithoutDocuments } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";

export const instant = false;

export const metadata: Metadata = {
  title: "Documentos e IA · Onboarding · MindCare",
};

/** Tour da página: cada passo aponta para um trecho marcado com `data-tour`. */
const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "proximo-passo",
    title: "Seu próximo passo",
    body: "Este cartão mostra sempre o que fazer agora. A linha embaixo indica em que etapa você está, até a publicação.",
  },
  {
    target: "documentos",
    title: "Um campo para cada documento",
    body: "Arraste cada arquivo (PDF ou Word, até 10 MB) para o seu campo, ou clique para escolher. A IA lê cada documento pelo papel dele: tom de voz, paciente ideal e sua trajetória.",
  },
  {
    target: "gerar",
    title: "Gerar com IA",
    body: "Com os 3 documentos enviados, este botão libera. Em cerca de 1 minuto a IA escreve todas as seções no rascunho, e você revisa cada uma em Seus textos antes de enviar.",
  },
  {
    target: "abas",
    title: "Sua marca e Histórico",
    body: "Abrem depois da primeira geração. Em Sua marca, você vê o que a IA entendeu de você; em Histórico, as propostas já geradas.",
  },
  {
    target: "privacidade",
    title: "Documentos protegidos",
    body: "Seus arquivos ficam em armazenamento privado e servem só para escrever o seu site. Registro, telefone e endereço vêm do cadastro: a IA nunca inventa.",
  },
  {
    target: "sem-documentos",
    title: "Sem os documentos agora?",
    body: "Dá para seguir sem a IA e escrever cada seção com as suas palavras no passo Seus textos. Os documentos podem ser enviados depois.",
  },
];

export default async function OnboardingIaPage() {
  const { site } = await loadOnboardingSite("ia");

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Envie os documentos e gere o site</h1>
        <p>
          Suba os 3 documentos da mentoria (PDF ou Word) e a IA escreve a primeira versão de todas
          as seções. Depois você escolhe o visual e revisa cada texto, com a prévia ao lado.
        </p>
        <div className="mc-onboarding-hero-tour">
          <PageTour slug="onboarding-ia" title="Documentos e IA" steps={TOUR_STEPS} />
        </div>
      </header>
      <HomeAiView
        site={site}
        portal="onboarding"
        base="/app/onboarding"
        setupPending={false}
      />
      <form action={startWithoutDocuments} className="mc-onboarding-skip" data-tour="sem-documentos">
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
