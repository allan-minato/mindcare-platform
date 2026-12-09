import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SeoStudio } from "@/app/(admin)/admin/sites/seo-studio";
import { PageTour } from "@/components/portal/beta-guide";
import {
  OnboardingNextStep,
  OnboardingSkipLink,
} from "@/components/portal/onboarding-next-step";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";
import { getPreviewDocument } from "@/lib/sites/preview";

/** Tour da página: cada passo aponta para um trecho marcado com `data-tour`. */
const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "saude",
    title: "Sua presença no Google",
    body: "Um resumo de quanto o site já está pronto para ser encontrado. Quando falta algo, o botão leva direto ao ajuste mais importante.",
  },
  {
    target: "abas-google",
    title: "Quatro partes",
    body: "Busca, Compartilhar, Onde atende e Avançado. Comece pela Busca; as outras já vêm preenchidas com o que dá para aproveitar do seu cadastro.",
  },
  {
    target: "busca",
    title: "Título e descrição",
    body: "São o título azul e o texto cinza que aparecem no Google. Escreva como o paciente fala, sem jargão, e veja o contador de tamanho ideal.",
  },
  {
    target: "termos",
    title: "Como as pessoas procuram você",
    body: "Termos montados a partir das suas áreas, cidade e modalidade. Cada um que entra no título ou na descrição ganha um ✓; não precisa usar todos.",
  },
  {
    target: "previa-google",
    title: "Prévia no Google",
    body: "Mostra como o resultado aparece no celular e no computador. No celular o texto fica mais curto, e é por ele que a maioria dos pacientes procura.",
  },
  {
    target: "previa-compartilhar",
    title: "Ao compartilhar o link",
    body: "É o cartão que aparece no WhatsApp, Instagram e LinkedIn quando alguém manda o link do seu site. A imagem você escolhe na aba Compartilhar.",
  },
  {
    target: "entende",
    title: "Como o Google entende você",
    body: "O que o site informa ao Google por trás da página: quem você é, registro, onde e como atende, contato e perguntas frequentes. Vem do cadastro e dos seus textos.",
  },
  {
    target: "checklist",
    title: "Checklist",
    body: "O que já ajuda o site a ser encontrado e o que ainda falta. Cada item pendente tem o caminho para resolver.",
  },
  {
    target: "salvar",
    title: "Salvar",
    body: "Aqui o salvamento é manual: toque em Salvar (ou Ctrl+S) depois de mudar algo. Tudo fica no rascunho até o envio.",
  },
  {
    target: "continuar",
    title: "Último passo antes do envio",
    body: "Com título e descrição prontos, continue para enviar o site à equipe MindCare. Dá para voltar e ajustar depois.",
  },
];

export const instant = false;

export const metadata: Metadata = {
  title: "SEO · Onboarding · MindCare",
};

export default async function OnboardingSeoPage() {
  const { site } = await loadOnboardingSite("seo");
  const baseDocument = await getPreviewDocument(site.id);
  if (!baseDocument) notFound();

  const continueAction = markOnboardingProgress.bind(
    null,
    { seo: true },
    "/app/onboarding/publicar",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Aparecer no Google</h1>
        <p>
          Defina pelo menos título e descrição. Depois é só pedir a publicação.
        </p>
        <div className="mc-onboarding-hero-tour">
          <PageTour slug="onboarding-google" title="Aparecer no Google" steps={TOUR_STEPS} />
          <OnboardingSkipLink action={continueAction} nextLabel="Enviar" />
        </div>
      </header>
      <SeoStudio
        site={site}
        baseDocument={baseDocument}
        portal="app"
        resolve={{
          editor: "/app/onboarding/textos",
          blog: "/app/onboarding/textos",
          professional: "/app/onboarding/cadastro",
        }}
      />
      <OnboardingNextStep
        action={continueAction}
        nextLabel="Enviar"
        hint="Aqui o salvamento é manual: salve antes de seguir."
      />
    </>
  );
}
