import type { PublishChecklist } from "@/lib/sites/publication-request";

/**
 * Os itens do checklist apontam para o portal (/app/sites/..., /app/profile).
 * Durante o onboarding essas páginas estão fechadas, então cada link vira o
 * passo equivalente do próprio onboarding, abrindo o campo certo quando dá.
 */
export function onboardingHref(href: string): string {
  const url = new URL(href, "http://x");
  const path = url.pathname;
  if (path.startsWith("/app/profile")) {
    const campo = url.searchParams.get("campo");
    return `/app/onboarding/cadastro${campo ? `?campo=${encodeURIComponent(campo)}` : ""}`;
  }
  const site = path.match(/^\/app\/sites\/[^/]+(\/[^/]+)?/);
  if (site) {
    const area = site[1] ?? "";
    if (area === "/visual" || area === "/modelo") return `/app/onboarding/visual${url.hash}`;
    // Blog só existe no portal: no onboarding o item fica sem link.
    if (area === "/blog") return "";
    if (area === "/seo") return "/app/onboarding/seo";
    const query = new URLSearchParams();
    const abrir = url.searchParams.get("abrir");
    const campo = url.searchParams.get("campo");
    if (abrir) query.set("abrir", abrir);
    if (campo) query.set("campo", campo);
    const qs = query.toString();
    return `/app/onboarding/textos${qs ? `?${qs}` : ""}`;
  }
  return href.startsWith("/app/onboarding") ? href : "/app/onboarding";
}

/** Volta ao Enviar: o passo aberto pelo "Resolver" mostra o caminho de volta. */
export const RETURN_TO_SEND = "enviar";

function withReturn(href: string, label: string): string {
  const url = new URL(href, "http://x");
  url.searchParams.set("voltar", RETURN_TO_SEND);
  url.searchParams.set("item", label);
  return `${url.pathname}${url.search}${url.hash}`;
}

export function withOnboardingLinks(checklist: PublishChecklist): PublishChecklist {
  return {
    ...checklist,
    items: checklist.items.map((item) => {
      const href = onboardingHref(item.href);
      return href
        ? { ...item, href: withReturn(href, item.label) }
        : { ...item, href, hint: `${item.hint} Dá para escrever depois, no portal.` };
    }),
  };
}
