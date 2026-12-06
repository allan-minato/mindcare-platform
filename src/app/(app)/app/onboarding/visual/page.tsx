import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
import {
  suggestSiteTheme,
  updateSiteTheme,
} from "@/app/(admin)/admin/sites/theme-actions";
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";

export const instant = false;

export const metadata: Metadata = {
  title: "Identidade visual · Onboarding · MindCare",
};

export default async function OnboardingVisualPage() {
  const { site } = await loadOnboardingSite("visual");
  // As direções prontas ficam no passo Modelo; aqui é só o ajuste fino.
  const [baseDocument, aiDocuments] = await Promise.all([
    getPreviewDocument(site.id),
    listActiveAiDocuments(site.id),
  ]);
  if (!baseDocument) notFound();

  const saveTheme = updateSiteTheme.bind(null, site.id, "app");
  const suggestTheme = hasThemeSourceDocuments(aiDocuments)
    ? suggestSiteTheme.bind(null, site.id)
    : undefined;

  const homeSections = site.home_page?.sections ?? [];
  const photoOf = (module: string) => {
    const section = homeSections.find((item) => item.module_key === module);
    if (!section) return null;
    const imageUrl =
      typeof section.content.image_url === "string"
        ? section.content.image_url
        : "";
    const focus = section.settings.focus as
      | { x?: unknown; y?: unknown }
      | undefined;
    return {
      imageUrl,
      focus:
        focus && typeof focus.x === "number" && typeof focus.y === "number"
          ? { x: focus.x, y: focus.y }
          : null,
    };
  };
  const heroPhoto = photoOf("hero");
  const aboutPhoto = photoOf("about");
  const profilePhotoUrl = baseDocument.professional.photo_url?.trim() ?? "";

  const continueAction = markOnboardingProgress.bind(
    null,
    { visual: true },
    "/app/onboarding/textos",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Identidade visual</h1>
        <p>
          O modelo já definiu um ponto de partida. Aqui você ajusta cores,
          fontes e fotos, se quiser. Salve e continue.
        </p>
      </header>
      <div className="theme-page">
        <SiteThemeForm
          key={`${site.template_key}:${JSON.stringify(site.theme ?? {})}`}
          action={saveTheme}
          initial={parseSiteTheme(site.theme)}
          templateKey={site.template_key}
          baseDocument={baseDocument}
          siteId={site.id}
          previewHref={`/preview/${site.id}`}
          suggestAction={suggestTheme}
          aiHref="/app/onboarding/ia"
          photos={{
            hero: heroPhoto,
            about: aboutPhoto,
            profilePhotoUrl,
            profileHref: "/app/onboarding/cadastro",
          }}
        />
      </div>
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
