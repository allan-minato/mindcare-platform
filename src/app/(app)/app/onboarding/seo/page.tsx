import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SeoStudio } from "@/app/(admin)/admin/sites/seo-studio";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";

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
