import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getTextOverlap } from "@/lib/sites/variety";

export const instant = false;

export const metadata: Metadata = {
  title: "Textos e seções · Onboarding · MindCare",
};

type PageProps = {
  searchParams: Promise<{ abrir?: string | string[]; campo?: string | string[] }>;
};

export default async function OnboardingTextosPage({ searchParams }: PageProps) {
  const { site } = await loadOnboardingSite("textos");
  const { abrir, campo } = await searchParams;
  const [baseDocument, textOverlap] = await Promise.all([
    getPreviewDocument(site.id),
    getTextOverlap(site.id),
  ]);
  if (!baseDocument || !site.home_page) notFound();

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
