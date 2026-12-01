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
  PortalSection,
  StatusChip,
} from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";

export const instant = false;

export const metadata: Metadata = {
  title: "Identidade visual · Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSiteVisualPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const [site, baseDocument, aiDocuments] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    listActiveAiDocuments(id),
  ]);

  if (!site || !baseDocument) {
    notFound();
  }

  const isLive = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;
  const saveTheme = updateSiteTheme.bind(null, site.id, "admin");
  const suggestTheme = hasThemeSourceDocuments(aiDocuments)
    ? suggestSiteTheme.bind(null, site.id)
    : undefined;

  return (
    <PortalPage wide className="theme-page">
      <PortalPageHeader
        compact
        title="Cores, fontes e logo"
        lead={`${site.name} · deixe o site com a cara do profissional`}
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
              <Link
                href={`/admin/sites/${id}`}
                className="portal-btn portal-btn-attention"
              >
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

      {hasPendingChanges ? (
        <div className="publish-pending-banner" role="status">
          <strong>Há mudanças ainda não publicadas.</strong>
          <span>
            {" "}
            Clique em{" "}
            <Link
              href={`/admin/sites/${id}`}
              className="underline-offset-4 hover:underline"
            >
              Republicar
            </Link>{" "}
            para a identidade visual ir ao ar.
          </span>
        </div>
      ) : null}

      <PortalSection
        title="Personalização"
        description="Escolha à esquerda e veja o site mudar na prévia. Salvar atualiza o rascunho; o site no ar muda na próxima publicação."
      >
        <SiteThemeForm
          action={saveTheme}
          initial={parseSiteTheme(site.theme)}
          templateKey={site.template_key}
          baseDocument={baseDocument}
          siteId={site.id}
          previewHref={`/preview/${id}`}
          suggestAction={suggestTheme}
          aiHref={`/admin/sites/${id}?vista=ia`}
        />
      </PortalSection>
    </PortalPage>
  );
}
