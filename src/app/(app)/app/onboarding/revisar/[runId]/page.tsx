import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { AiReviewPanel } from "@/app/(admin)/admin/sites/ai-review-panel";
import { AutoRefresh } from "@/components/portal/auto-refresh";
import { AiRunFailed } from "@/components/site-editor/ai-run-failed";
import {
  getRun,
  hasAppliedGeneration,
  lastAppliedAt,
  previewMappedDraft,
} from "@/lib/ai-content";
import { loadOnboardingSite } from "@/lib/onboarding/load";

export const instant = false;

export const metadata: Metadata = {
  title: "Revisar proposta · Onboarding · MindCare",
};

type PageProps = {
  params: Promise<{ runId: string }>;
};

export default async function OnboardingRevisarPage({ params }: PageProps) {
  const { runId } = await params;
  const { site } = await loadOnboardingSite(["revisar", "ia"]);
  const run = await getRun(site.id, runId);
  if (!run) notFound();

  if (run.status === "failed") {
    return (
      <AiRunFailed
        errorMessage={run.error?.message}
        studioHref="/app/onboarding/ia"
      />
    );
  }

  if (run.status === "queued" || run.status === "processing") {
    return (
      <>
        <header className="mc-onboarding-hero">
          <h1>Gerando a proposta…</h1>
          <p>
            A IA está lendo os seus documentos e escrevendo as seções. Costuma levar 1 a 2 minutos; esta página
            atualiza sozinha quando terminar.
          </p>
        </header>
        <div className="mc-onboarding-wait" role="status" aria-live="polite">
          <span className="mc-onboarding-wait-dot" aria-hidden="true" />
          Escrevendo a primeira versão do seu site
        </div>
        <AutoRefresh seconds={4} />
      </>
    );
  }

  const [preview, appliedBefore] = await Promise.all([
    previewMappedDraft(site.id, runId),
    hasAppliedGeneration(site.id),
  ]);
  if (!preview.ok) notFound();

  const firstVersion =
    !appliedBefore || Boolean(lastAppliedAt(run.field_decisions));

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>
          {firstVersion
            ? "Sua primeira versão está pronta"
            : "Revisar a nova proposta"}
        </h1>
        <p>
          Leia cada parte, desmarque o que não quiser e aplique. Aqui você só
          escolhe o que usar: cada texto pode ser reescrito no passo{" "}
          <strong>Seus textos</strong>, com a prévia do site ao lado.
        </p>
      </header>
      <AiReviewPanel
        siteId={site.id}
        portal="onboarding"
        runId={runId}
        status={run.status}
        missingFields={run.missing_fields}
        mapped={preview.mapped}
        review={preview.review}
        appliedAt={lastAppliedAt(run.field_decisions)}
        editorHref="/app/onboarding/textos"
        studioHref="/app/onboarding/ia"
      />
    </>
  );
}
