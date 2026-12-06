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
import { getLatestPublicationRequest } from "@/lib/sites/publication-request";
import { listMySites, getSite } from "@/lib/sites/queries";
import type { SiteListItem } from "@/lib/sites/schema";
import { parseSiteTheme } from "@/lib/sites/theme";
import { siteSeoFromRecord } from "@/lib/sites/seo";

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

function hasVisualIdentity(theme: unknown): boolean {
  const parsed = parseSiteTheme(theme);
  return Boolean(parsed.palette || parsed.logo_url || parsed.font_pair);
}

function hasSeoMinimum(seo: unknown): boolean {
  const source =
    seo && typeof seo === "object" && !Array.isArray(seo)
      ? (seo as Record<string, unknown>)
      : null;
  const record = siteSeoFromRecord(source);
  return Boolean(record.title?.trim() && record.description?.trim());
}

export async function resolveOnboardingState(
  professional: Professional | null,
): Promise<OnboardingState> {
  if (!professional) {
    return {
      status: "active",
      step: "cadastro",
      path: "/app/onboarding/cadastro",
      siteId: null,
      index: 0,
      progress: {},
    };
  }

  if (professional.onboarding_completed_at) {
    return { status: "done" };
  }

  const progress = professional.onboarding_progress ?? {};

  if (!isProfileSetupComplete(professional)) {
    return {
      status: "active",
      step: "cadastro",
      path: "/app/onboarding/cadastro",
      siteId: null,
      index: 0,
      progress,
    };
  }

  const sites = await listMySites(professional.id);
  const primary = pickPrimarySite(sites);
  if (!primary) {
    return {
      status: "active",
      step: "comecar",
      path: "/app/onboarding/comecar",
      siteId: null,
      index: 1,
      progress,
    };
  }

  const siteId = primary.id;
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
      return {
        status: "active",
        step: "revisar",
        path: stepPath("revisar", siteId, readyRun.id),
        siteId,
        index: 3,
        progress,
      };
    }
    return {
      status: "active",
      step: "ia",
      path: "/app/onboarding/ia",
      siteId,
      index: 2,
      progress,
    };
  }

  if (!progress.model) {
    return {
      status: "active",
      step: "modelo",
      path: "/app/onboarding/modelo",
      siteId,
      index: 4,
      progress,
    };
  }

  if (!progress.texts) {
    return {
      status: "active",
      step: "textos",
      path: "/app/onboarding/textos",
      siteId,
      index: 5,
      progress,
    };
  }

  const site = await getSite(siteId);
  if (!progress.visual) {
    if (!hasVisualIdentity(site?.theme)) {
      return {
        status: "active",
        step: "visual",
        path: "/app/onboarding/visual",
        siteId,
        index: 6,
        progress,
      };
    }
  }

  if (!progress.seo) {
    if (!hasSeoMinimum(site?.seo)) {
      return {
        status: "active",
        step: "seo",
        path: "/app/onboarding/seo",
        siteId,
        index: 7,
        progress,
      };
    }
  }

  const latestRequest = await getLatestPublicationRequest(siteId);
  if (!latestRequest) {
    return {
      status: "active",
      step: "publicar",
      path: "/app/onboarding/publicar",
      siteId,
      index: 8,
      progress,
    };
  }

  return {
    status: "active",
    step: "publicar",
    path: "/app/onboarding/publicar",
    siteId,
    index: 8,
    progress,
  };
}

function pickPrimarySite(sites: SiteListItem[]) {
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
