import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiStudio } from "@/app/(admin)/admin/sites/ai-studio";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Criar com IA · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ secao?: string | string[] }>;
};

export default async function AppSiteAiPage({ params, searchParams }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const { secao } = await searchParams;
  const site = await getSite(id);

  if (!site || site.professional_id !== profile.professionalId) {
    notFound();
  }

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        title="Criar com IA"
        lead="Transforme os documentos da sua mentoria nos textos do seu site. Você revisa tudo antes de aplicar."
      />
      <AiStudio
        siteId={id}
        portal="app"
        publishedUpToDate={Boolean(site.live_publication_id) && !site.has_pending_changes}
        sections={site.home_page?.sections ?? []}
        initialModule={typeof secao === "string" ? secao : undefined}
      />
    </PortalPage>
  );
}
