import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { IconSparkles } from "@/components/portal/icons";
import { hasAppliedGeneration } from "@/lib/ai-content";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import type { SiteSection } from "@/lib/sites/schema";
import { getTextOverlap } from "@/lib/sites/variety";
import { moduleLabel } from "@/modules/registry";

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
      <div className="mc-onboarding-actions">
        <form action={continueAction}>
          <button type="submit" className="portal-btn portal-btn-primary">
            Continuar
          </button>
        </form>
      </div>
    </>
  );
}
