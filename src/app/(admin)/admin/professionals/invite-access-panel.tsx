"use client";

import { useActionState } from "react";

import {
  inviteProfessionalAccess,
  resendProfessionalInvite,
  setProfessionalAccessActive,
  type InviteProfessionalState,
} from "@/app/(admin)/admin/professionals/invite-actions";
import { PortalSection, StatusChip } from "@/components/portal";

type InviteAccessPanelProps = {
  professionalId: string;
  defaultEmail: string | null;
  access: {
    email: string;
    is_active: boolean;
    invited_at: string;
  } | null;
  /** Ainda não completou o cadastro do primeiro acesso. */
  setupPending?: boolean;
};

const initialState: InviteProfessionalState = {};

export function InviteAccessPanel({
  professionalId,
  defaultEmail,
  access,
  setupPending = false,
}: InviteAccessPanelProps) {
  const invite = inviteProfessionalAccess.bind(null, professionalId);
  const [inviteState, inviteAction, invitePending] = useActionState(
    invite,
    initialState,
  );

  return (
    <PortalSection
      title="Acesso ao portal do profissional"
      description="Convide o profissional para editar o próprio perfil, textos do site, SEO e blog."
      action={
        access ? (
          <StatusChip
            live={access.is_active && !setupPending}
            pending={access.is_active && setupPending}
            label={
              !access.is_active
                ? "Acesso inativo"
                : setupPending
                  ? "Aguardando primeiro acesso"
                  : "Acesso ativo"
            }
          />
        ) : null
      }
    >
      {access ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] p-4">
          <div className="grid gap-0.5">
            <span className="text-sm font-semibold text-[var(--portal-ink)]">
              {access.email}
            </span>
            <span className="portal-hint">
              Convidado em {formatDate(access.invited_at)}
              {setupPending ? " · ainda não completou o cadastro" : ""}
            </span>
          </div>
          {setupPending && access.is_active ? (
            <ResendInvite professionalId={professionalId} />
          ) : null}
          <ActiveToggle
            professionalId={professionalId}
            isActive={access.is_active}
          />
        </div>
      ) : (
        <form
          action={inviteAction}
          className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-start"
        >
          <div className="grid gap-1.5">
            <label htmlFor="invite-email" className="sr-only">
              E-mail do convite
            </label>
            <input
              id="invite-email"
              name="email"
              type="email"
              required
              defaultValue={defaultEmail ?? ""}
              placeholder="email@clinica.com.br"
              className="portal-input"
            />
            {inviteState.fieldErrors?.email?.[0] ? (
              <p className="portal-error">
                {inviteState.fieldErrors.email[0]}
              </p>
            ) : null}
          </div>
          <button
            type="submit"
            disabled={invitePending}
            className="portal-btn portal-btn-primary"
          >
            {invitePending ? "Enviando…" : "Convidar acesso"}
          </button>
          {inviteState.error ? (
            <p className="portal-error sm:col-span-2">{inviteState.error}</p>
          ) : null}
          {inviteState.success ? (
            <p className="portal-success-banner sm:col-span-2">
              {inviteState.success}
            </p>
          ) : null}
        </form>
      )}
    </PortalSection>
  );
}

function ResendInvite({ professionalId }: { professionalId: string }) {
  const bound = resendProfessionalInvite.bind(null, professionalId);
  const [state, action, pending] = useActionState(bound, initialState);

  return (
    <form action={action} className="grid gap-2">
      <button type="submit" disabled={pending} className="portal-btn portal-btn-sm portal-btn-ghost">
        {pending ? "Reenviando…" : "Reenviar convite"}
      </button>
      {state.error ? <p className="portal-error">{state.error}</p> : null}
      {state.success ? <p className="portal-hint">{state.success}</p> : null}
    </form>
  );
}

function ActiveToggle({
  professionalId,
  isActive,
}: {
  professionalId: string;
  isActive: boolean;
}) {
  const bound = setProfessionalAccessActive.bind(
    null,
    professionalId,
    !isActive,
  );
  const [state, action, pending] = useActionState(bound, initialState);

  return (
    <form action={action} className="grid gap-2">
      <button
        type="submit"
        disabled={pending}
        className={`portal-btn portal-btn-sm ${
          isActive ? "portal-btn-danger" : "portal-btn-primary"
        }`}
      >
        {pending
          ? "Atualizando…"
          : isActive
            ? "Desativar acesso"
            : "Reativar acesso"}
      </button>
      {state.error ? <p className="portal-error">{state.error}</p> : null}
    </form>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}
