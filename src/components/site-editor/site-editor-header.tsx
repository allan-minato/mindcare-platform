import Link from "next/link";
import type { ReactNode } from "react";

import { IconArrowLeft } from "@/components/portal/icons";

type SiteEditorHeaderProps = {
  /** Opcional: dentro do site o menu lateral já tem o voltar. */
  backHref?: string;
  backLabel?: string;
  title: string;
  /** Linha de contexto: slug, template, profissional. */
  meta?: ReactNode;
  status?: ReactNode;
  /** Ações principais (publicar, prévia), numa linha só. */
  actions?: ReactNode;
  /** Nota curta abaixo das ações (ex.: quem publica no portal). */
  note?: ReactNode;
};

/**
 * Cabeçalho compacto das telas de trabalho do site: libera espaço vertical
 * para o conteúdo e deixa status + ação principal sempre à vista.
 */
export function SiteEditorHeader({
  backHref,
  backLabel,
  title,
  meta,
  status,
  actions,
  note,
}: SiteEditorHeaderProps) {
  return (
    <header className="site-editor-header">
      {backHref ? (
        <Link href={backHref} className="site-editor-back">
          <IconArrowLeft size={14} />
          <span>{backLabel ?? "Voltar"}</span>
        </Link>
      ) : null}
      <div className="site-editor-heading">
        <h1 className="site-editor-title" title={title}>
          {title}
        </h1>
        {status ? <div className="site-editor-status">{status}</div> : null}
      </div>
      {meta ? <p className="site-editor-meta">{meta}</p> : null}
      {actions ? <div className="site-editor-actions">{actions}</div> : null}
      {note ? <div className="site-editor-note">{note}</div> : null}
    </header>
  );
}
