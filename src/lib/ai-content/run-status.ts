import type { ContentGenerationRun } from "@/lib/ai-content/types";

/**
 * Status de uma geração como o profissional entende. O banco só tem
 * queued/processing/completed/completed_with_gaps/failed; "aplicada" vem
 * das decisões gravadas ao aplicar, e "interrompida" de uma geração que
 * ficou em andamento além do tempo razoável (aba fechada, queda etc.).
 */

/** Uma geração normal leva ~1 min; depois disso, está parada. */
const STALE_AFTER_MS = 10 * 60 * 1000;

export type RunDisplayStatus = {
  label: string;
  live: boolean;
  pending: boolean;
  /** Já aplicada ao rascunho. */
  applied: boolean;
  /** Ainda dá para abrir a revisão. */
  reviewable: boolean;
};

export function lastAppliedAt(
  decisions: Record<string, { status: string; decided_at?: string }>,
): string | null {
  const dates = Object.values(decisions ?? {})
    .filter((decision) => decision.status === "applied" && decision.decided_at)
    .map((decision) => decision.decided_at as string)
    .sort();
  return dates.at(-1) ?? null;
}

export function formatShortDate(value: string): string {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function runDisplayStatus(
  run: Pick<ContentGenerationRun, "status" | "created_at" | "field_decisions">,
  now = Date.now(),
): RunDisplayStatus {
  if (run.status === "completed" || run.status === "completed_with_gaps") {
    const appliedAt = lastAppliedAt(run.field_decisions);
    if (appliedAt) {
      return {
        label: `Aplicada em ${formatShortDate(appliedAt)}`,
        live: true,
        pending: false,
        applied: true,
        reviewable: true,
      };
    }
    return {
      label: "Aguardando revisão",
      live: false,
      pending: true,
      applied: false,
      reviewable: true,
    };
  }
  if (run.status === "failed") {
    return { label: "Falhou", live: false, pending: false, applied: false, reviewable: false };
  }
  const startedMs = new Date(run.created_at).getTime();
  if (Number.isFinite(startedMs) && now - startedMs > STALE_AFTER_MS) {
    return {
      label: "Interrompida",
      live: false,
      pending: false,
      applied: false,
      reviewable: false,
    };
  }
  return { label: "Gerando…", live: false, pending: true, applied: false, reviewable: false };
}
