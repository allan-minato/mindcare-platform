import "server-only";

import { revalidatePath } from "next/cache";

import { requireProfessionalProfile } from "@/lib/auth/professional";
import type { OnboardingProgress } from "@/lib/professionals/schema";
import { createClient } from "@/lib/supabase/server";
import { applyRecommendedDirection } from "@/lib/templates/site-directions";

/**
 * Antes de abrir o Visual no onboarding: na primeira vez, aplica a direção
 * recomendada (modelo, cores, fontes e formatos), para o site já chegar com
 * uma combinação própria. Se falhar, o Visual abre com o padrão do modelo e
 * a pessoa escolhe uma direção ali mesmo. Quem chama confere o acesso ao site.
 */
export async function prepareVisualStep(siteId: string) {
  const profile = await requireProfessionalProfile();
  const supabase = await createClient();
  const { data } = await supabase
    .from("professionals")
    .select("onboarding_progress")
    .eq("id", profile.professionalId)
    .maybeSingle();
  const progress =
    data?.onboarding_progress &&
    typeof data.onboarding_progress === "object" &&
    !Array.isArray(data.onboarding_progress)
      ? (data.onboarding_progress as OnboardingProgress)
      : {};
  if (progress.model) return;

  await applyRecommendedDirection(siteId);
  await supabase
    .from("professionals")
    .update({ onboarding_progress: { ...progress, model: true } })
    .eq("id", profile.professionalId);
  revalidatePath("/app", "layout");
}
