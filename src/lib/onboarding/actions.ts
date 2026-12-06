"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireProfessionalProfile } from "@/lib/auth/professional";
import type { OnboardingProgress } from "@/lib/professionals/schema";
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
  redirect(nextPath);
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
