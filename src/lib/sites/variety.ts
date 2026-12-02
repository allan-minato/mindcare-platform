import "server-only";

import type { StyleUsageRow } from "@/lib/templates/directions";
import { createClient } from "@/lib/supabase/server";

/**
 * Leituras para manter os sites da plataforma diferentes entre si. As duas
 * passam por funções do banco que só o dono do site (ou a equipe) chama e
 * que nunca devolvem nome, id ou texto de outro profissional.
 * Se algo falhar, devolvem vazio: a página segue sem as sugestões.
 */

/** Escolhas de estilo dos outros sites ativos (sem identificação). */
export async function getStyleUsage(siteId: string): Promise<StyleUsageRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("site_style_usage", { p_site_id: siteId });
  if (error || !Array.isArray(data)) return [];
  return data as StyleUsageRow[];
}

/**
 * Faixa de semelhança, nunca o número exato: "alta" é quase igual a outro
 * site; "media" tem muitas palavras em comum. Sem a faixa (função antiga
 * do banco), vale "media".
 */
export type OverlapLevel = "alta" | "media";
export type TextOverlap = Record<string, Array<{ field: string; level: OverlapLevel }>>;

/** Campos do site parecidos demais com o mesmo campo de outro site, por `section_key`. */
export async function getTextOverlap(siteId: string): Promise<TextOverlap> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("site_text_overlap", { p_site_id: siteId });
  if (error || !Array.isArray(data)) return {};
  const result: TextOverlap = {};
  for (const row of data as Array<{ section_key?: unknown; field?: unknown; level?: unknown }>) {
    if (typeof row.section_key !== "string" || typeof row.field !== "string") continue;
    const level: OverlapLevel = row.level === "alta" ? "alta" : "media";
    result[row.section_key] = [...(result[row.section_key] ?? []), { field: row.field, level }];
  }
  return result;
}
