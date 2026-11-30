import Link from "next/link";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { IconAlertCircle, IconSparkles } from "@/components/portal/icons";
import { friendlyAiError } from "@/lib/ai-content/errors";

type AiRunFailedProps = {
  /** Mensagem técnica gravada na execução (pode estar em inglês). */
  errorMessage?: string | null;
  /** Estúdio de IA do site, para tentar de novo. */
  studioHref: string;
};

/**
 * Tela de geração que falhou: explica em português o que aconteceu e o que
 * fazer, com o erro técnico recolhido para quem precisar diagnosticar.
 */
export function AiRunFailed({ errorMessage, studioHref }: AiRunFailedProps) {
  const friendly = friendlyAiError(errorMessage);

  return (
    <PortalPage>
      <PortalPageHeader
        compact
        backHref={studioHref}
        backLabel="Estúdio de IA"
        title="Geração não concluída"
      />
      <div className="ai-run-failed" role="alert">
        <span className="ai-run-failed-icon" aria-hidden="true">
          <IconAlertCircle size={20} />
        </span>
        <div className="ai-run-failed-body">
          <p className="ai-run-failed-title">{friendly.title}</p>
          <p className="ai-run-failed-desc">{friendly.description}</p>
          <div className="ai-run-failed-actions">
            <Link href={studioHref} className="portal-btn portal-btn-primary">
              <IconSparkles size={15} />
              <span>Voltar e gerar de novo</span>
            </Link>
          </div>
          {errorMessage ? (
            <details className="ai-run-failed-details">
              <summary>Detalhe técnico</summary>
              <code>{errorMessage}</code>
            </details>
          ) : null}
        </div>
      </div>
    </PortalPage>
  );
}
