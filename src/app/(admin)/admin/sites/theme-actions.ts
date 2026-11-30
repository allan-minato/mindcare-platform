"use server";

import { revalidatePath } from "next/cache";

import { requireSiteEditor } from "@/lib/auth/site-access";
import { mergeSiteTheme, parseSiteThemeForm } from "@/lib/sites/theme";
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

  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  revalidatePath(`${base}/${siteId}`);
  revalidatePath(`${base}/${siteId}/visual`);
  revalidatePath(`/preview/${siteId}`);
  return { saved: true };
}
