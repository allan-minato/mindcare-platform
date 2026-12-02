import "server-only";

import {
  BACKGROUND_TONES,
  THEME_PALETTES,
  fontPairKeys,
  mergeSiteTheme,
  parseSiteTheme,
  shapeKeys,
  type FontPairKey,
  type ShapeKey,
} from "@/lib/sites/theme";
import { DESIGN_DEFAULT } from "@/lib/templates/directions";
import { isTemplateKey } from "@/lib/templates/registry";
import { createClient } from "@/lib/supabase/server";
import { SECTION_LAYOUT_OPTIONS } from "@/modules/layouts";
import type { ModuleKey } from "@/modules/registry";

/**
 * Aplica uma direção pronta: modelo + identidade visual + formato das seções.
 * Valida tudo de novo no servidor e preserva o resto (logo, ponto de foco
 * das fotos e demais ajustes das seções). Quem chama confere o acesso.
 */
export async function applyDirectionToSite(
  siteId: string,
  raw: Record<string, unknown>,
): Promise<{ error?: string }> {
  const template = String(raw.template ?? "");
  if (!isTemplateKey(template)) return { error: "Escolha uma das direções." };
  const palette = String(raw.palette ?? "");
  const fontPair = String(raw.fontPair ?? "");
  const shape = String(raw.shape ?? "");
  const background = String(raw.background ?? "");
  if (
    !THEME_PALETTES[template].some((item) => item.key === palette) ||
    !fontPairKeys.some((key) => key === fontPair) ||
    !shapeKeys.some((key) => key === shape) ||
    !BACKGROUND_TONES[template].some((tone) => tone.key === background)
  ) {
    return { error: "Essa direção não é válida. Recarregue a página e tente de novo." };
  }

  const layoutsRaw =
    raw.layouts && typeof raw.layouts === "object" && !Array.isArray(raw.layouts)
      ? (raw.layouts as Record<string, unknown>)
      : {};
  const layouts = new Map<string, string>();
  for (const [module, value] of Object.entries(layoutsRaw)) {
    const options = SECTION_LAYOUT_OPTIONS[module as ModuleKey];
    if (!options || typeof value !== "string") continue;
    if (value === DESIGN_DEFAULT || options.some((option) => option.value === value)) {
      layouts.set(module, value);
    }
  }

  const supabase = await createClient();
  const { data: site } = await supabase
    .from("sites")
    .select("template_key, theme")
    .eq("id", siteId)
    .maybeSingle();
  if (!site) return { error: "Site não encontrado." };

  if (site.template_key !== template) {
    const { error } = await supabase.rpc("set_my_site_template", {
      p_site_id: siteId,
      p_template_key: template,
    });
    if (error) {
      return {
        error: /publicado/i.test(error.message)
          ? "Depois da primeira publicação, peça a troca de modelo à equipe MindCare."
          : "Não foi possível salvar o modelo agora. Tente de novo.",
      };
    }
  }

  const currentTheme =
    site.theme && typeof site.theme === "object" && !Array.isArray(site.theme)
      ? (site.theme as Record<string, unknown>)
      : {};
  const brand = parseSiteTheme(currentTheme);
  const nextTheme = mergeSiteTheme(
    currentTheme,
    {
      palette,
      accent: null,
      font_pair: fontPair as FontPairKey,
      logo_url: brand.logo_url,
      logo_display: brand.logo_display,
      shape: shape as ShapeKey,
      background,
    },
    template,
  );
  const { error: themeError } = await supabase.from("sites").update({ theme: nextTheme }).eq("id", siteId);
  if (themeError) return { error: "Não foi possível salvar as cores e fontes. Tente de novo." };

  if (layouts.size > 0) {
    const { data: page } = await supabase
      .from("site_pages")
      .select("id")
      .eq("site_id", siteId)
      .eq("path", "/")
      .maybeSingle();
    if (page) {
      const { data: sections } = await supabase
        .from("site_sections")
        .select("id, module_key, settings")
        .eq("page_id", page.id);
      for (const section of sections ?? []) {
        const layout = layouts.get(section.module_key);
        if (!layout) continue;
        const settings =
          section.settings && typeof section.settings === "object" && !Array.isArray(section.settings)
            ? { ...(section.settings as Record<string, unknown>) }
            : {};
        if (layout === DESIGN_DEFAULT) delete settings.layout;
        else settings.layout = layout;
        const { error } = await supabase
          .from("site_sections")
          .update({ settings })
          .eq("id", section.id)
          .eq("page_id", page.id);
        if (error) return { error: "Não foi possível salvar o formato das seções. Tente de novo." };
      }
    }
  }

  return {};
}
