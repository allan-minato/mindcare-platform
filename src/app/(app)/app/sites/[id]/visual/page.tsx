import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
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
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";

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
  const [site, baseDocument, aiDocuments] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    listActiveAiDocuments(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const live = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;
  const saveTheme = updateSiteTheme.bind(null, site.id, "app");
  const suggestTheme = hasThemeSourceDocuments(aiDocuments)
    ? suggestSiteTheme.bind(null, site.id)
    : undefined;

  return (
    <PortalPage wide className="theme-page">
      <PortalPageHeader
        compact
        title="Cores, fontes e logo"
        lead="Escolha e veja o site mudar ao lado. Salvar guarda no rascunho; o site no ar muda quando a equipe MindCare publicar."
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
        action={saveTheme}
        initial={parseSiteTheme(site.theme)}
        templateKey={site.template_key}
        baseDocument={baseDocument}
        siteId={site.id}
        previewHref={`/preview/${id}`}
        suggestAction={suggestTheme}
        aiHref={`/app/sites/${id}/ai`}
      />
    </PortalPage>
  );
}
