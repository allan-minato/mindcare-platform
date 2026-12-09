import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { sendPublicationRequestOnboarding } from "@/app/(app)/app/onboarding/publicar/actions";
import {
  PublishChecklistView,
  PublishRequestForm,
} from "@/app/(app)/app/sites/[id]/publicar/publish-request-form";
import { withOnboardingLinks } from "@/lib/onboarding/links";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  PUBLISH_SLA_LABEL,
  buildPublishChecklist,
  getLatestPublicationRequest,
  isOpenRequest,
} from "@/lib/sites/publication-request";
import { getTextOverlap } from "@/lib/sites/variety";
import { completeOnboardingAndGoHome } from "@/lib/onboarding/actions";
import { OnboardingRequestSent } from "@/app/(app)/app/onboarding/publicar/request-sent";

export const instant = false;

export const metadata: Metadata = {
  title: "Publicar · Onboarding · MindCare",
};

export default async function OnboardingPublicarPage() {
  const { site } = await loadOnboardingSite("publicar");
  const [document, overlap, latest] = await Promise.all([
    getPreviewDocument(site.id),
    getTextOverlap(site.id),
    getLatestPublicationRequest(site.id),
  ]);
  if (!document) notFound();

  const open = isOpenRequest(latest) ? latest : null;
  // Links do checklist levam aos passos do onboarding (o portal ainda está fechado).
  const checklist = withOnboardingLinks(
    buildPublishChecklist(document, {
      siteId: site.id,
      overlapSections: Object.keys(overlap).length,
      overlapKey: Object.keys(overlap)[0],
    }),
  );

  // Pedido em andamento (ex.: refresh após sucesso parcial): confirma o envio,
  // o prazo e o que vem depois, e libera o portal.
  if (open) return <OnboardingRequestSent request={open} />;

  // Pedido antigo (publicado ou cancelado): só libera o portal.
  if (latest) {
    return (
      <>
        <header className="mc-onboarding-hero">
          <h1>Tudo pronto</h1>
          <p>
            Sua configuração está concluída e o portal está liberado. Lá no
            início você vê como está o seu site.
          </p>
        </header>
        <div className="mc-onboarding-actions">
          <form action={completeOnboardingAndGoHome}>
            <button type="submit" className="portal-btn portal-btn-primary">
              Ir para o portal
            </button>
          </form>
        </div>
      </>
    );
  }

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Enviar para publicação</h1>
        <p>
          Confira o que já está pronto e envie o pedido. A equipe coloca o site
          no ar em {PUBLISH_SLA_LABEL}.
        </p>
      </header>
      <div className="publish-layout">
        <PublishChecklistView checklist={checklist} />
        <PublishRequestForm
          checklist={checklist}
          action={sendPublicationRequestOnboarding.bind(null, site.id)}
        />
      </div>
    </>
  );
}
