"use client";

import {
  createContext,
  useContext,
  useEffect,
  type ReactNode,
} from "react";

/**
 * Contexto do site aberto: quando o usuário entra num site, o menu lateral
 * troca para as áreas daquele site (padrão de "projeto" de Vercel/Supabase),
 * em vez de empilhar abas, trilha e links de voltar.
 */
export type SiteNavSummary = {
  id: string;
  name: string;
  isLive: boolean;
  basePath: "/admin" | "/app";
  backHref: string;
  backLabel: string;
  showDomains: boolean;
  /** Mostrar "Ver prévia do site" (escondido enquanto o rascunho está vazio). */
  showPreview?: boolean;
};

type SiteNavContextValue = {
  site: SiteNavSummary | null;
  setSite: (site: SiteNavSummary | null) => void;
};

const SiteNavContext = createContext<SiteNavContextValue | null>(null);

export function SiteNavProvider({
  value,
  children,
}: {
  value: SiteNavContextValue;
  children: ReactNode;
}) {
  return (
    <SiteNavContext.Provider value={value}>{children}</SiteNavContext.Provider>
  );
}

/** Registra o site aberto enquanto o layout do site estiver montado. */
export function RegisterSiteNav({ site }: { site: SiteNavSummary }) {
  const context = useContext(SiteNavContext);
  const setSite = context?.setSite;
  const { id, name, isLive, basePath, backHref, backLabel, showDomains } = site;
  const showPreview = site.showPreview ?? true;

  useEffect(() => {
    if (!setSite) {
      return;
    }
    setSite({ id, name, isLive, basePath, backHref, backLabel, showDomains, showPreview });
    return () => setSite(null);
  }, [setSite, id, name, isLive, basePath, backHref, backLabel, showDomains, showPreview]);

  return null;
}
