"use server";

import { revalidatePath } from "next/cache";

import { requireSiteEditor } from "@/lib/auth/site-access";
import { applyDirectionToSite } from "@/lib/sites/apply-direction";
import { isTemplateKey } from "@/lib/templates/registry";
import { createClient } from "@/lib/supabase/server";

export type SwitchDirectionState = { error?: string; appliedId?: string };

/** Troca a direção sem sair do Visual: a tela recarrega já com ela. */
export async function switchDirectionOnboarding(
  siteId: string,
  _state: SwitchDirectionState,
  formData: FormData,
): Promise<SwitchDirectionState> {
  await requireSiteEditor(siteId);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(formData.get("direction") ?? "{}")) as Record<string, unknown>;
  } catch {
    return { error: "Escolha uma das direções." };
  }
  const result = await applyDirectionToSite(siteId, raw);
  if (result.error) return { error: result.error };

  revalidatePath(`/app/sites/${siteId}`, "layout");
  revalidatePath("/app/onboarding/visual");
  revalidatePath(`/preview/${siteId}`);
  return { appliedId: typeof raw.id === "string" ? raw.id : undefined };
}

/**
 * Escolha só do modelo, sem direção: o site fica com o visual original do
 * modelo (cores e fontes dele). Logo e textos ficam; o resto se ajusta abaixo.
 */
export async function switchTemplateOnboarding(
  siteId: string,
  _state: SwitchDirectionState,
  formData: FormData,
): Promise<SwitchDirectionState> {
  await requireSiteEditor(siteId);
  const templateKey = String(formData.get("template_key") ?? "");
  if (!isTemplateKey(templateKey)) return { error: "Escolha um dos modelos." };

  const supabase = await createClient();
  const { data: site } = await supabase
    .from("sites")
    .select("template_key, theme")
    .eq("id", siteId)
    .maybeSingle();
  if (!site) return { error: "Site não encontrado." };

  if (site.template_key !== templateKey) {
    const { error } = await supabase.rpc("set_my_site_template", {
      p_site_id: siteId,
      p_template_key: templateKey,
    });
    if (error) {
      return {
        error: /publicado/i.test(error.message)
          ? "Depois da primeira publicação, peça a troca de modelo à equipe MindCare."
          : "Não foi possível trocar o modelo agora. Tente de novo.",
      };
    }
  }

  // Cores e fontes de outro modelo não servem neste: volta ao original dele.
  const theme =
    site.theme && typeof site.theme === "object" && !Array.isArray(site.theme)
      ? (site.theme as Record<string, unknown>)
      : {};
  const { error: themeError } = await supabase
    .from("sites")
    .update({ theme: { logo_url: theme.logo_url ?? null, logo_display: theme.logo_display ?? null } })
    .eq("id", siteId);
  if (themeError) return { error: "Não foi possível ajustar as cores do modelo. Tente de novo." };

  revalidatePath(`/app/sites/${siteId}`, "layout");
  revalidatePath("/app/onboarding/visual");
  revalidatePath(`/preview/${siteId}`);
  return { appliedId: `modelo:${templateKey}:${Date.now()}` };
}
