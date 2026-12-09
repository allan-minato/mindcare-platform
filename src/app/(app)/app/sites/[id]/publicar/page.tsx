import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  approveMyPublicationRequest,
  cancelMyPublicationRequest,
  sendPublicationRequest,
  updateMyPublicationRequest,
} from "@/app/(app)/app/sites/[id]/publicar/actions";
import {
  PublishChecklistView,
  PublishRequestActions,
  PublishRequestEditor,
  PublishRequestForm,
} from "@/app/(app)/app/sites/[id]/publicar/publish-request-form";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  PUBLICATION_MODE_LABEL,
  PUBLICATION_STATUS_META,
  PUBLISH_SLA_LABEL,
  buildPublishChecklist,
  getLatestPublicationRequest,
  isOpenRequest,
} from "@/lib/sites/publication-request";
import { getSite } from "@/lib/sites/queries";
import { getTextOverlap } from "@/lib/sites/variety";

export const instant = false;

export const metadata: Metadata = {
  title: "Enviar para publicação · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ enviado?: string }>;
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export default async function PublishRequestPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const [site, document, overlap, latest] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
    getTextOverlap(id),
    getLatestPublicationRequest(id),
  ]);
  if (!site || site.professional_id !== profile.professionalId || !document) notFound();

  const open = isOpenRequest(latest) ? latest : null;
  const checklist = buildPublishChecklist(document, {
    siteId: id,
    overlapSections: Object.keys(overlap).length,
      overlapKey: Object.keys(overlap)[0],
  });
  const isLive = Boolean(site.live_publication_id);
  const nothingNew = isLive && !site.has_pending_changes && !open;

  return (
    <PortalPage className="publish-page">
      <PortalPageHeader
        compact
        backHref={`/app/sites/${id}`}
        backLabel="Voltar ao site"
        title={open ? "Seu pedido de publicação" : "Enviar para publicação"}
        lead={
          open
            ? "Acompanhe aqui o andamento. Você recebe o site no ar sem precisar fazer mais nada, a não ser aprovar ajustes da equipe."
            : `Confira o que já está pronto, escolha como prefere e envie. A equipe MindCare coloca o site no ar em ${PUBLISH_SLA_LABEL}.`
        }
      />

      {open ? (
        <section className="publish-status-card" data-status={open.status}>
          <p className="publish-status-eyebrow">{PUBLICATION_MODE_LABEL[open.mode]}</p>
          <h2 className="publish-status-title">{PUBLICATION_STATUS_META[open.status].professional}</h2>
          <ol className="publish-timeline" aria-label="Andamento">
            {(open.mode === "team_finish"
              ? (["pending", "in_progress", "awaiting_approval", "approved"] as const)
              : (["pending", "approved"] as const)
            ).map((step) => {
              const order = ["pending", "in_progress", "awaiting_approval", "approved"];
              const reached = order.indexOf(open.status) >= order.indexOf(step);
              return (
                <li key={step} data-reached={reached ? "true" : undefined}>
                  {step === "approved" && open.mode === "as_is" ? "No ar em breve" : PUBLICATION_STATUS_META[step].label}
                </li>
              );
            })}
          </ol>
          <p className="publish-status-meta">Enviado em {dateFormat.format(new Date(open.createdAt))}.</p>
          {open.status === "awaiting_approval" && open.teamNote ? (
            <div className="publish-team-note">
              <p className="publish-team-note-title">O que a equipe ajustou</p>
              <p>{open.teamNote}</p>
              <Link href={`/preview/${id}`} target="_blank" className="publish-item-link">
                Ver o site com os ajustes
              </Link>
            </div>
          ) : null}
          {open.note ? (
            <p className="publish-status-meta">
              Seu recado: <em>{open.note}</em>
            </p>
          ) : null}
          {open.status === "pending" ? (
            <PublishRequestEditor
              initialMode={open.mode}
              initialNote={open.note}
              checklist={checklist}
              action={updateMyPublicationRequest.bind(null, id, open.id)}
            />
          ) : null}
          <PublishRequestActions
            canApprove={open.status === "awaiting_approval"}
            canCancel={open.status === "pending" || open.status === "awaiting_approval"}
            approve={approveMyPublicationRequest.bind(null, id, open.id)}
            cancel={cancelMyPublicationRequest.bind(null, id, open.id)}
          />
          {open.status === "pending" ? (
            <p className="portal-hint">
              Pode continuar ajustando o site: a equipe publica a versão mais recente do rascunho.
              Dá para mudar o modo e o recado até a equipe começar.
            </p>
          ) : null}
        </section>
      ) : nothingNew ? (
        <section className="publish-status-card" data-status="published">
          <h2 className="publish-status-title">Seu site está no ar e atualizado</h2>
          <p className="publish-status-meta">
            Quando mudar algo no site, volte aqui para enviar a nova versão.
          </p>
        </section>
      ) : (
        <div className="publish-layout">
          <PublishChecklistView checklist={checklist} />
          <PublishRequestForm checklist={checklist} action={sendPublicationRequest.bind(null, id)} />
        </div>
      )}
    </PortalPage>
  );
}
