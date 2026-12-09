"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireProfessionalProfile } from "@/lib/auth/professional";
import type { OnboardingProgress } from "@/lib/professionals/schema";
import { prepareVisualStep } from "@/lib/onboarding/visual-start";
import { createClient } from "@/lib/supabase/server";

async function mergeProgress(
  professionalId: string,
  patch: OnboardingProgress,
) {
  const supabase = await createClient();
  const { data: current } = await supabase
    .from("professionals")
    .select("onboarding_progress")
    .eq("id", professionalId)
    .maybeSingle();

  const existing =
    current?.onboarding_progress &&
    typeof current.onboarding_progress === "object" &&
    !Array.isArray(current.onboarding_progress)
      ? (current.onboarding_progress as OnboardingProgress)
      : {};

  const next = { ...existing, ...patch };
  const { error } = await supabase
    .from("professionals")
    .update({ onboarding_progress: next })
    .eq("id", professionalId);

  if (error) {
    throw new Error("Não foi possível atualizar o progresso do onboarding.");
  }
}

export async function markOnboardingProgress(
  patch: OnboardingProgress,
  nextPath: string,
  _formData?: FormData,
) {
  void _formData;
  const profile = await requireProfessionalProfile();
  await mergeProgress(profile.professionalId, patch);
  revalidatePath("/app", "layout");
  // Só destinos dentro do onboarding (a ação pode ser chamada com qualquer argumento).
  redirect(nextPath.startsWith("/app/onboarding/") ? nextPath : "/app/onboarding");
}

/**
 * "Vou escrever eu mesmo(a)": cria o site se ainda não existir e pula a IA.
 * Os PDFs continuam disponíveis depois, no portal.
 */
export async function startWithoutDocuments(_formData?: FormData) {
  void _formData;
  const profile = await requireProfessionalProfile();
  const supabase = await createClient();
  const { data: sites } = await supabase
    .from("sites")
    .select("id")
    .eq("professional_id", profile.professionalId)
    .limit(1);
  if (!sites || sites.length === 0) {
    const { error } = await supabase.rpc("create_my_site");
    if (error) {
      throw new Error("Não foi possível começar o site agora. Tente de novo em instantes.");
    }
  }
  await mergeProgress(profile.professionalId, { manual: true });
  const { data: site } = await supabase
    .from("sites")
    .select("id")
    .eq("professional_id", profile.professionalId)
    .limit(1)
    .maybeSingle();
  if (site) await prepareVisualStep(site.id);
  revalidatePath("/app", "layout");
  redirect("/app/onboarding/visual");
}

export async function completeOnboardingAndGoHome(_formData?: FormData) {
  void _formData;
  const profile = await requireProfessionalProfile();
  const supabase = await createClient();
  const { error } = await supabase
    .from("professionals")
    .update({
      onboarding_completed_at: new Date().toISOString(),
      onboarding_progress: {
        model: true,
        texts: true,
        visual: true,
        seo: true,
        publish: true,
      },
    })
    .eq("id", profile.professionalId);

  if (error) {
    throw new Error("Não foi possível concluir o onboarding.");
  }

  revalidatePath("/app", "layout");
  redirect("/app");
}

export async function markOnboardingProgressOnly(patch: OnboardingProgress) {
  const profile = await requireProfessionalProfile();
  await mergeProgress(profile.professionalId, patch);
  revalidatePath("/app", "layout");
}
