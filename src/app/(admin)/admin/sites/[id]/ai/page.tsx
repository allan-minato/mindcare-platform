import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiStudio } from "@/app/(admin)/admin/sites/ai-studio";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Criar com IA · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ secao?: string | string[] }>;
};

export default async function AdminSiteAiPage({ params, searchParams }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const { secao } = await searchParams;
  const site = await getSite(id);
  if (!site) {
    notFound();
  }

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        title="Criar com IA"
        lead={`${site.name} · Gere os textos do site a partir dos PDFs da mentoria. Tudo passa por revisão antes de ir ao rascunho.`}
      />
      <AiStudio
        siteId={id}
        portal="admin"
        publishedUpToDate={Boolean(site.live_publication_id) && !site.has_pending_changes}
        sections={site.home_page?.sections ?? []}
        initialModule={typeof secao === "string" ? secao : undefined}
      />
    </PortalPage>
  );
}
