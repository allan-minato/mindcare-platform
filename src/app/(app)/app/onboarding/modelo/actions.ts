"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { ChooseModelState } from "@/app/(app)/app/sites/[id]/modelo/actions";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { requireSiteEditor } from "@/lib/auth/site-access";
import { markOnboardingProgressOnly } from "@/lib/onboarding/actions";
import { applyDirectionToSite } from "@/lib/sites/apply-direction";
import { isTemplateKey } from "@/lib/templates/registry";
import { createClient } from "@/lib/supabase/server";

/** Salva o modelo e avança no onboarding. */
export async function chooseModelOnboarding(
  siteId: string,
  appliedCount: string,
  _state: ChooseModelState,
  formData: FormData,
): Promise<ChooseModelState> {
  await requireProfessionalProfile();
  const templateKey = String(formData.get("template_key") ?? "");
  const currentKey = String(formData.get("current_key") ?? "");
  if (!isTemplateKey(templateKey)) {
    return { error: "Escolha um dos modelos." };
  }

  if (templateKey !== currentKey) {
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_my_site_template", {
      p_site_id: siteId,
      p_template_key: templateKey,
    });
    if (error) {
      return {
        error: /publicado/i.test(error.message)
          ? "Depois da primeira publicação, peça a troca de modelo à equipe MindCare."
          : "Não foi possível salvar o modelo agora. Tente de novo.",
      };
    }
    revalidatePath(`/app/sites/${siteId}`, "layout");
  }

  await markOnboardingProgressOnly({ model: true });
  void appliedCount;
  redirect("/app/onboarding/textos");
}

/** Aplica direção pronta e avança no onboarding. */
export async function applyDirectionOnboarding(
  siteId: string,
  appliedCount: string,
  _state: ChooseModelState,
  formData: FormData,
): Promise<ChooseModelState> {
  await requireSiteEditor(siteId);
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(String(formData.get("direction") ?? "{}")) as Record<
      string,
      unknown
    >;
  } catch {
    return { error: "Escolha uma das direções." };
  }

  const result = await applyDirectionToSite(siteId, raw);
  if (result.error) return { error: result.error };

  revalidatePath(`/app/sites/${siteId}`, "layout");
  await markOnboardingProgressOnly({ model: true });
  void appliedCount;
  redirect("/app/onboarding/textos");
}
