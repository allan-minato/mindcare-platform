import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
import {
  applyVisualDirection,
  chooseMyTemplate,
} from "@/app/(app)/app/sites/[id]/visual/template-actions";
import { TemplatePicker } from "@/app/(app)/app/sites/[id]/visual/template-picker";
import {
  suggestSiteTheme,
  updateSiteTheme,
} from "@/app/(admin)/admin/sites/theme-actions";
import {
  PortalPage,
  PortalPageHeader,
  StatusChip,
} from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { listRecentRuns } from "@/lib/ai-content";
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";
import { getStyleUsage } from "@/lib/sites/variety";
import { buildDirections } from "@/lib/templates/directions";
import { rankTemplates } from "@/lib/templates/recommend";
import { SiteThumb } from "@/components/site-editor/site-thumb";
import { isTemplateKey, templateKeys, templateLabel } from "@/lib/templates/registry";

const TEMPLATE_DESCRIPTIONS: Record<(typeof templateKeys)[number], string> = {
  acolhedor: "Elegante e humano, tons neutros e quentes, tipografia editorial.",
  minimalista: "Limpo e direto, hierarquia objetiva e tipografia moderna.",
  premium: "Sofisticado e escuro, composição exclusiva e tipografia refinada.",
  assinatura: "A sua marca no centro: logo em destaque e cores da sua identidade.",
  revista: "Como uma matéria de revista: foto em destaque, títulos marcantes e seus artigos na página inicial.",
};

export const instant = false;

export const metadata: Metadata = {
  title: "Identidade visual · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AppSiteVisualPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const [site, baseDocument, aiDocuments, runs, usage] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    listActiveAiDocuments(id),
    listRecentRuns(id, 10),
    getStyleUsage(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const live = Boolean(site.live_publication_id);
  // Antes da 1ª publicação o próprio profissional escolhe o modelo.
  const neverPublished = !live && site.published_version == null;
  const hasPendingChanges = site.has_pending_changes;
  const saveTheme = updateSiteTheme.bind(null, site.id, "app");
  const suggestTheme = hasThemeSourceDocuments(aiDocuments)
    ? suggestSiteTheme.bind(null, site.id)
    : undefined;

  // Fotos da abertura e do Sobre (editadas aqui junto com cores e fontes).
  const homeSections = site.home_page?.sections ?? [];
  const photoOf = (module: string) => {
    const section = homeSections.find((item) => item.module_key === module);
    if (!section) return null;
    const imageUrl = typeof section.content.image_url === "string" ? section.content.image_url : "";
    const focus = section.settings.focus as { x?: unknown; y?: unknown } | undefined;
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

  // Direções prontas: antes da 1ª publicação podem trocar o modelo; depois,
  // são variações do modelo atual.
  const latest = runs.find((run) => run.action === "generate" && run.canonical_package);
  const hasLogo = Boolean(parseSiteTheme(site.theme).logo_url);
  const directions = buildDirections({
    siteId: site.id,
    ranking: rankTemplates(latest?.canonical_package ?? null, { hasLogo }),
    usage,
    isTemplate: isTemplateKey,
    heroHasPhoto: Boolean(heroPhoto?.imageUrl.trim() || profilePhotoUrl),
    aboutHasPhoto: Boolean(aboutPhoto?.imageUrl.trim()),
    fixedTemplate: neverPublished ? undefined : site.template_key,
  });

  return (
    <PortalPage wide className="theme-page">
      <PortalPageHeader
        compact
        title="Identidade visual"
        lead="Tudo o que vale para o site inteiro: direção, modelo, fotos, cor, fontes e formato. Escolha e veja o site mudar ao lado; o site no ar muda quando a equipe MindCare publicar."
        meta={
          <StatusChip
            live={live}
            pending={hasPendingChanges}
            label={
              hasPendingChanges
                ? `No ar · v${site.published_version ?? "—"} · aguardando publicação`
                : live
                  ? `No ar · v${site.published_version ?? "—"} · atualizado`
                  : "Rascunho"
            }
          />
        }
        actions={
          <Link
            href={`/preview/${id}`}
            target="_blank"
            rel="noreferrer"
            className="portal-btn portal-btn-ghost"
          >
            Ver prévia
          </Link>
        }
      />

      <SiteThemeForm
        key={`${site.template_key}:${JSON.stringify(site.theme ?? {})}`}
        action={saveTheme}
        initial={parseSiteTheme(site.theme)}
        templateKey={site.template_key}
        baseDocument={baseDocument}
        siteId={site.id}
        previewHref={`/preview/${id}`}
        suggestAction={suggestTheme}
        aiHref={`/app/sites/${id}?vista=ia`}
        directions={directions}
        applyDirection={applyVisualDirection.bind(null, site.id)}
        photos={{
          hero: heroPhoto,
          about: aboutPhoto,
          profilePhotoUrl,
          profileHref: "/app/profile",
        }}
        modelSlot={
          neverPublished ? (
        <TemplatePicker
          current={site.template_key}
          action={chooseMyTemplate.bind(null, site.id)}
          options={templateKeys.map((key) => ({
            key,
            name: templateLabel(key),
            description: TEMPLATE_DESCRIPTIONS[key],
            thumb: (
              <SiteThumb
                templateKey={key}
                theme={site.theme as Record<string, unknown>}
                name={site.professional_name}
              />
            ),
          }))}
        />
          ) : null
        }
      />
    </PortalPage>
  );
}
