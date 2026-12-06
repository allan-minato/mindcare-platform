import "server-only";

import { notFound, redirect } from "next/navigation";

import {
  assertOnboardingStep,
  resolveOnboardingState,
  type OnboardingStepKey,
} from "@/lib/onboarding/state";
import { getMyProfessional } from "@/lib/professionals/queries";
import { getSite } from "@/lib/sites/queries";
import type { SiteDetail } from "@/lib/sites/schema";

export async function loadOnboardingStep(step: OnboardingStepKey | OnboardingStepKey[]) {
  const professional = await getMyProfessional();
  if (!professional) notFound();
  const state = await resolveOnboardingState(professional);
  assertOnboardingStep(state, step);
  return { professional, state };
}

export async function loadOnboardingSite(
  step: OnboardingStepKey | OnboardingStepKey[],
): Promise<{
  professional: NonNullable<Awaited<ReturnType<typeof getMyProfessional>>>;
  state: Extract<Awaited<ReturnType<typeof resolveOnboardingState>>, { status: "active" }>;
  site: SiteDetail;
}> {
  const { professional, state } = await loadOnboardingStep(step);
  if (state.status !== "active" || !state.siteId) {
    redirect(state.status === "active" ? state.path : "/app");
  }
  const site = await getSite(state.siteId);
  if (!site || site.professional_id !== professional.id) {
    notFound();
  }
  return { professional, state, site };
}
