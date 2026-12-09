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
  /** Card "Enviar para publicação" no menu (só no portal do profissional). */
  publish?: SitePublishSummary;
  /** Cartão do site no menu: cor da marca, foto/logo e endereço. */
  accent?: string;
  imageUrl?: string | null;
  address?: string;
};

/** Em que pé está a publicação do site, já pronto para desenhar. */
export type SitePublishSummary = {
  state: "draft" | "pending" | "in_progress" | "awaiting_approval" | "approved" | "live";
  /** Itens essenciais do checklist já prontos / total. */
  essentialsDone: number;
  essentialsTotal: number;
  href: string;
  /** Itens essenciais que faltam, com o lugar de resolver cada um. */
  missing: Array<{ key: string; label: string; href: string }>;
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
  // Objeto novo a cada render: compara pelo conteúdo.
  const publishKey = site.publish ? JSON.stringify(site.publish) : "";
  const { accent, address } = site;
  const imageUrl = site.imageUrl ?? null;

  useEffect(() => {
    if (!setSite) {
      return;
    }
    const publish = publishKey ? (JSON.parse(publishKey) as SitePublishSummary) : undefined;
    setSite({
      id, name, isLive, basePath, backHref, backLabel, showDomains, showPreview, publish,
      accent, imageUrl, address,
    });
    return () => setSite(null);
  }, [
    setSite, id, name, isLive, basePath, backHref, backLabel, showDomains, showPreview,
    publishKey, accent, imageUrl, address,
  ]);

  return null;
}
