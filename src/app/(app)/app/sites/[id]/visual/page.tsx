import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
import { updateSiteTheme } from "@/app/(admin)/admin/sites/theme-actions";
import {
  PortalPage,
  PortalPageHeader,
  PortalSection,
  StatusChip,
} from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";
import { parseSiteTheme } from "@/lib/sites/theme";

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
  const [site, baseDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId || !baseDocument) {
    notFound();
  }

  const live = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;
  const saveTheme = updateSiteTheme.bind(null, site.id, "app");

  return (
    <PortalPage wide className="theme-page">
      <PortalPageHeader
        compact
        backHref={`/app/sites/${id}`}
        backLabel="Voltar ao editor"
        kicker="Identidade visual"
        title="Cores, fontes e logo"
        lead={`${site.name} · deixe o site com a sua cara`}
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

      {hasPendingChanges ? (
        <div className="publish-pending-banner" role="status">
          <strong>Há mudanças ainda não publicadas.</strong>
          <span>
            {" "}
            A equipe MindCare precisa republicar o site para a identidade
            visual nova ir ao ar.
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
        />
      </PortalSection>
    </PortalPage>
  );
}
