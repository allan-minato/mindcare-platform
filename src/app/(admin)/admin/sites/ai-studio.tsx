import Link from "next/link";

import { AiDocumentsPanel } from "@/app/(admin)/admin/sites/ai-documents-panel";
import {
  AiImprovePanel,
  type ImproveSectionOption,
} from "@/app/(admin)/admin/sites/ai-improve-panel";
import { PortalSection, StatusChip } from "@/components/portal";
import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconSparkles,
} from "@/components/portal/icons";
import {
  MAX_GENERATION_RUNS_PER_SITE_PER_DAY,
  countRunsToday,
  documentsReadyForGenerate,
  listActiveAiDocuments,
  listRecentRuns,
  missingDocumentLabels,
  mapCanonicalToSiteDraft,
  runDisplayStatus,
  type CanonicalContentPackage,
  type ContentGenerationRun,
} from "@/lib/ai-content";
import { friendlyAiError } from "@/lib/ai-content/errors";
import {
  conceptWarnings,
  sensitiveCopyWarnings,
} from "@/lib/ai-content/identity-check";
import type { SiteSection } from "@/lib/sites/schema";
import { moduleLabel, type ModuleKey } from "@/modules/registry";

type AiStudioProps = {
  siteId: string;
  portal: "admin" | "app";
  /** Site no ar e sem mudanças esperando publicação. */
  publishedUpToDate: boolean;
  /** Seções do rascunho, para o refinamento mostrar o texto atual. */
  sections: SiteSection[];
  /** Seção já escolhida no refinamento (?secao= vindo do editor). */
  initialModule?: string;
};

/** Primeiros textos da seção, para a pessoa reconhecer o que vai refinar. */
function sectionPreview(content: Record<string, unknown>): string {
  const parts: string[] = [];
  for (const key of ["headline", "title", "support", "body", "note"]) {
    const value = content[key];
    if (typeof value === "string" && value.trim()) parts.push(value.trim());
  }
  for (const key of ["items", "pillars", "steps", "badges"]) {
    const value = content[key];
    if (Array.isArray(value)) {
      for (const item of value.slice(0, 4)) {
        if (typeof item === "string") parts.push(item);
        else if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          const label = obj.title ?? obj.question;
          if (typeof label === "string") parts.push(label);
        }
      }
    }
  }
  const text = parts.join(" · ");
  return text.length > 260 ? `${text.slice(0, 259).trimEnd()}…` : text;
}

