import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { PageTour } from "@/components/portal/beta-guide";
import {
  OnboardingNextStep,
  OnboardingSkipLink,
} from "@/components/portal/onboarding-next-step";
import { IconSparkles } from "@/components/portal/icons";
import { hasAppliedGeneration } from "@/lib/ai-content";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import type { SiteSection } from "@/lib/sites/schema";
import { getTextOverlap } from "@/lib/sites/variety";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";
import { moduleLabel } from "@/modules/registry";

/** Tour da página: cada passo aponta para um trecho marcado com `data-tour`. */
const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "atalhos",
    title: "Todas as seções num lugar",
    body: "Cada botão leva direto a uma seção do site, na ordem em que aparecem. As ocultas aparecem riscadas.",
  },
  {
    target: "secao",
    title: "Abra uma seção para editar",
    body: "Toque no cartão para abrir os campos. Escreva com as suas palavras; no fim do cartão dá para subir ou descer a seção no site.",
  },
  {
    target: "visibilidade",
    title: "Mostrar ou ocultar",
    body: "Desligue para esconder a seção sem apagar o texto. Ela volta igual quando você ligar de novo.",
  },
  {
    target: "parecidos",
    title: "Textos parecidos com outros sites",
    body: "Quando um texto fica parecido com o de outros sites da plataforma, aparece um aviso com o caminho para reescrever. Texto original deixa o site com a sua cara e ajuda no Google.",
  },
  {
    target: "previa",
    title: "Prévia ao vivo",
    body: "A seção que você está editando aparece inteira aqui, e cada letra digitada entra na hora.",
  },
  {
    target: "salvar",
    title: "Salvamento automático",
    body: "O que você escreve é salvo sozinho em instantes, no rascunho. Nada vai ao ar antes do envio para a equipe MindCare.",
  },
  {
    target: "continuar",
    title: "Seguir em frente",
    body: "Não precisa revisar tudo agora: continue e volte quando quiser. A equipe MindCare revisa o site antes de colocá-lo no ar.",
  },
];

export const instant = false;

export const metadata: Metadata = {
  title: "Textos e seções · Onboarding · MindCare",
};

/** Seções que a pessoa escreve (as demais vêm do cadastro: nome, contato, endereço). */
const WRITTEN_MODULES = new Set([
  "about",
  "approach",
  "audience",
  "services",
  "specialties",
  "how_it_works",
  "faq",
]);

function hasText(value: unknown): boolean {
  if (typeof value === "string") {
    const text = value.trim();
    return text.length > 0 && !/^(https?:\/\/|\/media\/)/.test(text);
  }
  if (Array.isArray(value)) return value.some(hasText);
  if (value && typeof value === "object") return Object.values(value).some(hasText);
  return false;
}

function emptyWrittenSections(sections: SiteSection[]) {
  return sections.filter(
    (section) =>
      section.is_visible &&
      WRITTEN_MODULES.has(section.module_key) &&
      !hasText(section.content),
  );
}

type PageProps = {
  searchParams: Promise<{ abrir?: string | string[]; campo?: string | string[] }>;
};

export default async function OnboardingTextosPage({ searchParams }: PageProps) {
  const { site, state } = await loadOnboardingSite("textos");
  const { abrir, campo } = await searchParams;
  const [baseDocument, textOverlap, aiApplied] = await Promise.all([
    getPreviewDocument(site.id),
    getTextOverlap(site.id),
    hasAppliedGeneration(site.id),
  ]);
  if (!baseDocument || !site.home_page) notFound();

  const emptySections = emptyWrittenSections(site.home_page.sections);
  const manual = Boolean(state.progress.manual);

  const continueAction = markOnboardingProgress.bind(
    null,
    { texts: true },
    "/app/onboarding/seo",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Revise os textos</h1>
        <p>
          Ajuste as seções com as suas palavras. Não precisa editar tudo agora —
          você pode continuar e voltar depois.
        </p>
        <div className="mc-onboarding-hero-tour">
          <PageTour slug="onboarding-textos" title="Seus textos" steps={TOUR_STEPS} />
          <OnboardingSkipLink action={continueAction} nextLabel="Aparecer no Google" />
        </div>
      </header>
      {aiApplied && !manual && !state.progress.texts ? (
        // A primeira geração entra sozinha no rascunho: aqui é onde a pessoa revisa.
        <section className="mc-onboarding-ai-note" aria-label="Textos escritos pela IA">
          <span className="mc-onboarding-ai-note-icon" aria-hidden="true">
            <IconSparkles size={17} />
          </span>
          <div>
            <p className="mc-onboarding-ai-note-title">
              Estes textos foram escritos pela IA a partir dos seus documentos
            </p>
            <p className="mc-onboarding-ai-note-text">
              Leia cada seção e ajuste o que não soar como você. Nada vai ao ar antes do envio
              e da revisão da equipe MindCare.
            </p>
          </div>
        </section>
      ) : null}
      {emptySections.length > 0 ? (
        <section
          className="mc-onboarding-empty"
          data-tone={manual ? "manual" : "ai"}
          aria-label="Seções ainda sem texto"
        >
          <p className="mc-onboarding-empty-title">
            {emptySections.length === 1
              ? "1 seção ainda está sem texto"
              : `${emptySections.length} seções ainda estão sem texto`}
          </p>
          <p className="mc-onboarding-empty-text">
            {manual
              ? "Como você vai escrever sem a IA, comece por elas. Seção vazia não aparece bonita no site — se preferir, no envio você pode pedir para a equipe MindCare finalizar."
              : "A IA não preencheu estas seções. Escreva com as suas palavras ou, no envio, peça para a equipe MindCare finalizar."}
          </p>
          <ul className="mc-onboarding-empty-list">
            {emptySections.map((section) => (
              <li key={section.id}>
                <Link
                  href={`/app/onboarding/textos?abrir=${encodeURIComponent(section.section_key)}`}
                  scroll={false}
                >
                  {moduleLabel(section.module_key)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <SiteSectionsEditor
        siteId={site.id}
        sections={site.home_page.sections}
        baseDocument={baseDocument}
        fullPreviewHref={`/preview/${site.id}`}
        textOverlap={textOverlap}
        openSectionKey={typeof abrir === "string" ? abrir : undefined}
        openFieldPath={typeof campo === "string" ? campo : undefined}
      />
      <OnboardingNextStep
        action={continueAction}
        nextLabel="Aparecer no Google"
        hint="Não precisa revisar tudo agora: dá para voltar depois."
      />
    </>
  );
}
