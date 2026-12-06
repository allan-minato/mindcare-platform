import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  applyDirectionOnboarding,
  chooseModelOnboarding,
} from "@/app/(app)/app/onboarding/modelo/actions";
import { ModelChooser } from "@/app/(app)/app/sites/[id]/modelo/model-chooser";
import { listRecentRuns } from "@/lib/ai-content";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import { parseSiteTheme } from "@/lib/sites/theme";
import { getStyleUsage } from "@/lib/sites/variety";
import { buildDirections } from "@/lib/templates/directions";
import { rankTemplates, recommendTemplate } from "@/lib/templates/recommend";
import { isTemplateKey, templateKeys, templateLabel } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Escolher modelo · Onboarding · MindCare",
};

const TEMPLATE_DESCRIPTIONS: Record<(typeof templateKeys)[number], string> = {
  acolhedor: "Tons quentes, tipografia editorial e leitura tranquila.",
  minimalista: "Limpo e direto, com hierarquia clara e tipografia moderna.",
  premium: "Fundo escuro, composição sofisticada e tipografia refinada.",
  assinatura: "A sua marca no centro: logo em destaque e cores da sua identidade.",
  revista:
    "Como uma matéria de revista: foto em destaque, títulos marcantes e seus artigos.",
};

type PageProps = {
  searchParams: Promise<{ aplicado?: string | string[] }>;
};

export default async function OnboardingModeloPage({ searchParams }: PageProps) {
  const { site, state } = await loadOnboardingSite("modelo");
  const { aplicado } = await searchParams;
  const [baseDocument, runs, usage] = await Promise.all([
    getPreviewDocument(site.id),
    listRecentRuns(site.id, 10),
    getStyleUsage(site.id),
  ]);
  if (!baseDocument) notFound();

  const latest = runs.find(
    (run) => run.action === "generate" && run.canonical_package,
  );
  const hasLogo = Boolean(parseSiteTheme(site.theme).logo_url);
  const recommendation = recommendTemplate(latest?.canonical_package ?? null, {
    hasLogo,
  });

  const homeSections =
    baseDocument.pages.find((page) => page.path === "/")?.sections ?? [];
  const imageOf = (module: string) => {
    const content =
      homeSections.find((section) => section.module === module)?.content ?? {};
    return (
      typeof content.image_url === "string" && content.image_url.trim().length > 0
    );
  };
  const directions = buildDirections({
    siteId: site.id,
    ranking: rankTemplates(latest?.canonical_package ?? null, { hasLogo }),
    usage,
    isTemplate: isTemplateKey,
    heroHasPhoto:
      imageOf("hero") || Boolean(baseDocument.professional.photo_url?.trim()),
    aboutHasPhoto: imageOf("about"),
  });
  const appliedCount = typeof aplicado === "string" ? aplicado : "";

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Escolha o visual do seu site</h1>
        <p>
          {state.progress.manual
            ? "Comece pelo visual: escolha uma direção pronta. Os textos você escreve no passo Seus textos, e dá para trocar o visual até a primeira publicação."
            : "Seu texto já está no site. Escolha uma direção pronta — dá para trocar depois, até a primeira publicação."}
        </p>
      </header>
      <ModelChooser
        current={site.template_key}
        recommended={recommendation.key}
        reason={recommendation.reason}
        baseDocument={baseDocument}
        previewHref={`/preview/${site.id}`}
        options={templateKeys.map((key) => ({
          key,
          name: templateLabel(key),
          description: TEMPLATE_DESCRIPTIONS[key],
        }))}
        directions={directions}
        action={chooseModelOnboarding.bind(null, site.id, appliedCount)}
        directionAction={applyDirectionOnboarding.bind(null, site.id, appliedCount)}
      />
    </>
  );
}
