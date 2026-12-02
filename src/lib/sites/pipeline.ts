import "server-only";

import { aiDocumentTypes } from "@/lib/ai-content/constants";
import type { SiteListItem } from "@/lib/sites/schema";
import { createClient } from "@/lib/supabase/server";

/**
 * Etapa de cada site no fluxo PDFs → IA → revisão → publicação, calculada a
 * partir de dados reais (documentos extraídos, gerações e publicação).
 */
export const pipelineStages = [
  "documents",
  "generate",
  "review",
  "publish",
  "live",
] as const;
export type PipelineStage = (typeof pipelineStages)[number];

export const PIPELINE_STAGE_META: Record<
  PipelineStage,
  { label: string; hint: string; action: string; path: (siteId: string) => string }
> = {
  documents: {
    label: "Aguardando PDFs",
    hint: "Faltam documentos da mentoria",
    action: "Enviar PDFs",
    path: (id) => `/admin/sites/${id}?vista=ia`,
  },
  generate: {
    label: "Pronto para gerar",
    hint: "3 PDFs prontos, falta gerar",
    action: "Gerar com IA",
    path: (id) => `/admin/sites/${id}?vista=ia`,
  },
  review: {
    label: "Em revisão",
    hint: "Proposta da IA aguardando revisão",
    action: "Revisar proposta",
    path: (id) => `/admin/sites/${id}?vista=ia`,
  },
  publish: {
    label: "Pronto para publicar",
    hint: "Conteúdo aplicado, ainda em rascunho",
    action: "Publicar",
    path: (id) => `/admin/sites/${id}`,
  },
  live: {
    label: "No ar",
    hint: "Publicado",
    action: "Abrir editor",
    path: (id) => `/admin/sites/${id}`,
  },
};

export type PipelineSite = SiteListItem & { stage: PipelineStage };

type RunRow = {
  site_id: string;
  field_decisions: Record<string, { status?: string } | undefined> | null;
};

export async function buildSitePipeline(
  sites: SiteListItem[],
): Promise<PipelineSite[]> {
  if (sites.length === 0) {
    return [];
  }
  const siteIds = sites.map((site) => site.id);
  const supabase = await createClient();

  const [documentsResult, runsResult] = await Promise.all([
    supabase
      .from("site_ai_documents")
      .select("site_id, document_type")
      .eq("status", "extracted")
      .in("site_id", siteIds),
    supabase
      .from("content_generation_runs")
      .select("site_id, field_decisions")
      .in("status", ["completed", "completed_with_gaps"])
      .in("site_id", siteIds),
  ]);

  const documentTypesBySite = new Map<string, Set<string>>();
  for (const row of (documentsResult.data ?? []) as Array<{
    site_id: string;
    document_type: string;
  }>) {
    const types = documentTypesBySite.get(row.site_id) ?? new Set<string>();
    types.add(row.document_type);
    documentTypesBySite.set(row.site_id, types);
  }

  const generated = new Set<string>();
  const applied = new Set<string>();
  for (const row of (runsResult.data ?? []) as RunRow[]) {
    generated.add(row.site_id);
    const decisions = Object.values(row.field_decisions ?? {});
    if (decisions.some((decision) => decision?.status === "applied")) {
      applied.add(row.site_id);
    }
  }

  return sites.map((site) => {
    let stage: PipelineStage;
    if (site.live_publication_id) {
      stage = "live";
    } else if (applied.has(site.id)) {
      stage = "publish";
    } else if (generated.has(site.id)) {
      stage = "review";
    } else if (
      (documentTypesBySite.get(site.id)?.size ?? 0) >= aiDocumentTypes.length
    ) {
      stage = "generate";
    } else {
      stage = "documents";
    }
    return { ...site, stage };
  });
}
