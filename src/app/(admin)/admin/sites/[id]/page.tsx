import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SitePublishControls } from "@/app/(admin)/admin/sites/site-publish-controls";
import {
  HomeAiView,
  HomeViewSwitch,
  homeViewHref,
  resolveHomeView,
} from "@/app/(admin)/admin/sites/site-home-view";
import { AppliedBanner } from "@/app/(admin)/admin/sites/applied-banner";
import { SiteSectionsEditor } from "@/app/(admin)/admin/sites/site-sections-editor";
import { PortalPage, StatusChip } from "@/components/portal";
import { SiteEditorHeader } from "@/components/site-editor/site-editor-header";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import { publicSiteUrl } from "@/lib/sites/host";
import { sitePublicationChipLabel } from "@/lib/sites/publication-label";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { templateLabel } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    vista?: string | string[];
    secao?: string | string[];
    aplicado?: string | string[];
  }>;
};

export default async function SiteDetailPage({ params, searchParams }: PageProps) {
  const admin = await requireAdminProfile();
  const canPublish = hasMinRole(admin.role, "admin");
  const { id } = await params;
  const { vista, secao, aplicado } = await searchParams;
  const appliedCount = typeof aplicado === "string" ? Number.parseInt(aplicado, 10) : NaN;
  const [site, baseDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || !baseDocument) {
    notFound();
  }

  const sections = site.home_page?.sections ?? [];
  const base = `/admin/sites/${site.id}`;
  const { view, setupPending } = await resolveHomeView(site.id, vista);
  const viewSwitch = (
    <HomeViewSwitch base={base} view={view} setupPending={setupPending} />
  );
  const isLive = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;
  const statusLabel = isLive
    ? hasPendingChanges
      ? `No ar · v${site.published_version ?? "—"} · há mudanças no rascunho`
      : `No ar · v${site.published_version ?? "—"} · ${formatPublishedAt(site.published_at)}`
    : "Rascunho — ainda não está no ar";
  const previewHref = `/preview/${site.id}`;

  const previewLink = (
    <Link
      href={previewHref}
      target="_blank"
      rel="noreferrer"
      className="portal-btn portal-btn-ghost"
    >
      Ver prévia
    </Link>
  );

  const header = (
    <SiteEditorHeader
      title={site.name}
      meta={
        <>
          {templateLabel(site.template_key)}
          {" · "}
          <Link
            href={`/admin/professionals/${site.professional_id}`}
            className="underline-offset-4 hover:underline"
          >
            {site.professional_name}
          </Link>
          {" · "}
          <span className="site-editor-slug">/{site.slug}</span>
        </>
      }
      status={
        <StatusChip
          live={isLive}
          pending={hasPendingChanges}
          label={sitePublicationChipLabel({
            isLive,
            hasPendingChanges,
            publishedVersion: site.published_version,
          })}
        />
      }
      actions={
        canPublish ? (
          <SitePublishControls
            variant="compact"
            siteId={site.id}
            isLive={isLive}
            hasPendingChanges={hasPendingChanges}
            publicUrl={publicSiteUrl(site.slug)}
            statusLabel={statusLabel}
            extraActions={previewLink}
          />
        ) : (
          previewLink
        )
      }
      note={
        canPublish ? null : (
          <>{statusLabel}. Sua conta pode ver, mas não publicar.</>
        )
      }
    />
  );

  if (!site.home_page) {
    return (
      <PortalPage>
        {header}
        <p className="portal-error">Página `/` não encontrada.</p>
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
          portal="admin"
          base={base}
          setupPending={setupPending}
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
            {Number.isFinite(appliedCount) ? <AppliedBanner count={appliedCount} /> : null}
          </>
        }
      />
    </main>
  );
}

function formatPublishedAt(value: string | null): string {
  if (!value) {
    return "sem data";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}
