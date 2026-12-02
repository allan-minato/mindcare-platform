import Link from "next/link";

import {
  PUBLISH_SLA_BUSINESS_DAYS,
  type QueuedPublicationRequest,
} from "@/lib/sites/publication-request";

/** Mesmos nomes de etapa que o profissional vê; a ação é o próximo passo da equipe. */
const ROW: Record<string, { stage: string; action: string }> = {
  pending: { stage: "Enviado", action: "Abrir" },
  in_progress: { stage: "Em finalização", action: "Continuar" },
  approved: { stage: "Aprovado", action: "Publicar" },
  awaiting_approval: { stage: "Aguardando aprovação", action: "Ver" },
};

function nextAction(request: QueuedPublicationRequest): string {
  if (request.status === "pending") {
    return request.mode === "as_is" ? "Publicar" : "Finalizar";
  }
  return ROW[request.status]?.action ?? "Abrir";
}

function age(days: number): string {
  return days === 0 ? "hoje" : days === 1 ? "há 1 dia" : `há ${days} dias`;
}

function QueueRow({ request, team }: { request: QueuedPublicationRequest; team: boolean }) {
  const missing = request.checklist?.items.filter((item) => !item.ok && item.level !== "opcional").length ?? 0;
  const late = team && request.businessDays > PUBLISH_SLA_BUSINESS_DAYS;
  return (
    <li>
      <Link href={`/admin/sites/${request.siteId}`} className="publish-queue-row" data-late={late ? "true" : undefined}>
        <span className="publish-queue-main">
          <span className="publish-queue-name">{request.professionalName || request.siteName}</span>
          <span className="publish-queue-sub">
            {ROW[request.status]?.stage ?? request.status}
            {" · "}
            {request.mode === "team_finish" ? "a equipe finaliza" : "publicar como está"}
            {missing > 0 ? ` · ${missing} ${missing === 1 ? "item" : "itens"} a cuidar` : ""}
          </span>
        </span>
        <span className="publish-queue-age">
          {late ? <span className="publish-queue-late">Atrasado</span> : null}
          {age(request.ageDays)}
        </span>
        <span className="publish-queue-action" data-team={team ? "true" : undefined}>
          {nextAction(request)}
        </span>
      </Link>
    </li>
  );
}

/**
 * Fila da equipe, dividida por quem precisa agir: "Sua vez" (enviados,
 * em finalização e aprovados) e "Esperando o profissional" (aprovação).
 */
export function PublicationQueue({ requests }: { requests: QueuedPublicationRequest[] }) {
  if (requests.length === 0) {
    return <p className="mc-empty-note">Nenhum pedido de publicação em aberto.</p>;
  }
  const team = requests.filter((request) => request.status !== "awaiting_approval");
  const waiting = requests.filter((request) => request.status === "awaiting_approval");
  return (
    <div className="publish-queue-groups">
      <div>
        <p className="publish-queue-title">
          Sua vez <span>{team.length}</span>
        </p>
        {team.length > 0 ? (
          <ul className="publish-queue">
            {team.map((request) => (
              <QueueRow key={request.id} request={request} team />
            ))}
          </ul>
        ) : (
          <p className="mc-empty-note">Nada esperando a equipe agora.</p>
        )}
      </div>
      {waiting.length > 0 ? (
        <div>
          <p className="publish-queue-title">
            Esperando o profissional <span>{waiting.length}</span>
          </p>
          <ul className="publish-queue">
            {waiting.map((request) => (
              <QueueRow key={request.id} request={request} team={false} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
