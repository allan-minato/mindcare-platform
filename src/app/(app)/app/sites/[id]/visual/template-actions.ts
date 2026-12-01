"use server";

import { revalidatePath } from "next/cache";

import { requireProfessionalProfile } from "@/lib/auth/professional";
import { isTemplateKey } from "@/lib/templates/registry";
import { createClient } from "@/lib/supabase/server";

export type ChooseTemplateState = { error?: string; saved?: string };

/** O profissional escolhe o modelo enquanto o site nunca foi publicado. */
export async function chooseMyTemplate(
  siteId: string,
  _state: ChooseTemplateState,
  formData: FormData,
): Promise<ChooseTemplateState> {
  await requireProfessionalProfile();
  const templateKey = String(formData.get("template_key") ?? "");
  if (!isTemplateKey(templateKey)) {
    return { error: "Modelo inválido." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_my_site_template", {
    p_site_id: siteId,
    p_template_key: templateKey,
  });

  if (error) {
    if (/publicado/i.test(error.message)) {
      return { error: "Depois da primeira publicação, peça a troca de modelo à equipe MindCare." };
    }
    return { error: "Não foi possível trocar o modelo agora." };
  }

  revalidatePath(`/app/sites/${siteId}`, "layout");
  return { saved: templateKey };
}
