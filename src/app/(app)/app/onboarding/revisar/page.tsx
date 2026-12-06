import { redirect } from "next/navigation";

import { listRecentRuns } from "@/lib/ai-content";
import { loadOnboardingSite } from "@/lib/onboarding/load";

export const instant = false;

/** Sem runId: manda para a proposta pronta ou de volta à IA. */
export default async function OnboardingRevisarIndexPage() {
  const { site } = await loadOnboardingSite(["revisar", "ia"]);
  const runs = await listRecentRuns(site.id, 10);
  const ready = runs.find(
    (run) =>
      run.action === "generate" &&
      (run.status === "completed" || run.status === "completed_with_gaps") &&
      run.canonical_package,
  );
  if (ready) {
    redirect(`/app/onboarding/revisar/${ready.id}`);
  }
  redirect("/app/onboarding/ia");
}