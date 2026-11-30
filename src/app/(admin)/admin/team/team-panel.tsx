"use client";

import { useActionState } from "react";

import {
  inviteTeamMember,
  setTeamMemberActive,
  setTeamMemberRole,
  type TeamActionState,
} from "@/app/(admin)/admin/team/actions";
import { StatusChip } from "@/components/portal";
import { adminRoleLabel, type AdminRole } from "@/lib/auth/roles";
import { teamRoles, type TeamMember } from "@/lib/team/schema";
import { IconUsers } from "@/components/portal/icons";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";

type TeamPanelProps = {
  members: TeamMember[];
  currentUserId: string;
};

const initialState: TeamActionState = {};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function TeamPanel({ members, currentUserId }: TeamPanelProps) {
  const [inviteState, inviteAction, invitePending] = useActionState(
    inviteTeamMember,
    initialState,
  );

  return (
    <div className="portal-form">
      <section className="portal-section">
        <div className="portal-section-head">
          <div>
            <h2 className="portal-section-title">
              Membros da equipe ({members.length})
            </h2>
            <p className="portal-section-desc">
              Defina papéis de operação e controle quem tem acesso ao painel
              administrativo.
            </p>
          </div>
        </div>
        {members.length === 0 ? (
          <PortalEmptyState
            compact
            icon={IconUsers}
            title="Nenhum membro na equipe"
            description="Convide quem ajuda a cadastrar profissionais e publicar sites."
          />
        ) : (
          <div className="portal-list">
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                isSelf={member.id === currentUserId}
              />
            ))}
          </div>
        )}
      </section>

      <section className="portal-section">
        <div className="portal-section-head">
          <div>
            <h2 className="portal-section-title">Convidar operador</h2>
            <p className="portal-section-desc">
              O convidado receberá um e-mail para configurar a senha e acessar o
              painel.
            </p>
          </div>
        </div>
        <form action={inviteAction} className="portal-field-grid">
          <div className="portal-label">
            <label htmlFor="full_name">Nome completo</label>
            <input
              id="full_name"
              name="full_name"
              type="text"
              required
              placeholder="Nome do membro"
              className="portal-input"
            />
            {inviteState.fieldErrors?.full_name?.[0] ? (
              <p className="portal-error">
                {inviteState.fieldErrors.full_name[0]}
              </p>
            ) : null}
          </div>
          <div className="portal-label">
            <label htmlFor="email">E-mail corporativo</label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="nome@mindcare.com.br"
              className="portal-input"
            />
            {inviteState.fieldErrors?.email?.[0] ? (
              <p className="portal-error">{inviteState.fieldErrors.email[0]}</p>
            ) : null}
          </div>
          <div className="portal-label">
            <label htmlFor="role">Papel inicial</label>
            <select
              id="role"
              name="role"
              defaultValue="editor"
              className="portal-input"
            >
              {teamRoles.map((role) => (
                <option key={role} value={role}>
                  {adminRoleLabel(role)}
                </option>
              ))}
            </select>
          </div>
          <div className="portal-field-span">
            <button
              type="submit"
              disabled={invitePending}
              className="portal-btn portal-btn-primary"
            >
              {invitePending ? "Enviando convite…" : "Enviar convite"}
            </button>
          </div>
          {inviteState.error ? (
            <p className="portal-error portal-field-span">{inviteState.error}</p>
          ) : null}
          {inviteState.success ? (
            <p className="portal-success-banner portal-field-span">
              {inviteState.success}
            </p>
          ) : null}
        </form>
      </section>
    </div>
  );
}

function MemberRow({
  member,
  isSelf,
}: {
  member: TeamMember;
  isSelf: boolean;
}) {
  return (
    <div className="portal-list-item">
      <div className="flex min-w-0 items-center gap-3">
        <span className="mc-avatar" aria-hidden="true">
          {getInitials(member.full_name)}
        </span>
        <div className="min-w-0 grid gap-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--portal-ink)]">
              {member.full_name}
            </span>
            {isSelf ? <span className="beta-pill">Você</span> : null}
            <StatusChip
              live={member.is_active}
              label={member.is_active ? "Ativo" : "Inativo"}
            />
          </div>
          <p className="portal-hint">
            {member.email} · {adminRoleLabel(member.role)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {teamRoles.map((role) => (
          <RoleButton
            key={role}
            memberId={member.id}
            role={role}
            current={member.role}
            disabled={isSelf && role !== "super_admin"}
          />
        ))}
        <ActiveButton
          memberId={member.id}
          isActive={member.is_active}
          disabled={isSelf}
        />
      </div>
    </div>
  );
}

function RoleButton({
  memberId,
  role,
  current,
  disabled,
}: {
  memberId: string;
  role: AdminRole;
  current: AdminRole;
  disabled: boolean;
}) {
  const bound = setTeamMemberRole.bind(null, memberId, role);
  const [state, action, pending] = useActionState(bound, initialState);
  const active = current === role;

  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending || active || disabled}
        aria-pressed={active}
        className={`portal-btn portal-btn-sm ${
          active ? "portal-btn-primary mc-role-current" : "portal-btn-ghost"
        }`}
      >
        {adminRoleLabel(role)}
      </button>
      {state.error ? (
        <span className="ml-2 portal-error">{state.error}</span>
      ) : null}
    </form>
  );
}

function ActiveButton({
  memberId,
  isActive,
  disabled,
}: {
  memberId: string;
  isActive: boolean;
  disabled: boolean;
}) {
  const nextActive = !isActive;
  const bound = setTeamMemberActive.bind(null, memberId, nextActive);
  const [state, action, pending] = useActionState(bound, initialState);

  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending || disabled}
        className={`portal-btn portal-btn-sm ${
          isActive ? "portal-btn-danger" : "portal-btn-primary"
        }`}
      >
        {isActive ? "Desativar" : "Reativar"}
      </button>
      {state.error ? (
        <span className="ml-2 portal-error">{state.error}</span>
      ) : null}
    </form>
  );
}
