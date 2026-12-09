"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";

import type { PublishRequestState } from "@/app/(app)/app/sites/[id]/publicar/actions";
import { IconArrowRight, IconCheck } from "@/components/portal/icons";
import type {
  ChecklistItem,
  ChecklistLevel,
  PublicationMode,
  PublishChecklist,
} from "@/lib/sites/publication-request";

const LEVEL_META: Record<ChecklistLevel, { title: string; desc: string }> = {
  obrigatorio: {
    title: "Essencial",
    desc: "Sem isso o site não pode ir ao ar.",
  },
  recomendado: {
    title: "Deixa o site mais forte",
    desc: "Dá para enviar sem, mas vale cuidar.",
  },
  opcional: {
    title: "Se quiser",
    desc: "Detalhes que somam, sem pressa.",
  },
};

function blocking(checklist: PublishChecklist, mode: PublicationMode): ChecklistItem[] {
  return checklist.items.filter(
    (item) => item.level === "obrigatorio" && !item.ok && !(mode === "team_finish" && item.teamCanDo),
  );
}

export function PublishChecklistView({ checklist }: { checklist: PublishChecklist }) {
  return (
    <div className="publish-checklist">
      {(["obrigatorio", "recomendado", "opcional"] as const).map((level) => {
        const items = checklist.items.filter((item) => item.level === level);
        const done = items.filter((item) => item.ok).length;
        return (
          <section key={level} className="publish-level" data-level={level}>
            <header className="publish-level-head">
              <p className="publish-level-title">{LEVEL_META[level].title}</p>
              <span className="publish-level-count">
                {done} de {items.length}
              </span>
            </header>
            <p className="publish-level-desc">{LEVEL_META[level].desc}</p>
            <ul className="publish-items">
              {items.map((item) => (
                <li key={item.key} className="publish-item" data-ok={item.ok ? "true" : "false"}>
                  <span className="publish-item-mark" aria-hidden="true">
                    {item.ok ? <IconCheck size={13} /> : level === "obrigatorio" ? "!" : "·"}
                  </span>
                  <span className="publish-item-text">
                    <span className="publish-item-label">
                      {item.label}
                      <span className="sr-only">{item.ok ? " (pronto)" : " (falta)"}</span>
                    </span>
                    {item.ok ? null : <span className="publish-item-hint">{item.hint}</span>}
                    {!item.ok && item.teamCanDo ? (
                      <span className="publish-item-team">A equipe pode cuidar disso</span>
                    ) : null}
                  </span>
                  {item.ok || !item.href ? null : (
                    <Link href={item.href} className="publish-item-link">
                      Resolver
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function ModeChoice({
  mode,
  onChange,
}: {
  mode: PublicationMode;
  onChange: (mode: PublicationMode) => void;
}) {
  return (
    <fieldset className="publish-modes">
      <legend className="publish-modes-title">Como você prefere?</legend>
      <label className="publish-mode" data-selected={mode === "as_is" ? "true" : undefined}>
        <input type="radio" name="mode_choice" checked={mode === "as_is"} onChange={() => onChange("as_is")} />
        <span className="publish-mode-text">
          <span className="publish-mode-name">Publicar como está</span>
          <span className="publish-mode-desc">
            Está tudo do jeito que você quer. A equipe confere e coloca no ar.
          </span>
        </span>
      </label>
      <label className="publish-mode" data-selected={mode === "team_finish" ? "true" : undefined}>
        <input
          type="radio"
          name="mode_choice"
          checked={mode === "team_finish"}
          onChange={() => onChange("team_finish")}
        />
        <span className="publish-mode-text">
          <span className="publish-mode-name">A equipe MindCare finaliza para mim</span>
          <span className="publish-mode-desc">
            A equipe revisa textos, formatos, visual e o título para o Google. Fotos, registro e
            contato continuam com você. Se a equipe mudar algo, você aprova antes de ir ao ar.
          </span>
        </span>
      </label>
    </fieldset>
  );
}

/** Escolha do modo, recado e envio. */
export function PublishRequestForm({
  checklist,
  action,
}: {
  checklist: PublishChecklist;
  action: (state: PublishRequestState, formData: FormData) => Promise<PublishRequestState>;
}) {
  const [state, formAction, pending] = useActionState(action, {} as PublishRequestState);
  const [mode, setMode] = useState<PublicationMode>(() => {
    const missing = checklist.items.some((item) => item.level !== "opcional" && !item.ok);
    return missing ? "team_finish" : "as_is";
  });
  const blocked = blocking(checklist, mode);

  return (
    <form action={formAction} className="publish-form">
      <input type="hidden" name="mode" value={mode} />
      <ModeChoice mode={mode} onChange={setMode} />

      <label className="portal-label">
        <span>Recado para a equipe (opcional)</span>
        <textarea
          name="note"
          className="portal-input min-h-20"
          maxLength={1000}
          placeholder="Ex.: quero destacar o atendimento online; prefiro um tom mais leve no Sobre."
        />
      </label>

      {blocked.length > 0 ? (
        <p className="publish-blocked" role="status">
          Antes de enviar, falta: {blocked.map((item) => item.label.toLowerCase()).join(", ")}.
          {mode === "as_is" && blocked.some((item) => item.teamCanDo)
            ? " Ou escolha que a equipe finalize."
            : ""}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="portal-error">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        className="ai-launch-btn publish-submit"
        data-busy={pending ? "true" : undefined}
        disabled={pending || blocked.length > 0}
      >
        <span className="ai-launch-btn-shine" aria-hidden="true" />
        <span>{pending ? "Enviando…" : "Enviar para publicação"}</span>
        <IconArrowRight size={16} />
      </button>
    </form>
  );
}

/** Ações do pedido em andamento: cancelar (antes da equipe começar) e aprovar. */
export function PublishRequestActions({
  canCancel,
  canApprove,
  cancel,
  approve,
}: {
  canCancel: boolean;
  canApprove: boolean;
  cancel: () => Promise<{ error?: string }>;
  approve: () => Promise<{ error?: string }>;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const run = (fn: () => Promise<{ error?: string }>) =>
    startTransition(async () => {
      setError(null);
      const result = await fn();
      if (result.error) setError(result.error);
    });

  return (
    <div className="publish-actions">
      {canApprove ? (
        <button type="button" className="ai-launch-btn publish-submit" disabled={pending} onClick={() => run(approve)}>
          <span className="ai-launch-btn-shine" aria-hidden="true" />
          <span>{pending ? "Aprovando…" : "Aprovar e publicar"}</span>
          <IconArrowRight size={16} />
        </button>
      ) : null}
      {canCancel && !confirming ? (
        <button type="button" className="publish-cancel" disabled={pending} onClick={() => setConfirming(true)}>
          Cancelar o pedido
        </button>
      ) : null}
      {canCancel && confirming ? (
        <div className="publish-cancel-confirm" role="group" aria-label="Confirmar cancelamento">
          <p>
            Cancelar tira o site da fila da equipe. O rascunho continua salvo e você pode enviar de
            novo quando quiser.
          </p>
          <div className="publish-cancel-confirm-actions">
            <button type="button" className="portal-btn portal-btn-danger" disabled={pending} onClick={() => run(cancel)}>
              {pending ? "Cancelando…" : "Sim, cancelar o pedido"}
            </button>
            <button type="button" className="portal-btn portal-btn-ghost" disabled={pending} onClick={() => setConfirming(false)}>
              Manter o pedido
            </button>
          </div>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="portal-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Edição do pedido (modo e recado) enquanto a equipe não começou. */
export function PublishRequestEditor({
  initialMode,
  initialNote,
  checklist,
  action,
}: {
  initialMode: PublicationMode;
  initialNote: string | null;
  checklist: PublishChecklist;
  action: (state: PublishRequestState, formData: FormData) => Promise<PublishRequestState>;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<PublicationMode>(initialMode);
  const [state, formAction, pending] = useActionState(
    async (prev: PublishRequestState, formData: FormData) => {
      const result = await action(prev, formData);
      if (result.sent) setOpen(false);
      return result;
    },
    {} as PublishRequestState,
  );
  const blocked = blocking(checklist, mode);

  if (!open) {
    return (
      <div className="publish-edit-closed">
        <button type="button" className="portal-btn portal-btn-ghost" onClick={() => setOpen(true)}>
          Editar pedido
        </button>
        {state.sent ? (
          <p className="publish-edit-saved" role="status">
            <IconCheck size={13} /> Pedido atualizado.
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form action={formAction} className="publish-form publish-edit">
      <input type="hidden" name="mode" value={mode} />
      <ModeChoice mode={mode} onChange={setMode} />
      <label className="portal-label">
        <span>Recado para a equipe (opcional)</span>
        <textarea
          name="note"
          className="portal-input min-h-20"
          maxLength={1000}
          defaultValue={initialNote ?? ""}
          placeholder="Ex.: quero destacar o atendimento online; prefiro um tom mais leve no Sobre."
        />
      </label>
      {blocked.length > 0 ? (
        <p className="publish-blocked" role="status">
          Para publicar como está, falta: {blocked.map((item) => item.label.toLowerCase()).join(", ")}.
          {blocked.some((item) => item.teamCanDo) ? " Ou deixe que a equipe finalize." : ""}
        </p>
      ) : null}
      {state.error ? (
        <p role="alert" className="portal-error">
          {state.error}
        </p>
      ) : null}
      <div className="publish-edit-actions">
        <button type="submit" className="portal-btn portal-btn-primary" disabled={pending || blocked.length > 0}>
          {pending ? "Salvando…" : "Salvar alterações"}
        </button>
        <button
          type="button"
          className="portal-btn portal-btn-ghost"
          disabled={pending}
          onClick={() => {
            setMode(initialMode);
            setOpen(false);
          }}
        >
          Desistir
        </button>
      </div>
    </form>
  );
}
