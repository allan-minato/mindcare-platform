import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AiDocumentsPanel } from "@/app/(admin)/admin/sites/ai-documents-panel";
import { AiImprovePanel } from "@/app/(admin)/admin/sites/ai-improve-panel";
import {
  PortalPage,
  PortalPageHeader,
  PortalSection,
} from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import {
  documentsReadyForGenerate,
  listActiveAiDocuments,
  listRecentRuns,
  missingDocumentLabels,
} from "@/lib/ai-content";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Criar com IA · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AppSiteAiPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const site = await getSite(id);

  if (!site || site.professional_id !== profile.professionalId) {
    notFound();
  }

  const [documents, runs] = await Promise.all([
    listActiveAiDocuments(id),
    listRecentRuns(id, 5),
  ]);
  const ready = documentsReadyForGenerate(documents);
  const missing = missingDocumentLabels(documents);

  return (
    <PortalPage>
      <PortalPageHeader
        backHref={`/app/sites/${id}`}
        backLabel="Voltar ao editor"
        kicker="Inteligência artificial"
        title="Criar com IA"
        lead="Envie os três documentos estratégicos. A IA gera sugestões; você revisa e edita antes de qualquer publicação."
      />

      <PortalSection
        title="Documentos"
        description="PDF com texto selecionável. Você também pode preencher o site manualmente a qualquer momento."
      >
        <AiDocumentsPanel
          siteId={id}
          portal="app"
          documents={documents}
          readyToGenerate={ready}
          missingLabels={missing}
        />
      </PortalSection>

      <PortalSection
        title="Melhorar módulo"
        description="Refine um conteúdo existente com ou sem os documentos estratégicos."
      >
        <AiImprovePanel siteId={id} portal="app" />
      </PortalSection>

      {runs.length > 0 ? (
        <PortalSection title="Gerações recentes">
          <ul className="flex flex-col gap-2">
            {runs.map((run) => (
              <li key={run.id}>
                <Link
                  href={`/app/sites/${id}/ai/${run.id}`}
                  className="portal-card portal-card-quiet flex items-center justify-between gap-3 text-sm"
                >
                  <span>
                    {run.action} · {run.status}
                  </span>
                  <span className="text-[var(--portal-muted)]">
                    {new Date(run.created_at).toLocaleString("pt-BR")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </PortalSection>
      ) : null}
    </PortalPage>
  );
}
