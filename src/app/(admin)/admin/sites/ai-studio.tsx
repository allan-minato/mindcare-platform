import Link from "next/link";
import type { CSSProperties } from "react";

import { AiDocumentsPanel } from "@/app/(admin)/admin/sites/ai-documents-panel";
import { StatusChip } from "@/components/portal";
import { SegmentedTabs } from "@/components/portal/segmented-tabs";
import {
  IconArrowRight,
  IconCheck,
  IconChevronRight,
  IconLock,
  IconSparkles,
  IconUpload,
} from "@/components/portal/icons";
import {
  AI_DOCUMENT_TYPE_LABELS,
  MAX_GENERATION_RUNS_PER_SITE_PER_DAY,
  aiDocumentTypes,
  countRunsToday,
  documentsReadyForGenerate,
  formatShortDate,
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
import {
  aiReviewHref,
  isAppLikePortal,
  siteEditorBase,
  type ContentPortal,
} from "@/lib/onboarding/portal";
import { moduleLabel, type ModuleKey } from "@/modules/registry";

type AiStudioProps = {
  siteId: string;
  portal: ContentPortal;
  /** Site no ar e sem mudanças esperando publicação. */
  publishedUpToDate: boolean;
  /** Site nunca publicado: o próprio profissional ainda escolhe o modelo. */
  neverPublished?: boolean;
  /** Pedido de publicação em andamento: documentos opcionais, IA pausada. */
  withTeam?: boolean;
};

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

/** "Dossiê de Marca e Posicionamento" → "o Dossiê de Marca", para caber no botão. */
function shortDocLabel(label: string) {
  if (label.startsWith("Dossiê")) return "o Dossiê de Marca";
  if (label.startsWith("Ficha")) return "a Ficha do Paciente";
  if (label.startsWith("Mapa")) return "o Mapa de Identidade";
  return label;
}

function actionLabel(action: string) {
  if (action === "generate") return "Geração completa do site";
  if (action === "improve") return "Refinamento de seção";
  return action;
}

type StepState = "done" | "current" | "todo";

type NextStep = {
  eyebrow: string;
  title: string;
  description: string;
  /** Link para outra tela, ou `pickFile`: abre direto o seletor de PDF do campo. */
  primary?: { label: string; href?: string; pickFile?: string };
  secondary?: { label: string; href: string };
};

/** Card do topo: diz o que fazer agora e mostra em que etapa a pessoa está. */
function NextStepCard({
  step,
  progress,
}: {
  step: NextStep;
  progress: Array<{ label: string; state: StepState }>;
}) {
  return (
    <section className="ai-next mc-card-rise" aria-label="Próximo passo">
      <div className="ai-next-top">
        <span className="ai-next-icon" aria-hidden="true">
          <IconSparkles size={20} />
        </span>
        <div className="ai-next-text">
          <span className="ai-next-eyebrow">{step.eyebrow}</span>
          <h2 className="ai-next-title">{step.title}</h2>
          <p className="ai-next-desc">{step.description}</p>
        </div>
        <div className="ai-next-actions">
          {step.secondary ? (
            <Link href={step.secondary.href} className="ai-next-link">
              {step.secondary.label}
            </Link>
          ) : null}
          {step.primary?.pickFile ? (
            // O <label> aponta para o campo de arquivo do documento que falta:
            // um clique já abre a escolha do PDF.
            <label
              htmlFor={`pdf-${step.primary.pickFile}`}
              className="portal-btn portal-btn-primary mc-press ai-next-pick"
            >
              <IconUpload size={14} />
              <span>{step.primary.label}</span>
            </label>
          ) : step.primary?.href ? (
            <Link href={step.primary.href} className="portal-btn portal-btn-primary mc-press">
              <span>{step.primary.label}</span>
              <IconArrowRight size={14} />
            </Link>
          ) : null}
        </div>
      </div>
      {progress.length > 0 ? (
      <ol className="ai-progress-steps" aria-label="Etapas">
        {progress.map((item, index) => (
          <li
            key={item.label}
            data-state={item.state}
            style={{ "--step-delay": `${index * 90}ms` } as CSSProperties}
          >
            <span className="ai-progress-bar" aria-hidden="true">
              <span />
            </span>
            <span className="ai-progress-label">
              {item.state === "done" ? <IconCheck size={11} /> : null}
              {item.label}
            </span>
          </li>
        ))}
      </ol>
      ) : null}
    </section>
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
  neverPublished = false,
  withTeam = false,
}: AiStudioProps) {
  const base = siteEditorBase(portal, siteId);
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
  const latestReviewable = withStatus.find(({ status }) => status.reviewable);
  // A etapa segue a proposta mais recente: se há uma nova esperando revisão,
  // é ela que conta, mesmo que uma anterior já tenha sido aplicada.
  const stage = withTeam
    ? 4
    : !ready
      ? 0
    : !latestReviewable
      ? 1
      : !latestReviewable.status.applied
        ? 2
        : !publishedUpToDate
          ? 3
          : 5;
  const stateFor = (index: number): StepState =>
    index < stage ? "done" : index === stage ? "current" : "todo";
  const progress = [
    { label: "Documentos", state: stateFor(0) },
    { label: "Gerar", state: stateFor(1) },
    { label: "Revisar e aplicar", state: stateFor(2) },
    { label: "Modelo e textos", state: stateFor(3) },
    { label: "Publicação pela equipe", state: stateFor(4) },
  ];

  const reviewHref = (runId: string) => aiReviewHref(portal, siteId, runId);

  // Passo a passo: cada aba só abre depois do passo anterior.
  const tabLocks = {
    marca: latestUnderstanding
      ? undefined
      : ready
        ? "Liberado depois de gerar a proposta"
        : "Primeiro envie os 3 documentos e gere a proposta",
    historico: runs.length > 0 ? undefined : "Aparece depois da primeira geração",
  };
  let nextStep: NextStep;
  if (withTeam) {
    nextStep = {
      eyebrow: "Com a equipe",
      title: "Seu site está com a equipe MindCare",
      description: ready
        ? "A equipe já tem os seus documentos para finalizar os textos. A geração com IA volta depois da publicação."
        : "Os documentos são opcionais agora: se enviar, a equipe pode usá-los para finalizar os textos. A geração com IA volta depois da publicação.",
      secondary: { label: "Ver os textos", href: `${base}?vista=conteudo` },
    };
  } else if (!ready) {
    // O botão já abre o seletor do primeiro PDF que falta, na ordem da mentoria.
    const nextMissing = aiDocumentTypes.find(
      (type) => documents[type]?.status !== "extracted",
    );
    const sentCount = aiDocumentTypes.length - missing.length;
    nextStep = {
      eyebrow: sentCount === 0 ? "Para começar" : `${sentCount} de 3 enviados`,
      title:
        sentCount === 0
          ? "Envie os 3 documentos da mentoria"
          : `Falta${missing.length > 1 ? "m" : ""} ${missing.length} documento${missing.length > 1 ? "s" : ""}`,
      description:
        sentCount === 0
          ? "Comece pelo Dossiê de Marca. Você também pode arrastar cada PDF para o seu campo, logo abaixo."
          : `Ainda falta${missing.length > 1 ? "m" : ""}: ${missing.join(", ")}.`,
      primary: nextMissing
        ? {
            label: `Enviar ${shortDocLabel(AI_DOCUMENT_TYPE_LABELS[nextMissing])}`,
            pickFile: nextMissing,
          }
        : undefined,
    };
  } else if (!latestReviewable) {
    nextStep = {
      eyebrow: "Próximo passo",
      title: "Seus documentos estão prontos",
      description: "Agora é só clicar em “Gerar o meu site com IA”, logo abaixo. A IA escreve todas as seções em cerca de 1 minuto.",
      // Sem botão próprio: o destaque é o botão verde de gerar, logo abaixo.
      secondary: { label: "Ir para o botão", href: "#gerar" },
    };
  } else if (!latestReviewable.status.applied) {
    nextStep = {
      eyebrow: "Próximo passo",
      title: `Revise a proposta de ${formatShortDate(latestReviewable.run.created_at)}`,
      description: runSummary(latestReviewable.run) ?? "Confira e escolha o que entra no rascunho.",
      primary: { label: "Revisar proposta", href: reviewHref(latestReviewable.run.id) },
      secondary: { label: "Gerar de novo", href: "#gerar" },
    };
  } else if (!publishedUpToDate) {
    nextStep = {
      eyebrow: "Quase lá",
      title: "Escolha o modelo e ajuste os textos",
      description:
        "A proposta já está no site. Confira o modelo, revise os textos no editor e, quando estiver tudo certo, envie para publicação (ou peça para a equipe finalizar).",
      primary: {
        label: "Ajustar os textos",
        href:
          portal === "onboarding"
            ? "/app/onboarding/textos"
            : `${base}?vista=conteudo`,
      },
      secondary:
        isAppLikePortal(portal) && neverPublished
          ? {
              label: "Escolher o modelo",
              href:
                portal === "onboarding"
                  ? "/app/onboarding/modelo"
                  : `${base}/modelo`,
            }
          : {
              label: "Cores e logo",
              href:
                portal === "onboarding"
                  ? "/app/onboarding/visual"
                  : `${base}/visual`,
            },
    };
  } else {
    nextStep = {
      eyebrow: "Tudo em dia",
      title: "Seu site está no ar com o conteúdo aplicado",
      description: "Quer ajustar algo? Edite os textos com as suas palavras e acompanhe na prévia ao vivo.",
      primary: {
        label: "Editar os textos",
        href:
          portal === "onboarding"
            ? "/app/onboarding/textos"
            : `${base}?vista=conteudo`,
      },
    };
  }

  const historyTab = withStatus.length > 0 ? (
    <div className="mc-group">
      {withStatus.map(({ run, status }) => {
        const summary = runSummary(run);
        const row = (
          <>
            <div className="mc-row-text">
              <span className="mc-row-title">
                {actionLabel(run.action)} · {formatShortDate(run.created_at)}
              </span>
              {summary ? <span className="mc-row-sub">{summary}</span> : null}
            </div>
            <StatusChip live={status.live} pending={status.pending} label={status.applied ? "Aplicada" : status.label} />
            {status.reviewable ? (
              <IconChevronRight size={16} className="mc-row-chevron" />
            ) : null}
          </>
        );
        return status.reviewable ? (
          <Link key={run.id} href={reviewHref(run.id)} className="mc-row mc-row-link">
            {row}
          </Link>
        ) : (
          <div key={run.id} className="mc-row">
            {row}
          </div>
        );
      })}
    </div>
  ) : (
    <p className="mc-empty-note">As propostas geradas aparecem aqui.</p>
  );

  return (
    <div className="ai-studio">
      {/* Com a equipe: as etapas da IA podem nem ter acontecido (caminho sem PDFs). */}
      <NextStepCard step={nextStep} progress={withTeam ? [] : progress} />

      <SegmentedTabs
        label="Áreas de IA e documentos"
        initial="gerar"
        tabs={[
          {
            key: "gerar",
            label: "Gerar",
            content: (
              <AiDocumentsPanel
                siteId={siteId}
                portal={portal}
                documents={documents}
                readyToGenerate={ready}
                missingLabels={missing}
                usage={{ used: usedToday, limit: MAX_GENERATION_RUNS_PER_SITE_PER_DAY }}
                hasGenerated={runs.some((run) => run.action === "generate" && run.status !== "failed")}
                generateLockedReason={
                  withTeam
                    ? "Seu site está com a equipe MindCare. Para não mudar os textos enquanto ela finaliza, a geração com IA volta depois da publicação."
                    : undefined
                }
              />
            ),
          },
          {
            key: "marca",
            label: "Sua marca",
            locked: tabLocks.marca,
            content: latestUnderstanding ? (
              <BrandUnderstanding
                pkg={latestUnderstanding.canonical_package}
                reviewHref={reviewHref(latestUnderstanding.id)}
              />
            ) : (
              <p className="mc-empty-note">
                Depois da primeira geração, aqui aparece o que a IA entendeu da
                sua marca: conceito, tom de voz e o que evitar.
              </p>
            ),
          },
          {
            key: "historico",
            label: "Histórico",
            locked: tabLocks.historico,
            count: withStatus.length || undefined,
            content: historyTab,
          },
        ]}
      />

      <p className="ai-privacy">
        <IconLock size={13} />
        <span>
          Seus PDFs ficam em armazenamento privado e são usados só para gerar o
          conteúdo deste site, processados pela IA da OpenAI. Registro
          profissional, telefone e endereço vêm do seu perfil e nunca são
          inventados.
        </span>
      </p>
    </div>
  );
}
