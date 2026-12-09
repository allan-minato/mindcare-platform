import Link from "next/link";

import { AiStudio } from "@/app/(admin)/admin/sites/ai-studio";
import { SegmentedLinks } from "@/components/portal/segmented-tabs";
import { hasAppliedGeneration } from "@/lib/ai-content";
import type { ContentPortal } from "@/lib/onboarding/portal";
import { createClient } from "@/lib/supabase/server";
import type { SiteDetail } from "@/lib/sites/schema";

/**
 * "Textos e seções" tem duas vistas: o editor de conteúdo e a parte de IA
 * (documentos da mentoria, gerar, revisar e aplicar). Enquanto nenhuma
 * proposta da IA foi aplicada, ela abre pela IA: os PDFs são o ponto de
 * partida esperado. Depois, abre pelo editor.
 */

export type HomeView = "conteudo" | "ia";

export async function resolveHomeView(
  siteId: string,
  requested: string | string[] | undefined,
): Promise<{ view: HomeView; setupPending: boolean }> {
  const setupPending = !(await hasAppliedGeneration(siteId));
  if (requested === "ia" || requested === "conteudo") {
    return { view: requested, setupPending };
  }
  return { view: setupPending ? "ia" : "conteudo", setupPending };
}

function contentHasText(content: unknown): boolean {
  return Object.values((content ?? {}) as Record<string, unknown>).some((value) =>
    typeof value === "string"
      ? value.trim().length > 0
      : Array.isArray(value)
        ? value.length > 0
        : false,
  );
}

/** O rascunho já tem algum texto (da IA aplicada ou escrito à mão)? */
export function siteHasDraftText(site: Pick<SiteDetail, "home_page">): boolean {
  return (site.home_page?.sections ?? []).some((section) => contentHasText(section.content));
}

/**
 * Vale mostrar "Ver prévia"? Só quando a prévia já mostra algo: o site está
 * no ar, uma proposta da IA foi aplicada ou alguma seção tem texto.
 */
export async function sitePreviewWorthShowing(siteId: string, isLive: boolean) {
  if (isLive) return true;
  if (await hasAppliedGeneration(siteId)) return true;
  const supabase = await createClient();
  const { data } = await supabase
    .from("site_sections")
    .select("content, site_pages!inner(site_id)")
    .eq("site_pages.site_id", siteId);
  return (data ?? []).some((row) => contentHasText(row.content));
}

export function homeViewHref(base: string, view: HomeView, secao?: string) {
  const params = new URLSearchParams({ vista: view });
  if (secao) {
    params.set("secao", secao);
  }
  return `${base}?${params.toString()}`;
}

export function HomeViewSwitch({
  base,
  view,
  setupPending,
}: {
  base: string;
  view: HomeView;
  setupPending: boolean;
}) {
  return (
    <div className="home-view-switch">
      <SegmentedLinks
        label="Partes de Textos e seções"
        options={[
          {
            href: homeViewHref(base, "conteudo"),
            label: "Editar textos",
            active: view === "conteudo",
          },
          {
            href: homeViewHref(base, "ia"),
            label: "IA e documentos",
            active: view === "ia",
            badge: setupPending ? "Comece aqui" : undefined,
          },
        ]}
      />
    </div>
  );
}

/** Vista de IA: passo a passo com os PDFs, proposta e marca. */
export function HomeAiView({
  site,
  portal,
  base,
  setupPending,
  withTeam = false,
}: {
  site: SiteDetail;
  portal: ContentPortal;
  base: string;
  setupPending: boolean;
  /** Pedido de publicação em andamento: a IA fica pausada. */
  withTeam?: boolean;
}) {
  return (
    <>
      {setupPending ? (
        <p className="home-setup-note">
          {portal === "admin"
            ? "O site começa pelos 3 documentos da mentoria do profissional: envie os documentos, gere a proposta e aplique. O profissional pode revisar e ajustar depois no portal dele."
            : "O site começa pelos 3 documentos da sua mentoria: a IA usa os documentos para escrever a primeira versão, e você revisa tudo antes de aplicar. Se preferir, a equipe MindCare pode enviar os documentos e gerar o site para você."}{" "}
          {portal === "onboarding" ? null : (
            <Link href={homeViewHref(base, "conteudo")}>Prefiro escrever sem os documentos</Link>
          )}
        </p>
      ) : null}
      <AiStudio
        siteId={site.id}
        portal={portal}
        publishedUpToDate={Boolean(site.live_publication_id) && !site.has_pending_changes}
        neverPublished={!site.live_publication_id && site.published_version == null}
        withTeam={withTeam}
      />
    </>
  );
}
