import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { OnboardingShell } from "@/components/portal/onboarding-shell";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { resolveOnboardingState } from "@/lib/onboarding/state";
import { getMyProfessional } from "@/lib/professionals/queries";

export const instant = false;

export default async function OnboardingLayout({
  children,
}: {
  children: ReactNode;
}) {
  const profile = await requireProfessionalProfile();
  const professional = await getMyProfessional();
  const state = await resolveOnboardingState(professional);

  if (state.status === "done") {
    redirect("/app");
  }

  return (
    <OnboardingShell
      userName={profile.fullName}
      currentStep={state.step}
      currentPath={state.path}
      skippedAi={Boolean(state.progress.manual)}
    >
      {children}
    </OnboardingShell>
  );
}
