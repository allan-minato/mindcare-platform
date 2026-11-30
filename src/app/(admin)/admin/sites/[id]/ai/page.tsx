import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AiDocumentsPanel } from "@/app/(admin)/admin/sites/ai-documents-panel";
import { AiImprovePanel } from "@/app/(admin)/admin/sites/ai-improve-panel";
import {
  PortalPage,
  PortalPageHeader,
  PortalSection,
  StatusChip,
} from "@/components/portal";
import { IconArrowRight, IconClock } from "@/components/portal/icons";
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

function actionLabel(action: string) {
  if (action === "generate") return "Geração completa do site";
  if (action === "improve") return "Refinamento de módulo";
  return action;
}

function runStatus(status: string) {
  switch (status) {
    case "applied":
      return { label: "Aplicada", live: true, pending: false };
    case "completed":
      return { label: "Aguardando revisão", live: false, pending: true };
    case "failed":
      return { label: "Falhou", live: false, pending: false };
    default:
      return { label: "Processando", live: false, pending: true };
  }
}

export default async function AdminSiteAiPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const site = await getSite(id);
  if (!site) {
    notFound();
  }

  const [documents, runs] = await Promise.all([
    listActiveAiDocuments(id),
    listRecentRuns(id, 8),
  ]);
  const ready = documentsReadyForGenerate(documents);
  const missing = missingDocumentLabels(documents);

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        backHref={`/admin/sites/${id}`}
        backLabel="Voltar ao editor"
        kicker="Assistente editorial · IA"
        title="Estúdio de conteúdo com IA"
        lead={`${site.name} · Envie os 3 PDFs estratégicos ou refine um módulo específico. Você sempre revisa antes de aplicar ao rascunho.`}
      />

      <PortalSection
        title="1. Documentos estratégicos (3 PDFs)"
        description="Envie PDFs com texto selecionável. A edição manual no editor continua sempre disponível."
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
        title="2. Refinar módulo existente"
        description="Ajuste o tom, clareza ou destaque de uma seção específica sem regenerar o site inteiro."
      >
        <AiImprovePanel siteId={id} portal="admin" />
      </PortalSection>

      {runs.length > 0 ? (
        <PortalSection
          title="Histórico de sugestões"
          description="Clique em qualquer execução para revisar ou reaplicar módulos ao rascunho."
        >
          <div className="portal-list">
            {runs.map((run) => {
              const st = runStatus(run.status);
              return (
                <div key={run.id} className="portal-list-item">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-[var(--portal-ink)]">
                      {actionLabel(run.action)}
                    </span>
                    <StatusChip
                      live={st.live}
                      pending={st.pending}
                      label={st.label}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--portal-muted)]">
                      <IconClock size={13} />
                      <span>
                        {new Date(run.created_at).toLocaleString("pt-BR", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </span>
                    <Link
                      href={`/admin/sites/${id}/ai/${run.id}`}
                      className="portal-btn portal-btn-ghost portal-btn-sm"
                    >
                      <span>Revisar</span>
                      <IconArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </PortalSection>
      ) : null}
    </PortalPage>
  );
}
