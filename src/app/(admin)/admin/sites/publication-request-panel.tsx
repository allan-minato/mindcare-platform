"use client";

import { useActionState, useState, useTransition } from "react";

import { publishSite, type PublishActionState } from "@/app/(admin)/admin/sites/actions";
import { IconArrowRight } from "@/components/portal/icons";
import type { PublicationRequest } from "@/lib/sites/publication-request";

/** As mesmas etapas e nomes que o profissional vê no portal dele. */
const STEPS = [
  { key: "pending", label: "Enviado" },
  { key: "in_progress", label: "Em finalização" },
  { key: "awaiting_approval", label: "Aguardando aprovação" },
  { key: "approved", label: "Aprovado" },
  { key: "published", label: "No ar" },
] as const;

const MODE_LABEL: Record<string, string> = {
  as_is: "Pediu para publicar como está",
  team_finish: "Pediu para a equipe finalizar",
};

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

/**
 * Pedido de publicação no editor do admin: em que etapa está e UM próximo
 * passo por vez. A publicação acontece aqui (o "Publicar" do topo some
 * enquanto houver pedido). Se a equipe começou a finalizar, só publica depois
 * da aprovação do profissional, ou declarando que não mudou nada.
 */
export function PublicationRequestPanel({
  siteId,
  request,
  canPublish,
  setStatus,
  cancel,
}: {
  siteId: string;
  request: PublicationRequest;
  canPublish: boolean;
  setStatus: (status: "in_progress" | "awaiting_approval", teamNote: string) => Promise<{ error?: string }>;
  cancel: () => Promise<{ error?: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [writingNote, setWritingNote] = useState(false);
  const [note, setNote] = useState(request.teamNote ?? "");
  const [publishState, publishAction, publishing] = useActionState(
    publishSite.bind(null, siteId),
    {} as PublishActionState,
  );
  const busy = pending || publishing;

  const run = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (result.error) setError(result.error);
      else setWritingNote(false);
    });

  const stepIndex = STEPS.findIndex((step) => step.key === request.status);
  const steps = request.mode === "as_is" && request.status === "pending"
    ? STEPS.filter((step) => step.key === "pending" || step.key === "published")
    : STEPS;
  const missing = request.checklist?.items.filter((item) => !item.ok && item.level !== "opcional") ?? [];

  const publishButton = (label: string, variant: "primary" | "quiet") =>
    canPublish ? (
      <form action={publishAction}>
        <button
          type="submit"
          className={variant === "primary" ? "publish-admin-primary" : "publish-admin-alt"}
          disabled={busy}
        >
          {publishing ? "Publicando…" : label}
          {variant === "primary" && !publishing ? <IconArrowRight size={15} /> : null}
        </button>
      </form>
    ) : (
      <p className="publish-admin-meta">Só um administrador pode publicar. Peça para quem tem acesso.</p>
    );

  let next: { title: string; primary: React.ReactNode; alt?: React.ReactNode };
  switch (request.status) {
    case "pending":
      next =
        request.mode === "as_is"
          ? {
              title: "Confira o site e publique.",
              primary: publishButton("Publicar agora", "primary"),
              alt: (
                <button
                  type="button"
                  className="publish-admin-alt"
                  disabled={busy}
                  onClick={() => run(() => setStatus("in_progress", ""))}
                >
                  Precisa de ajustes
                </button>
              ),
            }
          : {
              title: "O profissional pediu para a equipe finalizar.",
              primary: (
                <button
                  type="button"
                  className="publish-admin-primary"
                  disabled={busy}
                  onClick={() => run(() => setStatus("in_progress", ""))}
                >
                  Começar a finalizar <IconArrowRight size={15} />
                </button>
              ),
            };
      break;
    case "in_progress":
      next = {
        title: "Ajuste o site e envie para o profissional aprovar.",
        primary: (
          <button
            type="button"
            className="publish-admin-primary"
            disabled={busy}
            onClick={() => setWritingNote(true)}
          >
            Enviar para aprovação <IconArrowRight size={15} />
          </button>
        ),
        alt: publishButton("Não mudamos nada: publicar agora", "quiet"),
      };
      break;
    case "awaiting_approval":
      next = {
        title: `Esperando a aprovação do profissional desde ${dateFormat.format(new Date(request.updatedAt))}.`,
        primary: null,
      };
      break;
    default:
      next = {
        title: "O profissional aprovou. Pode publicar.",
        primary: publishButton("Publicar agora", "primary"),
      };
  }

  return (
    <section className="publish-admin" data-status={request.status} aria-label="Pedido de publicação">
      <div className="publish-admin-head">
        <p className="publish-admin-eyebrow">Pedido de publicação · {MODE_LABEL[request.mode]}</p>
        <ol className="publish-admin-steps">
          {steps.map((step) => {
            const index = STEPS.findIndex((item) => item.key === step.key);
            const state = index < stepIndex ? "done" : index === stepIndex ? "current" : "todo";
            return (
              <li key={step.key} data-state={state}>
                {step.label}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="publish-admin-context">
        {request.note ? (
          <p>
            <strong>Recado:</strong> {request.note}
          </p>
        ) : null}
        {missing.length > 0 ? (
          <p>
            <strong>No envio, faltava:</strong>{" "}
            {missing
              .map((item) => `${item.label.toLowerCase()}${item.teamCanDo ? "" : " (só o profissional)"}`)
              .join(", ")}
            .
          </p>
        ) : (
          <p>No envio, os itens essenciais e recomendados estavam completos.</p>
        )}
        {request.status === "awaiting_approval" && request.teamNote ? (
          <p>
            <strong>O que a equipe ajustou:</strong> {request.teamNote}
          </p>
        ) : null}
      </div>

      {writingNote ? (
        <div className="publish-admin-note-form">
          <label className="portal-label">
            <span>O que a equipe ajustou (o profissional lê antes de aprovar)</span>
            <textarea
              className="portal-input min-h-20"
              value={note}
              maxLength={1000}
              autoFocus
              onChange={(event) => setNote(event.target.value)}
              placeholder="Ex.: reescrevemos o Sobre, ajustamos o título para o Google e trocamos o formato dos serviços."
            />
          </label>
          <div className="publish-admin-actions">
            <button
              type="button"
              className="publish-admin-primary"
              disabled={busy || !note.trim()}
              onClick={() => run(() => setStatus("awaiting_approval", note))}
            >
              Enviar para aprovação <IconArrowRight size={15} />
            </button>
            <button type="button" className="publish-admin-alt" onClick={() => setWritingNote(false)}>
              Voltar
            </button>
          </div>
        </div>
      ) : (
        <div className="publish-admin-next">
          <p className="publish-admin-next-title">{next.title}</p>
          <div className="publish-admin-actions">
            {next.primary}
            {next.alt}
          </div>
        </div>
      )}

      {error || publishState.error ? (
        <p role="alert" className="portal-error">
          {error ?? publishState.error}
        </p>
      ) : null}

      <details className="publish-admin-more">
        <summary>Mais opções</summary>
        <p className="publish-admin-meta">
          Enviado em {dateFormat.format(new Date(request.createdAt))}.
        </p>
        <button type="button" className="publish-cancel" disabled={busy} onClick={() => run(cancel)}>
          Cancelar este pedido
        </button>
      </details>
    </section>
  );
}
