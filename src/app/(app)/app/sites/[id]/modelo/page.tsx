import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import {
  applyDirectionAndContinue,
  chooseModelAndContinue,
} from "@/app/(app)/app/sites/[id]/modelo/actions";
import { ModelChooser } from "@/app/(app)/app/sites/[id]/modelo/model-chooser";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { listRecentRuns } from "@/lib/ai-content";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { parseSiteTheme } from "@/lib/sites/theme";
import { getStyleUsage } from "@/lib/sites/variety";
import { buildDirections } from "@/lib/templates/directions";
import { rankTemplates, recommendTemplate } from "@/lib/templates/recommend";
import { isTemplateKey, templateKeys, templateLabel } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Escolha o modelo · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aplicado?: string | string[] }>;
};

const TEMPLATE_DESCRIPTIONS: Record<(typeof templateKeys)[number], string> = {
  acolhedor: "Tons quentes, tipografia editorial e leitura tranquila.",
  minimalista: "Limpo e direto, com hierarquia clara e tipografia moderna.",
  premium: "Fundo escuro, composição sofisticada e tipografia refinada.",
  assinatura: "A sua marca no centro: logo em destaque e cores da sua identidade.",
  revista: "Como uma matéria de revista: foto em destaque, títulos marcantes e seus artigos na página inicial.",
};

/**
 * Etapa do primeiro acesso logo depois de aplicar a proposta: escolher o
 * modelo do site já com o texto de verdade, com uma recomendação tirada da
 * leitura dos PDFs (sem chamar a IA de novo).
 */
export default async function ChooseModelPage({ params, searchParams }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const { aplicado } = await searchParams;
  const [site, baseDocument, runs, usage] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    listRecentRuns(id, 10),
    getStyleUsage(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  // Depois da primeira publicação, o modelo só muda com a equipe.
  if (site.live_publication_id || site.published_version != null) {
    redirect(`/app/sites/${id}/visual`);
  }

  const latest = runs.find((run) => run.action === "generate" && run.canonical_package);
  const hasLogo = Boolean(parseSiteTheme(site.theme).logo_url);
  const recommendation = recommendTemplate(latest?.canonical_package ?? null, { hasLogo });

  // Direções prontas: combinam com os PDFs e fogem do que outros sites já usam.
  const homeSections = baseDocument.pages.find((page) => page.path === "/")?.sections ?? [];
  const imageOf = (module: string) => {
    const content = homeSections.find((section) => section.module === module)?.content ?? {};
    return typeof content.image_url === "string" && content.image_url.trim().length > 0;
  };
  const directions = buildDirections({
    siteId: id,
    ranking: rankTemplates(latest?.canonical_package ?? null, { hasLogo }),
    usage,
    isTemplate: isTemplateKey,
    heroHasPhoto: imageOf("hero") || Boolean(baseDocument.professional.photo_url?.trim()),
    aboutHasPhoto: imageOf("about"),
  });
  const appliedCount = typeof aplicado === "string" ? aplicado : "";

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        backHref={`/app/sites/${id}?vista=conteudo`}
        backLabel="Pular por agora"
        title="Escolha o visual do seu site"
        lead="Seu texto já está no site. Separamos direções prontas para o seu perfil, diferentes dos outros sites da plataforma: veja cada uma com o seu conteúdo. Dá para trocar depois, até a primeira publicação."
      />
      <ModelChooser
        current={site.template_key}
        recommended={recommendation.key}
        reason={recommendation.reason}
        baseDocument={baseDocument}
        previewHref={`/preview/${id}`}
        options={templateKeys.map((key) => ({
          key,
          name: templateLabel(key),
          description: TEMPLATE_DESCRIPTIONS[key],
        }))}
        directions={directions}
        action={chooseModelAndContinue.bind(null, id, appliedCount)}
        directionAction={applyDirectionAndContinue.bind(null, id, appliedCount)}
      />
    </PortalPage>
  );
}
