import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SeoStudio } from "@/app/(admin)/admin/sites/seo-studio";
import { PortalPage, PortalPageHeader, StatusChip } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "SEO · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AppSiteSeoPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const [site, baseDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const live = Boolean(site.live_publication_id);

  return (
    <PortalPage wide className="seo-page">
      <PortalPageHeader
        compact
        title="SEO"
        lead="Como o seu site aparece no Google e quando alguém compartilha o link. As mudanças vão ao ar quando a equipe MindCare publicar."
        meta={
          <StatusChip
            live={live}
            pending={site.has_pending_changes}
            label={
              site.has_pending_changes
                ? "Aguardando publicação"
                : live
                  ? "No ar e atualizado"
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

      <SeoStudio
        site={site}
        baseDocument={baseDocument}
        portal="app"
        resolve={{
          editor: `/app/sites/${id}`,
          blog: `/app/sites/${id}/blog`,
          professional: "/app/profile",
        }}
      />
    </PortalPage>
  );
}
