import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  HomeAiView,
  HomeViewSwitch,
  siteHasDraftText,
  resolveHomeView,
} from "@/app/(admin)/admin/sites/site-home-view";
import { AppliedBanner } from "@/app/(admin)/admin/sites/applied-banner";
import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { saveMyTemplate } from "@/app/(app)/app/sites/[id]/modelo/actions";
import { listRecentRuns } from "@/lib/ai-content";
import { recommendTemplate } from "@/lib/templates/recommend";
import { parseSiteTheme } from "@/lib/sites/theme";
import { templateKeys } from "@/lib/templates/registry";
import { PortalPage, StatusChip } from "@/components/portal";
import { SiteEditorHeader } from "@/components/site-editor/site-editor-header";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  getLatestPublicationRequest,
  isOpenRequest,
} from "@/lib/sites/publication-request";
import { getSite } from "@/lib/sites/queries";
import { getTextOverlap } from "@/lib/sites/variety";
import { templateLabel } from "@/lib/templates/registry";

export const instant = false;

const TEMPLATE_DESCRIPTIONS: Record<(typeof templateKeys)[number], string> = {
  acolhedor: "Tons quentes e tipografia editorial.",
  minimalista: "Limpo, direto e moderno.",
  premium: "Fundo escuro e composição sofisticada.",
  assinatura: "Logo em destaque e cores da sua marca.",
  revista: "Editorial, com foto em destaque e seus artigos.",
};

export const metadata: Metadata = {
  title: "Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    vista?: string | string[];
    aplicado?: string | string[];
    abrir?: string | string[];
    campo?: string | string[];
  }>;
};

export default async function PortalSitePage({ params, searchParams }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const { vista, aplicado, abrir, campo } = await searchParams;
  const appliedCount = typeof aplicado === "string" ? Number.parseInt(aplicado, 10) : NaN;
  const [site, baseDocument, latestRequest] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    getLatestPublicationRequest(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const sections = site.home_page?.sections ?? [];
  const base = `/app/sites/${site.id}`;
  const resolved = await resolveHomeView(site.id, vista);
  const { setupPending } = resolved;
  // Site já enviado para a equipe (pedido aberto): nada de "começar" de novo.
  const withTeam = isOpenRequest(latestRequest);
  // Primeira vez: o site começa obrigatoriamente pelos PDFs. Sem alternar
  // para o editor até existir texto (proposta aplicada ou escrito antes) ou
  // até o site ter sido enviado para publicação.
  const firstTime = setupPending && !siteHasDraftText(site) && !latestRequest;
  // Enviado sem a IA: abre nos textos, não na tela de documentos.
  const view = firstTime
    ? "ia"
    : latestRequest && setupPending && vista === undefined
      ? "conteudo"
      : resolved.view;
  const viewSwitch = firstTime ? null : (
    <HomeViewSwitch base={base} view={view} setupPending={setupPending && !latestRequest} />
  );
  const previewHref = `/preview/${site.id}`;
  const live = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;

  const header = (
    <SiteEditorHeader
      // Primeira vez: sem nome técnico, modelo ou endereço provisório.
      title={firstTime ? "Vamos criar o seu site" : site.name}
      meta={
        firstTime ? undefined : (
          <>
            <span className="site-editor-slug">/{site.slug}</span>
          </>
        )
      }
      note={
        firstTime
          ? "Se precisar de ajuda, a equipe MindCare pode enviar os documentos por você."
          : withTeam
            ? "Seu site está com a equipe MindCare para publicação. Se mudar algum texto agora, a equipe vê a versão atualizada."
            : "Edite os textos com as suas palavras e acompanhe na prévia ao vivo. Quando terminar, é só “Enviar para publicação”."
      }
      status={
        <StatusChip
          live={live}
          pending={hasPendingChanges}
          label={
            hasPendingChanges
              ? `No ar · v${site.published_version ?? "—"} · aguardando publicação`
              : live
                ? `No ar · v${site.published_version ?? "—"} · atualizado`
                : withTeam
                  ? "Com a equipe"
                  : "Rascunho"
          }
        />
      }
      actions={
        // Antes da 1ª proposta aplicada, a prévia mostra um site quase vazio.
        firstTime ? undefined : (
          <Link
            href={previewHref}
            target="_blank"
            rel="noreferrer"
            className="portal-btn portal-btn-ghost"
          >
            Ver prévia
          </Link>
        )
      }
    />
  );

  if (!site.home_page) {
    return (
      <PortalPage>
        {header}
        <p className="portal-hint">Nenhuma seção para editar.</p>
      </PortalPage>
    );
  }

  if (view === "ia") {
    return (
      <PortalPage wide>
        {header}
        {viewSwitch}
        <HomeAiView
          site={site}
          portal="app"
          base={base}
          // No portal, a explicação já está no topo e não há atalho para pular os PDFs.
          setupPending={false}
          withTeam={withTeam}
        />
      </PortalPage>
    );
  }

  // Troca de modelo no editor: livre até a primeira publicação.
  const runs = await listRecentRuns(site.id, 10);
  const latestPackage =
    runs.find((run) => run.action === "generate" && run.canonical_package)?.canonical_package ??
    null;
  const recommendation = recommendTemplate(latestPackage, {
    hasLogo: Boolean(parseSiteTheme(site.theme).logo_url),
  });
  const theme = (site.theme ?? {}) as Record<string, unknown>;
  const templateSwitcher = {
    current: site.template_key,
    recommended: recommendation?.key,
    reason: recommendation?.reason,
    options: templateKeys.map((key) => ({
      key,
      name: templateLabel(key),
      description: TEMPLATE_DESCRIPTIONS[key],
    })),
    locked: live || site.published_version != null,
    hasCustomTheme: Boolean(theme.palette || theme.font_pair || theme.accent),
    save: saveMyTemplate.bind(null, site.id),
  };

  // Trechos parecidos com os de outros sites (só o aviso, nunca o texto alheio).
  const textOverlap = await getTextOverlap(site.id);

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col">
      <SiteSectionsEditor
        siteId={site.id}
        sections={sections}
        baseDocument={baseDocument}
        fullPreviewHref={previewHref}
        templateSwitcher={templateSwitcher}
        textOverlap={textOverlap}
        openSectionKey={typeof abrir === "string" ? abrir : undefined}
        openFieldPath={typeof campo === "string" ? campo : undefined}
        header={
          <>
            {header}
            {viewSwitch}
            {Number.isFinite(appliedCount) ? <AppliedBanner count={appliedCount} /> : null}
          </>
        }
      />
    </main>
  );
}
