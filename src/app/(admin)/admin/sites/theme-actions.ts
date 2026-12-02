"use server";

import { revalidatePath } from "next/cache";

import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { requireSiteEditor } from "@/lib/auth/site-access";
import { parseSitePhotos, saveSitePhotos } from "@/lib/sites/site-photos";
import { mergeSiteTheme, parseSiteThemeForm } from "@/lib/sites/theme";
import {
  suggestThemeFromDocuments,
  type ThemeSuggestion,
} from "@/lib/sites/theme-suggestion";
import { isTemplateKey } from "@/lib/templates/registry";
import { createClient } from "@/lib/supabase/server";

export type ThemeActionState = {
  error?: string;
  saved?: boolean;
};

export async function updateSiteTheme(
  siteId: string,
  portal: "admin" | "app",
  _state: ThemeActionState,
  formData: FormData,
): Promise<ThemeActionState> {
  await requireSiteEditor(siteId);
  const parsed = parseSiteThemeForm(formData);
  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Revise a identidade visual.",
    };
  }

  const supabase = await createClient();
  const { data: site, error: siteError } = await supabase
    .from("sites")
    .select("theme, template_key")
    .eq("id", siteId)
    .maybeSingle();

  if (siteError || !site || !isTemplateKey(site.template_key)) {
    return { error: "Site não encontrado." };
  }

  const currentTheme =
    site.theme && typeof site.theme === "object" && !Array.isArray(site.theme)
      ? (site.theme as Record<string, unknown>)
      : {};

  const nextTheme = mergeSiteTheme(currentTheme, parsed.data, site.template_key);

  const { error } = await supabase
    .from("sites")
    .update({ theme: nextTheme })
    .eq("id", siteId);

  if (error) {
    return {
      error: "Não foi possível salvar a identidade visual. Tente novamente.",
    };
  }

  // Fotos da abertura e do Sobre (quando a tela mostra o bloco "Suas fotos").
  const photosRaw = formData.get("photos");
  if (typeof photosRaw === "string" && photosRaw.trim()) {
    const photos = parseSitePhotos(photosRaw);
    if ("error" in photos) return { error: String(photos.error) };
    const saved = await saveSitePhotos(siteId, photos);
    if (saved.error) return { error: saved.error };
  }

  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  revalidatePath(`${base}/${siteId}`);
  revalidatePath(`${base}/${siteId}/visual`);
  revalidatePath(`/preview/${siteId}`);
  return { saved: true };
}

export type ThemeSuggestionResult =
  | { ok: true; suggestion: ThemeSuggestion }
  | { ok: false; error: string };

/**
 * Sugere cores, fonte, formato e fundo lendo o Dossiê de Marca do site.
 * Não grava nada: a sugestão volta para o formulário e o profissional decide.
 */
export async function suggestSiteTheme(
  siteId: string,
): Promise<ThemeSuggestionResult> {
  await requireSiteEditor(siteId);
  const supabase = await createClient();
  const { data: site } = await supabase
    .from("sites")
    .select("template_key")
    .eq("id", siteId)
    .maybeSingle();

  if (!site || !isTemplateKey(site.template_key)) {
    return { ok: false, error: "Site não encontrado." };
  }

  const documents = await listActiveAiDocuments(siteId);
  return suggestThemeFromDocuments(site.template_key, documents);
}
