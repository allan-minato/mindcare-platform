import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SeoStudio } from "@/app/(admin)/admin/sites/seo-studio";
import { PortalPage, PortalPageHeader, StatusChip } from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Aparecer no Google · Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSiteSeoPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const [site, baseDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || !baseDocument) {
    notFound();
  }

  const isLive = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;

  return (
    <PortalPage wide className="seo-page">
      <PortalPageHeader
        compact
        title="Aparecer no Google"
        lead={`${site.name} · busca, compartilhamento e sinais locais. Mudanças vão ao ar na próxima publicação.`}
        meta={
          <StatusChip
            live={isLive}
            pending={hasPendingChanges}
            label={
              hasPendingChanges
                ? `No ar · v${site.published_version ?? "—"} · republicar`
                : isLive
                  ? `No ar · v${site.published_version ?? "—"} · atualizado`
                  : "Rascunho"
            }
          />
        }
        actions={
          <>
            {hasPendingChanges ? (
              <Link href={`/admin/sites/${id}`} className="portal-btn portal-btn-attention">
                Republicar
              </Link>
            ) : null}
            <Link
              href={`/preview/${id}`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-ghost"
            >
              Ver prévia
            </Link>
          </>
        }
      />

      <SeoStudio
        site={site}
        baseDocument={baseDocument}
        portal="admin"
        resolve={{
          editor: `/admin/sites/${id}`,
          blog: `/admin/sites/${id}/blog`,
          domains: `/admin/sites/${id}/domains`,
          professional: `/admin/professionals/${site.professional_id}`,
        }}
      />
    </PortalPage>
  );
}
