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
import { requireAdminProfile } from "@/lib/auth/admin";
import {
  documentsReadyForGenerate,
  listActiveAiDocuments,
  listRecentRuns,
  missingDocumentLabels,
} from "@/lib/ai-content";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Criar com IA · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSiteAiPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const site = await getSite(id);
  if (!site) {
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
        backHref={`/admin/sites/${id}`}
        backLabel="Voltar ao editor"
        kicker="Inteligência artificial"
        title="Criar com IA"
        lead="Envie os três documentos estratégicos. A IA gera sugestões; o editor continua sendo a fonte oficial do conteúdo."
      />

      <PortalSection
        title="Documentos"
        description="PDF com texto selecionável. Você pode editar o site manualmente a qualquer momento, com ou sem estes arquivos."
      >
        <AiDocumentsPanel
          siteId={id}
          portal="admin"
          documents={documents}
          readyToGenerate={ready}
          missingLabels={missing}
        />
      </PortalSection>

      <PortalSection
        title="Melhorar módulo"
        description="Ferramenta permanente: refine um conteúdo existente sem precisar regenerar o site inteiro."
      >
        <AiImprovePanel siteId={id} portal="admin" />
      </PortalSection>

      {runs.length > 0 ? (
        <PortalSection
          title="Gerações recentes"
          description="Histórico de sugestões. Aplicar nunca publica o site automaticamente."
        >
          <ul className="flex flex-col gap-2">
            {runs.map((run) => (
              <li key={run.id}>
                <Link
                  href={`/admin/sites/${id}/ai/${run.id}`}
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
