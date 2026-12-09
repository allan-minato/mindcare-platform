import "server-only";

import { createClient } from "@/lib/supabase/server";
import { layoutForNewPhoto } from "@/lib/sites/photo-layout";

/**
 * Fotos do site que a Identidade visual cuida: a da abertura e a do Sobre,
 * cada uma com o ponto de foco. Ficam onde sempre ficaram (no conteúdo e
 * nos ajustes da seção); esta é só outra porta para editar as duas juntas.
 */

export type SitePhotoInput = { imageUrl: string; focus: { x: number; y: number } | null };
export type SitePhotosInput = Partial<Record<"hero" | "about", SitePhotoInput>>;

const PHOTO_MODULES = ["hero", "about"] as const;

function validUrl(value: string): boolean {
  return value === "" || /^https:\/\//.test(value) || /^\/media\//.test(value);
}

function validFocus(value: unknown): { x: number; y: number } | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== "object") return undefined;
  const { x, y } = value as Record<string, unknown>;
  const ok = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 100;
  return ok(x) && ok(y) ? { x: Math.round(x as number), y: Math.round(y as number) } : undefined;
}

/** Lê e valida o JSON das fotos vindo do formulário. */
export function parseSitePhotos(raw: string): SitePhotosInput | { error: string } {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return { error: "Não foi possível ler as fotos." };
  }
  if (!data || typeof data !== "object") return { error: "Não foi possível ler as fotos." };
  const result: SitePhotosInput = {};
  for (const key of PHOTO_MODULES) {
    const entry = (data as Record<string, unknown>)[key];
    if (entry === undefined) continue;
    if (!entry || typeof entry !== "object") return { error: "Foto inválida." };
    const imageUrl = String((entry as Record<string, unknown>).imageUrl ?? "").trim();
    const focus = validFocus((entry as Record<string, unknown>).focus);
    if (!validUrl(imageUrl) || focus === undefined) {
      return { error: "A foto precisa ser enviada pelo campo de imagem." };
    }
    result[key] = { imageUrl, focus };
  }
  return result;
}

/** Grava as fotos nas seções da página inicial, sem mexer no resto do conteúdo. */
export async function saveSitePhotos(siteId: string, photos: SitePhotosInput): Promise<{ error?: string }> {
  const modules = PHOTO_MODULES.filter((key) => photos[key]);
  if (modules.length === 0) return {};
  const supabase = await createClient();
  const { data: page } = await supabase
    .from("site_pages")
    .select("id")
    .eq("site_id", siteId)
    .eq("path", "/")
    .maybeSingle();
  if (!page) return { error: "Página inicial do site não encontrada." };

  const { data: sections, error } = await supabase
    .from("site_sections")
    .select("id, module_key, content, settings")
    .eq("page_id", page.id)
    .in("module_key", modules);
  if (error) return { error: "Não foi possível salvar as fotos." };

  for (const section of sections ?? []) {
    const photo = photos[section.module_key as "hero" | "about"];
    if (!photo) continue;
    const previous = (section.content as Record<string, unknown> | null)?.image_url;
    const content = { ...((section.content as Record<string, unknown>) ?? {}), image_url: photo.imageUrl };
    const settings = { ...((section.settings as Record<string, unknown>) ?? {}) };
    if (photo.focus) settings.focus = photo.focus;
    else delete settings.focus;
    // Foto nova numa seção que esconde foto: passa para um formato com foto.
    const layout = layoutForNewPhoto(
      section.module_key as "hero" | "about",
      settings.layout,
      typeof previous === "string" ? previous : "",
      photo.imageUrl,
    );
    if (layout) settings.layout = layout;
    const { error: updateError } = await supabase
      .from("site_sections")
      .update({ content, settings })
      .eq("id", section.id)
      .eq("page_id", page.id);
    if (updateError) return { error: "Não foi possível salvar as fotos." };
  }
  return {};
}
