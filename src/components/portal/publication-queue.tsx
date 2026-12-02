import Link from "next/link";

import type { QueuedPublicationRequest } from "@/lib/sites/publication-request";

const STATUS: Record<string, { label: string; tone: "new" | "work" | "wait" | "ready" }> = {
  pending: { label: "Novo", tone: "new" },
  in_progress: { label: "Finalizando", tone: "work" },
  awaiting_approval: { label: "Aguardando o profissional", tone: "wait" },
  approved: { label: "Aprovado · publicar", tone: "ready" },
};

/** Fila da equipe: pedidos de publicação em aberto, do mais antigo ao mais novo. */
export function PublicationQueue({ requests }: { requests: QueuedPublicationRequest[] }) {
  if (requests.length === 0) {
    return <p className="mc-empty-note">Nenhum pedido de publicação em aberto.</p>;
  }
  return (
    <ul className="publish-queue">
      {requests.map((request) => {
        const status = STATUS[request.status] ?? { label: request.status, tone: "new" as const };
        const missing = request.checklist?.items.filter((item) => !item.ok && item.level !== "opcional").length ?? 0;
        const days = request.ageDays;
        return (
          <li key={request.id}>
            <Link href={`/admin/sites/${request.siteId}`} className="publish-queue-row">
              <span className="publish-queue-main">
                <span className="publish-queue-name">{request.professionalName || request.siteName}</span>
                <span className="publish-queue-sub">
                  {request.mode === "team_finish" ? "A equipe finaliza" : "Publicar como está"}
                  {missing > 0 ? ` · ${missing} ${missing === 1 ? "item" : "itens"} a cuidar` : " · checklist completo"}
                </span>
              </span>
              <span className="publish-queue-age">{days === 0 ? "hoje" : days === 1 ? "há 1 dia" : `há ${days} dias`}</span>
              <span className="publish-queue-status" data-tone={status.tone}>
                {status.label}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
