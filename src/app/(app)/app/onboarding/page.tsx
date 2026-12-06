import { redirect } from "next/navigation";

import { resolveOnboardingState } from "@/lib/onboarding/state";
import { getMyProfessional } from "@/lib/professionals/queries";

export const instant = false;

export default async function OnboardingIndexPage() {
  const professional = await getMyProfessional();
  const state = await resolveOnboardingState(professional);
  if (state.status === "done") {
    redirect("/app");
  }
  redirect(state.path);
}