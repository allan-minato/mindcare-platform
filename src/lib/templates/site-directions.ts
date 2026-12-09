import "server-only";

import { listRecentRuns } from "@/lib/ai-content";
import { applyDirectionToSite } from "@/lib/sites/apply-direction";
import { getPreviewDocument } from "@/lib/sites/preview";
import { parseSiteTheme } from "@/lib/sites/theme";
import { getStyleUsage } from "@/lib/sites/variety";
import { buildDirections, type SiteDirection } from "@/lib/templates/directions";
import {
  rankTemplates,
  recommendTemplate,
  type TemplateRecommendation,
} from "@/lib/templates/recommend";
import { isTemplateKey } from "@/lib/templates/registry";

/**
 * As direções prontas de um site (sem IA): modelo que combina com os
 * documentos + cores, fontes e formatos pouco usados pelos outros sites.
 */
export async function loadSiteDirections(siteId: string): Promise<{
  directions: SiteDirection[];
  recommendation: TemplateRecommendation;
} | null> {
  const [baseDocument, runs, usage] = await Promise.all([
    getPreviewDocument(siteId),
    listRecentRuns(siteId, 10),
    getStyleUsage(siteId),
  ]);
  if (!baseDocument) return null;

  const latest = runs.find((run) => run.action === "generate" && run.canonical_package);
  const pkg = latest?.canonical_package ?? null;
  const hasLogo = Boolean(parseSiteTheme(baseDocument.site.theme).logo_url);

  const homeSections = baseDocument.pages.find((page) => page.path === "/")?.sections ?? [];
  const imageOf = (module: string) => {
    const content = homeSections.find((section) => section.module === module)?.content ?? {};
    return typeof content.image_url === "string" && content.image_url.trim().length > 0;
  };

  return {
    recommendation: recommendTemplate(pkg, { hasLogo }),
    directions: buildDirections({
      siteId,
      ranking: rankTemplates(pkg, { hasLogo }),
      usage,
      isTemplate: isTemplateKey,
      heroHasPhoto: imageOf("hero") || Boolean(baseDocument.professional.photo_url?.trim()),
      aboutHasPhoto: imageOf("about"),
    }),
  };
}

/**
 * Aplica a direção recomendada (a primeira). Usado no onboarding, ao chegar
 * no Visual: o site já abre com uma combinação própria, e a pessoa troca ali
 * mesmo se quiser. Quem chama confere o acesso.
 */
export async function applyRecommendedDirection(siteId: string): Promise<{ error?: string }> {
  const loaded = await loadSiteDirections(siteId);
  const first = loaded?.directions[0];
  if (!first) return { error: "Nenhuma direção disponível." };
  return applyDirectionToSite(siteId, { ...first });
}

/** A direção que o site usa agora, se for uma das sugeridas. */
export function currentDirectionId(
  directions: SiteDirection[],
  templateKey: string,
  theme: unknown,
): string | null {
  const parsed = parseSiteTheme(theme);
  const match = directions.find(
    (direction) =>
      direction.template === templateKey &&
      direction.palette === parsed.palette &&
      direction.fontPair === parsed.font_pair &&
      direction.shape === parsed.shape &&
      direction.background === parsed.background,
  );
  return match?.id ?? null;
}
