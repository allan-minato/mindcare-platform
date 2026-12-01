import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  HomeAiView,
  HomeViewSwitch,
  homeViewHref,
  siteHasDraftText,
  resolveHomeView,
} from "@/app/(admin)/admin/sites/site-home-view";
import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { PortalPage, StatusChip } from "@/components/portal";
import { SiteEditorHeader } from "@/components/site-editor/site-editor-header";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { templateLabel } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ vista?: string | string[]; secao?: string | string[] }>;
};

export default async function PortalSitePage({ params, searchParams }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const { vista, secao } = await searchParams;
  const [site, baseDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const sections = site.home_page?.sections ?? [];
  const base = `/app/sites/${site.id}`;
  const resolved = await resolveHomeView(site.id, vista);
  const { setupPending } = resolved;
  // Primeira vez: o site começa obrigatoriamente pelos PDFs. Sem alternar
  // para o editor até existir texto (proposta aplicada ou escrito antes).
  const firstTime = setupPending && !siteHasDraftText(site);
  const view = firstTime ? "ia" : resolved.view;
  const viewSwitch = firstTime ? null : (
    <HomeViewSwitch base={base} view={view} setupPending={setupPending} />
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
            {templateLabel(site.template_key)}
            {" · "}
            <span className="site-editor-slug">/{site.slug}</span>
          </>
        )
      }
      note={
        firstTime
          ? "Se precisar de ajuda, a equipe MindCare pode enviar os documentos por você."
          : "Edite os textos com prévia ao vivo ou use a IA para refinar. Para colocar no ar, a equipe MindCare publica o site."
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
          initialModule={typeof secao === "string" ? secao : undefined}
        />
      </PortalPage>
    );
  }

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col">
      <SiteSectionsEditor
        siteId={site.id}
        sections={sections}
        baseDocument={baseDocument}
        fullPreviewHref={previewHref}
        aiHref={homeViewHref(base, "ia")}
        header={
          <>
            {header}
            {viewSwitch}
          </>
        }
      />
    </main>
  );
}
