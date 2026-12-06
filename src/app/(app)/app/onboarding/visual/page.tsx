import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
import {
  suggestSiteTheme,
  updateSiteTheme,
} from "@/app/(admin)/admin/sites/theme-actions";
import { applyVisualDirection } from "@/app/(app)/app/sites/[id]/visual/template-actions";
import { listRecentRuns } from "@/lib/ai-content";
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";
import { getStyleUsage } from "@/lib/sites/variety";
import { buildDirections } from "@/lib/templates/directions";
import { rankTemplates } from "@/lib/templates/recommend";
import { isTemplateKey } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Identidade visual · Onboarding · MindCare",
};

export default async function OnboardingVisualPage() {
  const { site } = await loadOnboardingSite("visual");
  const [baseDocument, aiDocuments, runs, usage] = await Promise.all([
    getPreviewDocument(site.id),
    listActiveAiDocuments(site.id),
    listRecentRuns(site.id, 10),
    getStyleUsage(site.id),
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

  const latest = runs.find(
    (run) => run.action === "generate" && run.canonical_package,
  );
  const hasLogo = Boolean(parseSiteTheme(site.theme).logo_url);
  const directions = buildDirections({
    siteId: site.id,
    ranking: rankTemplates(latest?.canonical_package ?? null, { hasLogo }),
    usage,
    isTemplate: isTemplateKey,
    heroHasPhoto: Boolean(heroPhoto?.imageUrl.trim() || profilePhotoUrl),
    aboutHasPhoto: Boolean(aboutPhoto?.imageUrl.trim()),
    fixedTemplate: site.template_key,
  });

  const continueAction = markOnboardingProgress.bind(
    null,
    { visual: true },
    "/app/onboarding/seo",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Identidade visual</h1>
        <p>
          Cores, fontes, fotos e formato. Salve o que quiser e continue — o
          mínimo já desbloqueia o próximo passo.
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
          directions={directions}
          applyDirection={applyVisualDirection.bind(null, site.id)}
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
