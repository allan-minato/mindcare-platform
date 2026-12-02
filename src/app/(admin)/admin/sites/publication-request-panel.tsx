"use client";

import { useState, useTransition } from "react";

import type { PublicationRequest } from "@/lib/sites/publication-request";

const STATUS_LABEL: Record<string, string> = {
  pending: "Enviado pelo profissional",
  in_progress: "Equipe finalizando",
  awaiting_approval: "Aguardando aprovação do profissional",
  approved: "Aprovado · pronto para publicar",
};

const MODE_LABEL: Record<string, string> = {
  as_is: "Publicar como está",
  team_finish: "A equipe finaliza",
};

/**
 * Pedido de publicação no editor do admin: o que o profissional pediu, o
 * checklist do momento do envio e os próximos passos da equipe. Publicar
 * continua no botão "Publicar" de sempre (que fecha o pedido).
 */
export function PublicationRequestPanel({
  request,
  setStatus,
  cancel,
}: {
  request: PublicationRequest;
  setStatus: (status: "in_progress" | "awaiting_approval", teamNote: string) => Promise<{ error?: string }>;
  cancel: () => Promise<{ error?: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState(request.teamNote ?? "");
  const [askApproval, setAskApproval] = useState(false);
  const run = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (result.error) setError(result.error);
      else setAskApproval(false);
    });

  const missing = request.checklist?.items.filter((item) => !item.ok) ?? [];
  const created = new Date(request.createdAt).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" });

  return (
    <section className="publish-admin" data-status={request.status} aria-label="Pedido de publicação">
      <div className="publish-admin-head">
        <p className="publish-admin-eyebrow">Pedido de publicação · {MODE_LABEL[request.mode]}</p>
        <p className="publish-admin-title">{STATUS_LABEL[request.status] ?? request.status}</p>
        <p className="publish-admin-meta">Enviado em {created}</p>
      </div>
      {request.note ? (
        <p className="publish-admin-note">
          <strong>Recado:</strong> {request.note}
        </p>
      ) : null}
      {missing.length > 0 ? (
        <div className="publish-admin-missing">
          <p>No envio, faltava:</p>
          <ul>
            {missing.map((item) => (
              <li key={item.key} data-level={item.level}>
                {item.label}
                {item.teamCanDo ? " · a equipe pode resolver" : " · só o profissional"}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="publish-admin-meta">No envio, o checklist estava completo.</p>
      )}

      {askApproval ? (
        <div className="publish-admin-approval">
          <label className="portal-label">
            <span>O que a equipe ajustou (o profissional lê antes de aprovar)</span>
            <textarea
              className="portal-input min-h-20"
              value={note}
              maxLength={1000}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Ex.: reescrevemos o Sobre, ajustamos o título para o Google e trocamos o formato dos serviços."
            />
          </label>
          <div className="publish-admin-actions">
            <button type="button" className="theme-direction-back" onClick={() => setAskApproval(false)}>
              Voltar
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-primary portal-btn-sm"
              disabled={pending}
              onClick={() => run(() => setStatus("awaiting_approval", note))}
            >
              Enviar para aprovação
            </button>
          </div>
        </div>
      ) : (
        <div className="publish-admin-actions">
          {request.status === "pending" ? (
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              disabled={pending}
              onClick={() => run(() => setStatus("in_progress", ""))}
            >
              Começar a finalizar
            </button>
          ) : null}
          {request.status === "pending" || request.status === "in_progress" ? (
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              disabled={pending}
              onClick={() => setAskApproval(true)}
            >
              Pedir aprovação dos ajustes
            </button>
          ) : null}
          <button type="button" className="theme-direction-back" disabled={pending} onClick={() => run(cancel)}>
            Cancelar pedido
          </button>
        </div>
      )}
      {request.status === "approved" || (request.status === "pending" && request.mode === "as_is") ? (
        <p className="publish-admin-meta">Pronto: use “Publicar” no topo. O pedido fecha sozinho.</p>
      ) : null}
      {error ? (
        <p role="alert" className="portal-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
