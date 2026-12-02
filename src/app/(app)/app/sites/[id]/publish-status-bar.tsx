import Link from "next/link";

import { IconArrowRight } from "@/components/portal/icons";
import { PUBLICATION_STATUS_META, type PublishSummary } from "@/lib/sites/publication-request";

/**
 * Faixa no topo das telas do site. No computador, o card do menu lateral já
 * mostra o rascunho e o "Enviar para publicação": a faixa fica só para o
 * que pede atenção (pedido em andamento, aprovação). No celular, onde o menu
 * fica escondido, ela aparece sempre (o CSS decide).
 */
export function PublishStatusBar({ summary, isLive }: { summary: PublishSummary; isLive: boolean }) {
  if (summary.state === "live") {
    return (
      <div className="publish-bar" data-state="live">
        <span className="publish-bar-dot" aria-hidden="true" />
        <span className="publish-bar-text">Seu site está no ar e atualizado</span>
      </div>
    );
  }

  if (summary.state === "draft") {
    return (
      <div className="publish-bar" data-state="draft">
        <span className="publish-bar-dot" aria-hidden="true" />
        <span className="publish-bar-text">
          {isLive ? "Há mudanças que ainda não estão no ar" : "Seu site ainda é um rascunho"}
        </span>
        <Link href={summary.href} className="publish-bar-btn">
          Enviar para publicação
          <IconArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const needsMe = summary.state === "awaiting_approval";
  return (
    <div className="publish-bar" data-state={needsMe ? "action" : "waiting"}>
      <span className="publish-bar-dot" aria-hidden="true" />
      <span className="publish-bar-text">{PUBLICATION_STATUS_META[summary.state].professional}</span>
      <Link href={summary.href} className={needsMe ? "publish-bar-btn" : "publish-bar-link"}>
        {needsMe ? "Revisar e aprovar" : "Ver pedido"}
        {needsMe ? <IconArrowRight size={14} /> : null}
      </Link>
    </div>
  );
}
