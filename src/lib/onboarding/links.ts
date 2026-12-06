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
    return "/app/onboarding/cadastro";
  }
  const site = path.match(/^\/app\/sites\/[^/]+(\/[^/]+)?/);
  if (site) {
    const area = site[1] ?? "";
    if (area === "/visual" || area === "/modelo") return "/app/onboarding/visual";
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

export function withOnboardingLinks(checklist: PublishChecklist): PublishChecklist {
  return {
    ...checklist,
    items: checklist.items.map((item) => ({ ...item, href: onboardingHref(item.href) })),
  };
}
