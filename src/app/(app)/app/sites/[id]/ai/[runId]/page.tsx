import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiReviewPanel } from "@/app/(admin)/admin/sites/ai-review-panel";
import {
  PortalPage,
  PortalPageHeader,
  PortalSection,
} from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getRun, previewMappedDraft } from "@/lib/ai-content";
import { getSite } from "@/lib/sites/queries";
import { AiRunFailed } from "@/components/site-editor/ai-run-failed";

export const instant = false;

/** Não há status "aplicada" no banco: a data vem das decisões gravadas. */
function lastAppliedAt(
  decisions: Record<string, { status: string; decided_at?: string }>,
): string | null {
  const dates = Object.values(decisions)
    .filter((decision) => decision.status === "applied" && decision.decided_at)
    .map((decision) => decision.decided_at as string)
    .sort();
  return dates.at(-1) ?? null;
}

export const metadata: Metadata = {
  title: "Revisar geração · Meu site",
};

type PageProps = {
  params: Promise<{ id: string; runId: string }>;
};

export default async function AppSiteAiRunPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id, runId } = await params;
  const site = await getSite(id);

  if (!site || site.professional_id !== profile.professionalId) {
    notFound();
  }

  const run = await getRun(id, runId);
  if (!run) {
    notFound();
  }

  if (run.status === "failed") {
    return (
      <AiRunFailed
        errorMessage={run.error?.message}
        studioHref={`/app/sites/${id}/ai`}
      />
    );
  }

  if (run.status === "queued" || run.status === "processing") {
    return (
      <PortalPage>
        <PortalPageHeader
          compact
          backHref={`/app/sites/${id}/ai`}
          backLabel="Voltar"
          title="Gerando…"
          lead="Aguarde a conclusão desta execução e atualize a página."
        />
      </PortalPage>
    );
  }

  const preview = await previewMappedDraft(id, runId);
  if (!preview.ok) {
    notFound();
  }

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        backHref={`/app/sites/${id}/ai`}
        backLabel="Estúdio de IA"
        title="Revisar sugestões geradas"
        lead="Compare cada módulo sugerido pela IA e escolha exatamente o que deseja aplicar ao rascunho. Nada é publicado automaticamente."
      />
      <PortalSection
        title="Conteúdo sugerido"
        description="Apenas os itens marcados serão copiados para o rascunho do site."
      >
        <AiReviewPanel
          siteId={id}
          portal="app"
          runId={runId}
          status={run.status}
          missingFields={run.missing_fields}
          mapped={preview.mapped}
          review={preview.review}
          appliedAt={lastAppliedAt(run.field_decisions)}
          editorHref={`/app/sites/${id}`}
        />
      </PortalSection>
    </PortalPage>
  );
}
