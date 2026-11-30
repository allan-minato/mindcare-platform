"use client";

import { useActionState } from "react";

import {
  addSiteDomain,
  removeSiteDomain,
  setDomainConfiguration,
  setDomainPrimary,
  setDomainVerification,
  type DomainActionState,
} from "@/app/(admin)/admin/sites/domain-actions";
import { StatusChip } from "@/components/portal";
import { IconExternalLink, IconGlobe } from "@/components/portal/icons";
import {
  configurationLabel,
  domainConfigurationStatuses,
  domainVerificationStatuses,
  verificationLabel,
  type SiteDomain,
} from "@/lib/sites/domains";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";
import { useActionToast } from "@/components/portal/toast";

type SiteDomainsPanelProps = {
  siteId: string;
  domains: SiteDomain[];
  canManage: boolean;
  /** URL do host da plataforma ({slug}.{root}), sempre disponível. */
  platformUrl: string;
  isLive: boolean;
};

const initialState: DomainActionState = {};

export function SiteDomainsPanel({
  siteId,
  domains,
  canManage,
  platformUrl,
  isLive,
}: SiteDomainsPanelProps) {
  const add = addSiteDomain.bind(null, siteId);
  const [addState, addAction, addPending] = useActionState(add, initialState);
  useActionToast(addPending, addState, "Domínio adicionado");

  const primaryVerified = domains.find(
    (domain) =>
      domain.is_primary && domain.verification_status === "verified",
  );
  const anyVerified = domains.find(
    (domain) => domain.verification_status === "verified",
  );
  const customLiveUrl = primaryVerified ?? anyVerified;
  const currentPublicUrl = customLiveUrl
    ? `https://${customLiveUrl.domain}/`
    : platformUrl;

  return (
    <div className="grid gap-5">
      <div className="rounded-xl border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] p-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--portal-muted)]">
          <IconGlobe size={14} />
          <span>URL pública atual</span>
        </div>
        {isLive ? (
          <>
            <a
              href={currentPublicUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-1.5 inline-flex items-center gap-1.5 break-all text-sm font-semibold text-[var(--portal-sage)] underline-offset-4 hover:underline"
            >
              <span>{currentPublicUrl}</span>
              <IconExternalLink size={14} className="shrink-0" />
            </a>
            <p className="portal-hint mt-1">
              {customLiveUrl
                ? "Domínio personalizado verificado ativo."
                : "URL padrão da plataforma pelo slug."}
            </p>
          </>
        ) : (
          <p className="mt-1.5 text-sm text-[var(--portal-muted)]">
            Site ainda em rascunho. Ao publicar, a URL será{" "}
            <span className="break-all font-semibold text-[var(--portal-ink)]">
              {platformUrl}
            </span>
            .
          </p>
        )}
      </div>

      {domains.length === 0 ? (
        <PortalEmptyState
          compact
          icon={IconGlobe}
          title="Nenhum domínio próprio ainda"
          description="Enquanto isso, o site funciona no endereço da plataforma. Adicione o domínio do profissional acima."
        />
      ) : (
        <ul className="grid gap-3">
          {domains.map((domain) => (
            <DomainRow
              key={domain.id}
              domain={domain}
              canManage={canManage}
            />
          ))}
        </ul>
      )}

      {canManage ? (
        <div className="grid gap-3 rounded-xl border border-dashed border-[var(--portal-line-strong)] bg-[var(--portal-surface-tint)] p-4">
          <div className="grid gap-1">
            <label
              htmlFor="domain"
              className="text-sm font-semibold text-[var(--portal-ink)]"
            >
              Adicionar domínio personalizado
            </label>
            <p className="portal-hint">
              Informe apenas o domínio sem <code className="seo-code">https://</code>{" "}
              (ex.: <code className="seo-code">clinica.com.br</code>). A compra
              e o apontamento DNS continuam no registrador e hospedagem.
            </p>
          </div>
          <form
            action={addAction}
            className="grid gap-2.5 sm:grid-cols-[1fr_auto] sm:items-start"
          >
            <div className="grid gap-1.5">
              <input
                id="domain"
                name="domain"
                type="text"
                required
                placeholder="clinica.exemplo.com.br"
                className="portal-input"
              />
              {addState.fieldErrors?.domain?.[0] ? (
                <p className="portal-error">
                  {addState.fieldErrors.domain[0]}
                </p>
              ) : null}
            </div>
            <button
              type="submit"
              disabled={addPending}
              className="portal-btn portal-btn-primary"
            >
              {addPending ? "Adicionando…" : "Adicionar domínio"}
            </button>
            {addState.error ? (
              <p className="portal-error sm:col-span-2">{addState.error}</p>
            ) : null}
          </form>
        </div>
      ) : (
        <p className="portal-hint">
          Sua conta pode visualizar os domínios, mas não gerenciá-los.
        </p>
      )}

    </div>
  );
}

function DomainRow({
  domain,
  canManage,
}: {
  domain: SiteDomain;
  canManage: boolean;
}) {
  const setPrimary = setDomainPrimary.bind(null, domain.id);
  const remove = removeSiteDomain.bind(null, domain.id);
  const [primaryState, primaryAction, primaryPending] = useActionState(
    setPrimary,
    initialState,
  );
  const [removeState, removeAction, removePending] = useActionState(
    remove,
    initialState,
  );
  useActionToast(primaryPending, primaryState, "Domínio principal definido");
  useActionToast(removePending, removeState, "Domínio removido");

  const verifiedUrl =
    domain.verification_status === "verified"
      ? `https://${domain.domain}/`
      : null;

  return (
    <li className="grid gap-3 rounded-xl border border-[var(--portal-line)] bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-[var(--portal-ink)]">
              {domain.domain}
            </span>
            {domain.is_primary ? (
              <span className="beta-pill">Principal</span>
            ) : null}
            <StatusChip
              live={domain.verification_status === "verified"}
              pending={domain.verification_status === "pending"}
              label={verificationLabel(domain.verification_status)}
            />
          </div>
          <p className="portal-hint">
            Configuração: {configurationLabel(domain.configuration_status)}
          </p>
          {verifiedUrl ? (
            <a
              href={verifiedUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--portal-sage)] underline-offset-4 hover:underline"
            >
              <span>{verifiedUrl}</span>
              <IconExternalLink size={12} />
            </a>
          ) : null}
        </div>
      </div>

      {canManage ? (
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--portal-line)] pt-3">
          {!domain.is_primary ? (
            <ActionButton
              action={primaryAction}
              pending={primaryPending}
              label="Tornar principal"
            />
          ) : null}

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--portal-muted)]">
              Verificação manual:
            </span>
            {domainVerificationStatuses.map((status) => (
              <VerificationButton
                key={status}
                domainId={domain.id}
                status={status}
                current={domain.verification_status}
              />
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-[var(--portal-muted)]">
              Configuração DNS:
            </span>
            {domainConfigurationStatuses.map((status) => (
              <ConfigurationButton
                key={status}
                domainId={domain.id}
                status={status}
                current={domain.configuration_status}
              />
            ))}
          </div>

          <form action={removeAction}>
            <button
              type="submit"
              disabled={removePending}
              className="portal-btn portal-btn-danger portal-btn-sm"
            >
              Remover
            </button>
          </form>
        </div>
      ) : null}

      {primaryState.error || removeState.error ? (
        <p className="portal-error">
          {primaryState.error ?? removeState.error}
        </p>
      ) : null}
    </li>
  );
}

