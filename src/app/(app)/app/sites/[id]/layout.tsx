import type { ReactNode } from "react";

import { SiteWorkspaceNav } from "@/components/portal";
import { RegisterSiteNav } from "@/components/portal/site-nav-context";
import { sitePreviewWorthShowing } from "@/app/(admin)/admin/sites/site-home-view";
import { PublishStatusBar } from "@/app/(app)/app/sites/[id]/publish-status-bar";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  buildPublishChecklist,
  buildPublishSummary,
  getLatestPublicationRequest,
} from "@/lib/sites/publication-request";
import { getSite, getSiteSummary } from "@/lib/sites/queries";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

export default async function AppSiteWorkspaceLayout({
  children,
  params,
}: LayoutProps) {
  const { id } = await params;
  const site = await getSiteSummary(id);
  const [showPreview, detail, document, latest] = site
    ? await Promise.all([
        sitePreviewWorthShowing(site.id, site.isLive),
        getSite(site.id),
        getPreviewDocument(site.id),
        getLatestPublicationRequest(site.id),
      ])
    : [false, null, null, null];

  // Publicação: o mesmo resumo alimenta o card do menu e a faixa do topo.
  // Os itens essenciais não dependem da comparação de textos entre sites.
  const publish =
    site && document
      ? buildPublishSummary({
          siteId: site.id,
          checklist: buildPublishChecklist(document, { siteId: site.id, overlapSections: 0 }),
          latest,
          isLive: site.isLive,
          hasPendingChanges: Boolean(detail?.has_pending_changes),
        })
      : undefined;

  return (
    <div className="portal-site-workspace">
      {site ? (
        <RegisterSiteNav
          site={{
            id: site.id,
            name: site.name,
            isLive: site.isLive,
            basePath: "/app",
            backHref: "/app",
            backLabel: "Voltar ao início",
            showDomains: false,
            showPreview,
            publish,
          }}
        />
      ) : null}
      {/* Só em telas menores: no desktop as áreas ficam no menu lateral. */}
      <div className="portal-workspace-bar">
        <SiteWorkspaceNav siteId={id} basePath="/app" />
      </div>
      {publish ? <PublishStatusBar summary={publish} isLive={Boolean(site?.isLive)} /> : null}
      {children}
    </div>
  );
}
