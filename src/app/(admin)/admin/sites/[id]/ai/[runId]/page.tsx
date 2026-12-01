import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiReviewPanel } from "@/app/(admin)/admin/sites/ai-review-panel";
import {
  PortalPage,
  PortalPageHeader,
} from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { getRun, lastAppliedAt, previewMappedDraft } from "@/lib/ai-content";
import { getSite } from "@/lib/sites/queries";
import { AiRunFailed } from "@/components/site-editor/ai-run-failed";

export const instant = false;


export const metadata: Metadata = {
  title: "Revisar geração · MindCare",
};

type PageProps = {
  params: Promise<{ id: string; runId: string }>;
};

export default async function AdminSiteAiRunPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id, runId } = await params;
  const site = await getSite(id);
  if (!site) {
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
        studioHref={`/admin/sites/${id}?vista=ia`}
      />
    );
  }

  if (run.status === "queued" || run.status === "processing") {
    return (
      <PortalPage>
        <PortalPageHeader
          compact
          backHref={`/admin/sites/${id}?vista=ia`}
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
        backHref={`/admin/sites/${id}?vista=ia`}
        backLabel="IA e documentos"
        title="Revisar a proposta da IA"
        lead="Leia cada parte, desmarque o que não quiser usar e aplique. Depois você ajusta tudo no editor, e nada vai ao ar sem a publicação da equipe."
      />
      <AiReviewPanel
        siteId={id}
        portal="admin"
        runId={runId}
        status={run.status}
        missingFields={run.missing_fields}
        mapped={preview.mapped}
        review={preview.review}
        appliedAt={lastAppliedAt(run.field_decisions)}
        editorHref={`/admin/sites/${id}?vista=conteudo`}
        studioHref={`/admin/sites/${id}?vista=ia`}
      />
    </PortalPage>
  );
}
