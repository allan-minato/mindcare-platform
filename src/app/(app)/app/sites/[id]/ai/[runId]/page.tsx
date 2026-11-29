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
      <PortalPage>
        <PortalPageHeader
          backHref={`/app/sites/${id}/ai`}
          backLabel="Voltar"
          kicker="Inteligência artificial"
          title="Geração falhou"
          lead={run.error?.message ?? "Não foi possível gerar os conteúdos."}
        />
      </PortalPage>
    );
  }

  if (run.status === "queued" || run.status === "processing") {
    return (
      <PortalPage>
        <PortalPageHeader
          backHref={`/app/sites/${id}/ai`}
          backLabel="Voltar"
          kicker="Inteligência artificial"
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
    <PortalPage>
      <PortalPageHeader
        backHref={`/app/sites/${id}/ai`}
        backLabel="Documentos"
        kicker="Inteligência artificial"
        title="Revisar sugestões"
        lead="Escolha o que aplicar ao rascunho e refine no editor depois."
      />
      <PortalSection title="Sugestões">
        <AiReviewPanel
          siteId={id}
          portal="app"
          runId={runId}
          status={run.status}
          missingFields={run.missing_fields}
          mapped={preview.mapped}
          editorHref={`/app/sites/${id}`}
        />
      </PortalSection>
    </PortalPage>
  );
}
