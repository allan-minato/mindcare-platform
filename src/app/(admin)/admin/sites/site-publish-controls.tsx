"use client";

import { useActionState, type FormEvent, type ReactNode } from "react";

import {
  publishSite,
  unpublishSite,
  type PublishActionState,
} from "@/app/(admin)/admin/sites/actions";
import {
  IconAlertCircle,
  IconCheckCircle,
  IconExternalLink,
  IconGlobe,
  IconRefresh,
} from "@/components/portal/icons";
import { useActionToast } from "@/components/portal/toast";

type SitePublishControlsProps = {
  siteId: string;
  isLive: boolean;
  hasPendingChanges?: boolean;
  publicUrl: string;
  statusLabel: string;
  /** Compacto: só os botões numa linha (para o cabeçalho do editor). */
  variant?: "full" | "compact";
  /** Ações extras exibidas na mesma linha (ex.: "Ver prévia"). */
  extraActions?: ReactNode;
};

const initialState: PublishActionState = {};

export function SitePublishControls({
  siteId,
  isLive,
  hasPendingChanges = false,
  publicUrl,
  statusLabel,
  variant = "full",
  extraActions,
}: SitePublishControlsProps) {
  const publish = publishSite.bind(null, siteId);
  const unpublish = unpublishSite.bind(null, siteId);
  const [publishState, publishAction, publishPending] = useActionState(
    publish,
    initialState,
  );
  const [unpublishState, unpublishAction, unpublishPending] = useActionState(
    unpublish,
    initialState,
  );
  useActionToast(publishPending, publishState, isLive ? "Site republicado" : "Site publicado");
  useActionToast(unpublishPending, unpublishState, "Site retirado do ar");

  const error = publishState.error ?? unpublishState.error;
  const pending = publishPending || unpublishPending;
  const needsRepublish = isLive && hasPendingChanges;

  function confirmUnpublish(event: FormEvent<HTMLFormElement>) {
    if (
      !window.confirm(
        "Deseja retirar este site do ar? Os visitantes deixarão de acessar a página pública até uma nova publicação.",
      )
    ) {
      event.preventDefault();
    }
  }

  const publishButton = (
    <form action={publishAction}>
      <button
        type="submit"
        disabled={pending}
        className={`portal-btn ${
          needsRepublish ? "portal-btn-attention" : "portal-btn-primary"
        }`}
      >
        <IconRefresh size={14} />
        <span>
          {publishPending
            ? isLive
              ? "Republicando…"
              : "Publicando…"
            : isLive
              ? needsRepublish
                ? "Republicar agora"
                : "Republicar"
              : "Publicar site"}
        </span>
      </button>
    </form>
  );

  if (variant === "compact") {
    return (
      <div className="publish-controls publish-controls-compact">
        <div className="publish-controls-actions">
          {publishButton}
          {extraActions}
          {isLive ? (
            <a
              href={publicUrl}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-ghost"
            >
              <span>Site no ar</span>
              <IconExternalLink size={13} />
            </a>
          ) : null}
          {isLive ? (
            <form action={unpublishAction} onSubmit={confirmUnpublish}>
              <button
                type="submit"
                disabled={pending}
                className="publish-controls-unpublish"
              >
                {unpublishPending ? "Tirando do ar…" : "Tirar do ar"}
              </button>
            </form>
          ) : null}
        </div>
        {needsRepublish ? (
          <p className="publish-controls-hint">
            Há mudanças no rascunho que ainda não estão no ar.
          </p>
        ) : null}
        {error ? <p className="portal-error">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className="publish-controls">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="portal-hint">{statusLabel}</p>
        {isLive ? (
          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--portal-sage)] underline-offset-4 hover:underline"
          >
            <span>Abrir site público</span>
            <IconExternalLink size={13} />
          </a>
        ) : null}
      </div>

      {needsRepublish ? (
        <div className="publish-pending-banner" role="status">
          <IconAlertCircle size={17} className="shrink-0 mt-0.5 text-[var(--portal-gold-deep)]" />
          <div>
            <strong>Alterações pendentes no rascunho.</strong> Textos, Google,
            blog ou perfil mudaram desde a última publicação. Clique em{" "}
            <em>Republicar agora</em> para atualizar o site no ar.
          </div>
        </div>
      ) : null}

      {isLive && !hasPendingChanges ? (
        <div
          className="publish-pending-banner publish-pending-banner-ok"
          role="status"
        >
          <IconCheckCircle size={17} className="shrink-0 mt-0.5" />
          <div>
            <strong>Site sincronizado no ar.</strong> Os visitantes já veem a
            versão mais recente do rascunho.
          </div>
        </div>
      ) : null}

      {!isLive ? (
        <div
          className="publish-pending-banner publish-pending-banner-info"
          role="status"
        >
          <IconGlobe size={17} className="shrink-0 mt-0.5 text-[var(--portal-muted)]" />
          <div>
            <strong>Site em rascunho.</strong> Publique para gerar o snapshot
            público e tornar a página acessível.
          </div>
        </div>
      ) : null}

      <div className="publish-controls-actions">
        {publishButton}
        {isLive ? (
          <form action={unpublishAction} onSubmit={confirmUnpublish}>
            <button
              type="submit"
              disabled={pending}
              className="portal-btn portal-btn-danger"
            >
              {unpublishPending ? "Despublicando…" : "Despublicar"}
            </button>
          </form>
        ) : null}
      </div>

      {error ? <p className="portal-error">{error}</p> : null}
    </div>
  );
}