function VerificationButton({
  domainId,
  status,
  current,
}: {
  domainId: string;
  status: SiteDomain["verification_status"];
  current: SiteDomain["verification_status"];
}) {
  const bound = setDomainVerification.bind(null, domainId, status);
  const [state, action, pending] = useActionState(bound, initialState);
  const active = current === status;

  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending || active}
        className={`portal-btn portal-btn-sm ${
          active ? "portal-btn-primary" : "portal-btn-ghost"
        }`}
      >
        {status === "verified"
          ? "Verificado"
          : status === "failed"
            ? "Falhou"
            : "Pendente"}
      </button>
      {state.error ? (
        <span className="ml-2 portal-error">{state.error}</span>
      ) : null}
    </form>
  );
}

function ConfigurationButton({
  domainId,
  status,
  current,
}: {
  domainId: string;
  status: SiteDomain["configuration_status"];
  current: SiteDomain["configuration_status"];
}) {
  const bound = setDomainConfiguration.bind(null, domainId, status);
  const [state, action, pending] = useActionState(bound, initialState);
  const active = current === status;

  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending || active}
        className={`portal-btn portal-btn-sm ${
          active ? "portal-btn-primary" : "portal-btn-ghost"
        }`}
      >
        {configurationLabel(status)}
      </button>
      {state.error ? (
        <span className="ml-2 portal-error">{state.error}</span>
      ) : null}
    </form>
  );
}

function ActionButton({
  action,
  pending,
  label,
}: {
  action: (payload: FormData) => void;
  pending: boolean;
  label: string;
}) {
  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending}
        className="portal-btn portal-btn-ghost portal-btn-sm"
      >
        {label}
      </button>
    </form>
  );
}
