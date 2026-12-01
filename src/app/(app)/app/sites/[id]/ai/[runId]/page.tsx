import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiReviewPanel } from "@/app/(admin)/admin/sites/ai-review-panel";
import {
  PortalPage,
  PortalPageHeader,
} from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import {
  getRun,
  hasAppliedGeneration,
  lastAppliedAt,
  previewMappedDraft,
} from "@/lib/ai-content";
import { getSite } from "@/lib/sites/queries";
import { AiRunFailed } from "@/components/site-editor/ai-run-failed";

export const instant = false;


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
        studioHref={`/app/sites/${id}?vista=ia`}
      />
    );
  }

  if (run.status === "queued" || run.status === "processing") {
    return (
      <PortalPage>
        <PortalPageHeader
          compact
          backHref={`/app/sites/${id}?vista=ia`}
          backLabel="Voltar"
          title="Gerando…"
          lead="Aguarde a conclusão desta execução e atualize a página."
        />
      </PortalPage>
    );
  }

  const [preview, appliedBefore] = await Promise.all([
    previewMappedDraft(id, runId),
    hasAppliedGeneration(id),
  ]);
  // Primeira proposta (nada aplicado ainda, ou é esta mesma) ganha o título de boas-vindas.
  const firstVersion = !appliedBefore || Boolean(lastAppliedAt(run.field_decisions));
  if (!preview.ok) {
    notFound();
  }

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        backHref={`/app/sites/${id}?vista=ia`}
        backLabel="IA e documentos"
        title={firstVersion ? "Sua primeira versão está pronta" : "Revisar a nova proposta"}
        lead="Leia cada parte, desmarque o que não quiser usar e aplique. Depois você ajusta tudo no editor, e nada vai ao ar sem a publicação da equipe."
      />
      <AiReviewPanel
        siteId={id}
        portal="app"
        runId={runId}
        status={run.status}
        missingFields={run.missing_fields}
        mapped={preview.mapped}
        review={preview.review}
        appliedAt={lastAppliedAt(run.field_decisions)}
        editorHref={`/app/sites/${id}?vista=conteudo`}
        studioHref={`/app/sites/${id}?vista=ia`}
      />
    </PortalPage>
  );
}
