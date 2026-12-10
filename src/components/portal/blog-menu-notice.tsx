import Link from "next/link";

import { IconArrowRight } from "@/components/portal/icons";

/**
 * O Blog só entra no menu do site com pelo menos um artigo publicado
 * (rascunhos não aparecem). Este aviso deixa isso claro enquanto não há.
 */
export function BlogMenuNotice({
  publishedCount,
  draftCount,
  draftHref,
  newHref,
}: {
  publishedCount: number;
  draftCount: number;
  /** Abre o rascunho mais recente (sem ele, o aviso fica sem botão). */
  draftHref?: string;
  /** Escrever o primeiro artigo (sem ele, o aviso fica sem botão). */
  newHref?: string;
}) {
  if (publishedCount > 0) return null;
  const hasDraft = draftCount > 0;
  const href = hasDraft ? draftHref : newHref;
  return (
    <div className="mc-blog-menu-notice" role="status">
      <span className="mc-blog-menu-notice-dot" aria-hidden="true" />
      <div className="mc-blog-menu-notice-text">
        <strong>O Blog ainda não aparece no menu do site</strong>
        <span>
          {hasDraft
            ? `Você tem ${draftCount === 1 ? "1 artigo" : `${draftCount} artigos`} em rascunho. Rascunhos não aparecem no site: publique o primeiro artigo e o Blog entra no menu sozinho.`
            : "Ele entra no menu sozinho quando você publicar o primeiro artigo. Até lá, a página fica pronta só na prévia."}
        </span>
      </div>
      {href ? (
        <Link href={href} className="portal-btn portal-btn-primary portal-btn-sm">
          {hasDraft ? "Abrir rascunho" : "Escrever artigo"}
          <IconArrowRight size={14} />
        </Link>
      ) : null}
    </div>
  );
}
