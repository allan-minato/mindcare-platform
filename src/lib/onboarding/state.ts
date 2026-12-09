import "server-only";

import { redirect } from "next/navigation";

import { hasAppliedGeneration, listRecentRuns } from "@/lib/ai-content";
import {
  ONBOARDING_STEPS,
  onboardingStepIndex,
  type OnboardingStepKey,
} from "@/lib/onboarding/steps";
import {
  isProfileSetupComplete,
  type OnboardingProgress,
  type Professional,
} from "@/lib/professionals/schema";
import { listMySites } from "@/lib/sites/queries";
import type { SiteListItem } from "@/lib/sites/schema";

export {
  ONBOARDING_STEPS,
  isOnboardingPath,
  onboardingStepIndex,
  type OnboardingStepKey,
} from "@/lib/onboarding/steps";

export type OnboardingState =
  | { status: "done" }
  | {
      status: "active";
      step: OnboardingStepKey;
      path: string;
      siteId: string | null;
      index: number;
      progress: OnboardingProgress;
    };

function stepPath(key: OnboardingStepKey, _siteId?: string | null, runId?: string | null) {
  if (key === "revisar" && runId) {
    return `/app/onboarding/revisar/${runId}`;
  }
  const base = ONBOARDING_STEPS.find((step) => step.key === key)?.path;
  return base ?? "/app/onboarding/cadastro";
}

function activeStep(
  step: OnboardingStepKey,
  siteId: string | null,
  progress: OnboardingProgress,
  path?: string,
): OnboardingState {
  return {
    status: "active",
    step,
    path: path ?? stepPath(step),
    siteId,
    index: onboardingStepIndex(step),
    progress,
  };
}

/**
 * Em que passo o profissional está, calculado pelos dados reais.
 * Ordem: dados → (começar) → documentos/IA (ou escrever sem PDFs) →
 * visual → textos → Google → blog → enviar.
 */
export async function resolveOnboardingState(
  professional: Professional | null,
): Promise<OnboardingState> {
  if (!professional) {
    return activeStep("cadastro", null, {});
  }

  if (professional.onboarding_completed_at) {
    return { status: "done" };
  }

  const progress = professional.onboarding_progress ?? {};

  if (!isProfileSetupComplete(professional)) {
    return activeStep("cadastro", null, progress);
  }

  const sites = await listMySites(professional.id);
  const primary = pickPrimarySite(sites);
  if (!primary) {
    return activeStep("comecar", null, progress);
  }

  const siteId = primary.id;
  // Quem escolheu escrever sem os PDFs pula a IA (pode voltar a ela depois).
  if (!progress.manual) {
    const applied = await hasAppliedGeneration(siteId);
    if (!applied) {
      const runs = await listRecentRuns(siteId, 10);
      const readyRun = runs.find(
        (run) =>
          run.action === "generate" &&
          (run.status === "completed" || run.status === "completed_with_gaps") &&
          run.canonical_package,
      );
      if (readyRun) {
        return activeStep("revisar", siteId, progress, stepPath("revisar", siteId, readyRun.id));
      }
      return activeStep("ia", siteId, progress);
    }
  }

  // O Visual reúne as direções prontas (a recomendada já vem aplicada ao
  // chegar) e o ajuste fino. A tela de Modelo só abre pelo link "Ver todos
  // os modelos". O passo só conta como feito quando a pessoa passa por ele.
  if (!progress.visual) {
    return activeStep("visual", siteId, progress);
  }

  if (!progress.texts) {
    return activeStep("textos", siteId, progress);
  }

  // Idem: a IA pode já ter preenchido título e descrição. O passo só conta
  // como feito quando o profissional passa por ele.
  if (!progress.seo) {
    return activeStep("seo", siteId, progress);
  }

  // Página do blog (título, imagem e apresentação). Os artigos ficam para depois.
  if (!progress.blog) {
    return activeStep("blog", siteId, progress);
  }

  return activeStep("publicar", siteId, progress);
}

/** O site do profissional no portal: o que está no ar primeiro. */
export function pickPrimarySite(sites: SiteListItem[]) {
  return (
    [...sites].sort(
      (a, b) =>
        Number(Boolean(b.live_publication_id)) -
        Number(Boolean(a.live_publication_id)),
    )[0] ?? null
  );
}

/** Redireciona se a página atual for um passo futuro; permite voltar. */
export function assertOnboardingStep(
  state: OnboardingState,
  allowed: OnboardingStepKey | OnboardingStepKey[],
) {
  if (state.status === "done") {
    redirect("/app");
  }
  const allowedKeys = Array.isArray(allowed) ? allowed : [allowed];
  if (allowedKeys.includes(state.step)) {
    return state;
  }

  const pageIndex = Math.min(
    ...allowedKeys.map((key) => onboardingStepIndex(key)),
  );
  if (pageIndex >= 0 && pageIndex < state.index) {
    return state;
  }

  redirect(state.path);
}

export function onboardingHrefForStep(
  key: OnboardingStepKey,
  state: Extract<OnboardingState, { status: "active" }>,
) {
  if (key === "revisar") {
    return state.path.includes("/revisar/")
      ? state.path
      : "/app/onboarding/revisar";
  }
  return ONBOARDING_STEPS.find((step) => step.key === key)?.path ?? state.path;
}
