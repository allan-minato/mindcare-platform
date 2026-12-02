"use client";

import { useEffect, useState } from "react";

/**
 * Chegada no editor logo depois de aplicar a proposta da IA: confirma o que
 * entrou no site e diz o próximo passo. Some do endereço para não repetir.
 */
export function AppliedBanner({ count }: { count: number }) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.has("aplicado")) {
      url.searchParams.delete("aplicado");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  if (!open) return null;

  return (
    <div className="applied-banner" role="status">
      <span className="applied-banner-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="40" height="40">
          <circle className="applied-banner-ring" cx="20" cy="20" r="18" />
          <path className="applied-banner-check" d="M12.5 20.5 17.5 25.5 27.5 14.5" />
        </svg>
      </span>
      <div className="applied-banner-text">
        <strong>
          Pronto! {count > 0 ? `${count} ${count === 1 ? "parte entrou" : "partes entraram"}` : "O texto entrou"} no seu site.
        </strong>
        <span>
          Agora é com você: leia cada seção e ajuste o que quiser. A prévia ao
          lado mostra como fica. Quando estiver tudo certo, a equipe MindCare
          publica.
        </span>
      </div>
      <button
        type="button"
        className="applied-banner-close"
        aria-label="Fechar aviso"
        onClick={() => setOpen(false)}
      >
        ×
      </button>
    </div>
  );
}