/** Uma linha que resume a geração no histórico. */
function runSummary(run: ContentGenerationRun): string | null {
  if (run.status === "failed") {
    return friendlyAiError(run.error?.message).title;
  }
  if (run.action === "improve" && run.scope.level === "module") {
    return moduleLabel(run.scope.module_key as ModuleKey);
  }
  const pkg = run.canonical_package;
  if (!pkg) {
    return null;
  }
  const sectionCount = mapCanonicalToSiteDraft(pkg).sections.length;
  const warnings = conceptWarnings(pkg).length + sensitiveCopyWarnings(pkg).length;
  const missing = run.missing_fields.length;
  return [
    `${sectionCount} ${sectionCount === 1 ? "seção" : "seções"}`,
    warnings > 0 ? `${warnings} ${warnings === 1 ? "aviso" : "avisos"} para revisar` : "sem avisos",
    missing > 0 ? `${missing} ${missing === 1 ? "informação" : "informações"} fora dos PDFs` : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function actionLabel(action: string) {
  if (action === "generate") return "Geração completa do site";
  if (action === "improve") return "Refinamento de seção";
  return action;
}

type StepState = "done" | "current" | "todo";

function StudioSteps({
  steps,
}: {
  steps: Array<{ label: string; hint: string; state: StepState }>;
}) {
  return (
    <ol className="ai-steps" aria-label="Etapas do conteúdo com IA">
      {steps.map((step, index) => (
        <li key={step.label} className="ai-step" data-state={step.state}>
          <span className="ai-step-dot" aria-hidden="true">
            {step.state === "done" ? <IconCheck size={13} /> : index + 1}
          </span>
          <span className="ai-step-text">
            <span className="ai-step-label">{step.label}</span>
            <span className="ai-step-hint">{step.hint}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** O que a IA extraiu dos PDFs: o profissional confere a essência rápido. */
function BrandUnderstanding({
  pkg,
  reviewHref,
}: {
  pkg: CanonicalContentPackage;
  reviewHref: string;
}) {
  const concept = pkg.positioning.signature_concept;
  const tone = pkg.voice.tone_keywords.slice(0, 8);
  const avoid = pkg.voice.words_to_avoid.slice(0, 8);
  const audience = pkg.audience.summary?.trim();
  const promise = pkg.positioning.brand_promise?.trim();

  return (
    <div className="ai-brand">
      <div className="ai-brand-grid">
        {concept?.name ? (
          <div className="ai-brand-item ai-brand-item-wide">
            <span className="ai-brand-label">Conceito característico</span>
            <strong className="ai-brand-concept">{concept.name}</strong>
            {concept.explanation ? (
              <p className="ai-brand-text">{concept.explanation}</p>
            ) : null}
          </div>
        ) : null}
        {promise ? (
          <div className="ai-brand-item ai-brand-item-wide">
            <span className="ai-brand-label">Promessa da marca</span>
            <p className="ai-brand-text">{promise}</p>
          </div>
        ) : null}
        {tone.length > 0 ? (
          <div className="ai-brand-item">
            <span className="ai-brand-label">Tom de voz</span>
            <div className="ai-brand-tags">
              {tone.map((word) => (
                <span key={word} className="ai-brand-tag">
                  {word}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {avoid.length > 0 ? (
          <div className="ai-brand-item">
            <span className="ai-brand-label">A marca evita</span>
            <div className="ai-brand-tags">
              {avoid.map((word) => (
                <span key={word} className="ai-brand-tag ai-brand-tag-avoid">
                  {word}
                </span>
              ))}
            </div>
          </div>
        ) : null}
        {audience ? (
          <div className="ai-brand-item ai-brand-item-wide">
            <span className="ai-brand-label">Paciente ideal</span>
            <p className="ai-brand-text ai-brand-clamp">{audience}</p>
          </div>
        ) : null}
      </div>
      <p className="ai-brand-foot">
        Algo não bate com a sua marca? O ajuste é nos PDFs: corrija e gere de
        novo. <Link href={reviewHref}>Ver a proposta desta leitura</Link>
      </p>
    </div>
  );
}

export async function AiStudio({
  siteId,
  portal,
  publishedUpToDate,
  sections,
  initialModule,
}: AiStudioProps) {
  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  const [documents, runs, usedToday] = await Promise.all([
    listActiveAiDocuments(siteId),
    listRecentRuns(siteId, 8),
    countRunsToday(siteId),
  ]);
  const ready = documentsReadyForGenerate(documents);
  const missing = missingDocumentLabels(documents);

  const withStatus = runs.map((run) => ({ run, status: runDisplayStatus(run) }));
  const latestUnderstanding = runs.find(
    (run): run is ContentGenerationRun & { canonical_package: CanonicalContentPackage } =>
      run.action === "generate" && Boolean(run.canonical_package),
  );
  const improveOptions: ImproveSectionOption[] = sections.map((section) => ({
    moduleKey: section.module_key,
    label: moduleLabel(section.module_key as ModuleKey),
    preview: sectionPreview(section.content as Record<string, unknown>),
  }));
  const hasReviewable = withStatus.some(({ status }) => status.reviewable);
  const hasApplied = withStatus.some(({ status }) => status.applied);

  const flags = [ready, hasReviewable, hasApplied, hasApplied && publishedUpToDate];
  const firstOpen = flags.findIndex((done) => !done);
  const stateFor = (index: number): StepState =>
    flags[index] ? "done" : index === firstOpen ? "current" : "todo";
  const steps = [
    { label: "Documentos", hint: "Os 3 PDFs da mentoria", state: stateFor(0) },
    { label: "Gerar", hint: "A IA escreve a proposta", state: stateFor(1) },
    { label: "Revisar e aplicar", hint: "Você escolhe o que entra", state: stateFor(2) },
    { label: "Publicação", hint: "A equipe MindCare publica", state: stateFor(3) },
  ];

  return (
    <>
      <StudioSteps steps={steps} />

      <PortalSection
        title="Gerar o conteúdo do site"
        description="A IA lê os três documentos juntos e propõe os textos de todas as seções. Nada entra no site sem a sua revisão."
      >
        <AiDocumentsPanel
          siteId={siteId}
          portal={portal}
          documents={documents}
          readyToGenerate={ready}
          missingLabels={missing}
          usage={{ used: usedToday, limit: MAX_GENERATION_RUNS_PER_SITE_PER_DAY }}
        />
      </PortalSection>

      {latestUnderstanding ? (
        <PortalSection
          title="O que a IA entendeu da sua marca"
          description="Confira se a essência está certa antes de ler o site inteiro. É a base de todos os textos."
        >
          <BrandUnderstanding
            pkg={latestUnderstanding.canonical_package}
            reviewHref={`${base}/${siteId}/ai/${latestUnderstanding.id}`}
          />
        </PortalSection>
      ) : null}

      <div id="refinar" className="scroll-mt-24">
        <PortalSection
          title="Refinar uma seção"
          description="Ajuste o tom, a clareza ou o destaque de uma seção já preenchida, com ou sem os PDFs. A sugestão abre para revisão. Também dá para chegar aqui pelo botão de IA de cada seção no editor."
        >
          <AiImprovePanel
            siteId={siteId}
            portal={portal}
            sections={improveOptions}
            initialModule={initialModule}
          />
        </PortalSection>
      </div>

      {withStatus.length > 0 ? (
        <PortalSection
          title="Histórico"
          description="Sugestões anteriores. Abra qualquer uma para revisar ou aplicar de novo."
        >
          <div className="portal-list">
            {withStatus.map(({ run, status }) => (
              <div key={run.id} className="portal-list-item">
                <div className="grid gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-semibold text-[var(--portal-ink)]">
                      {actionLabel(run.action)}
                    </span>
                    <StatusChip live={status.live} pending={status.pending} label={status.label} />
                  </div>
                  {runSummary(run) ? (
                    <span className="ai-run-summary">{runSummary(run)}</span>
                  ) : null}
                </div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--portal-muted)]">
                    <IconClock size={13} />
                    <span>
                      {new Date(run.created_at).toLocaleString("pt-BR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      })}
                    </span>
                  </span>
                  {status.reviewable ? (
                    <Link
                      href={`${base}/${siteId}/ai/${run.id}`}
                      className="portal-btn portal-btn-ghost portal-btn-sm"
                    >
                      <span>{status.applied ? "Ver" : "Revisar"}</span>
                      <IconArrowRight size={13} />
                    </Link>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </PortalSection>
      ) : null}

      <p className="ai-privacy">
        <IconSparkles size={13} />
        <span>
          Seus PDFs ficam em armazenamento privado e são usados só para gerar o
          conteúdo deste site, processados pela IA da OpenAI. Dados como registro
          profissional, telefone e endereço vêm do seu perfil e nunca são
          inventados.
        </span>
      </p>
    </>
  );
}
