"use client";

import { useActionState, useState, type ReactNode } from "react";
import Link from "next/link";

import {
  applySiteGeneration,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { StatusChip } from "@/components/portal";
import { useActionToast } from "@/components/portal/toast";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconLock,
} from "@/components/portal/icons";
import type { ReviewContext } from "@/lib/ai-content/apply";
import type { MappedDraft } from "@/lib/ai-content/map-to-site-draft";
import { moduleDescription, moduleLabel, type ModuleKey } from "@/modules/registry";

const initialState: AiContentActionState = {};

type AiReviewPanelProps = {
  siteId: string;
  portal: "admin" | "app";
  runId: string;
  status: string;
  missingFields: string[];
  mapped: MappedDraft;
  review: ReviewContext;
  /** Quando a proposta já foi aplicada ao rascunho (null = ainda não). */
  appliedAt: string | null;
  editorHref: string;
};

/** Mesmos nomes de campo do editor de seções. */
const FIELD_LABELS: Record<string, string> = {
  headline: "Título principal",
  support: "Texto de apoio",
  badges: "Destaques curtos",
  title: "Título",
  body: "Texto",
  credential: "Registro profissional",
  city: "Cidade",
  note: "Observação",
  items: "Itens",
  pillars: "Pilares",
  steps: "Etapas",
};

/** Nomes legíveis para os campos que a IA não encontrou nos PDFs. */
const MISSING_LABELS: Record<string, string> = {
  "professional_facts.display_name": "Nome profissional",
  "professional_facts.credentials_summary": "Registro e títulos",
  "professional_facts.education": "Formação",
  "professional_facts.trajectory_summary": "Trajetória",
  "professional_facts.philosophy": "Filosofia de trabalho",
  "site_copy.about.credential": "Registro no Sobre",
  "site_copy.education_items": "Itens de formação",
  "site_copy.location_body": "Texto de atendimento",
  "site_copy.contact_note": "Observação do contato",
  "site_copy.professional_suggestions.education": "Formação no perfil",
  "site_copy.professional_suggestions.bio": "Bio do perfil",
};

function missingLabel(path: string): string {
  return MISSING_LABELS[path] ?? path.split(".").pop()?.replace(/_/g, " ") ?? path;
}

type FieldValue = { text: string } | { list: string[] };

function formatValue(value: unknown): FieldValue | null {
  if (typeof value === "string") {
    return value.trim() ? { text: value.trim() } : null;
  }
  if (Array.isArray(value)) {
    const list = value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          return [obj.title ?? obj.question, obj.body ?? obj.detail ?? obj.answer]
            .filter((part) => typeof part === "string" && part.trim())
            .join(" — ");
        }
        return "";
      })
      .filter(Boolean);
    return list.length > 0 ? { list } : null;
  }
  return null;
}

function sameValue(a: FieldValue | null, b: FieldValue | null) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Campos vazios na sugestão não mudam nada: o texto atual é mantido. */
function fieldKeys(suggested: Record<string, unknown>) {
  return Object.keys(suggested).filter(
    (key) =>
      key !== "image_url" && key !== "modes" && formatValue(suggested[key]) !== null,
  );
}

function ValueView({ value }: { value: FieldValue | null }) {
  if (!value) {
    return <span className="ai-review-empty">Vazio</span>;
  }
  if ("text" in value) {
    return <span className="ai-review-text">{value.text}</span>;
  }
  return (
    <ul className="ai-review-list">
      {value.list.map((item, index) => (
        <li key={`${index}-${item.slice(0, 20)}`}>{item}</li>
      ))}
    </ul>
  );
}

function CompareField({
  label,
  current,
  suggested,
}: {
  label: string;
  /** undefined = valor atual não disponível; mostra só a sugestão. */
  current: FieldValue | null | undefined;
  suggested: FieldValue | null;
}) {
  if (current === undefined) {
    return (
      <div className="ai-review-field">
        <span className="ai-review-field-label">{label}</span>
        <div className="ai-review-cell ai-review-cell-suggested">
          <ValueView value={suggested} />
        </div>
      </div>
    );
  }
  const unchanged = sameValue(current, suggested);
  return (
    <div className="ai-review-field">
      <span className="ai-review-field-label">
        {label}
        {unchanged ? <span className="ai-review-same">sem mudança</span> : null}
      </span>
      {unchanged ? (
        <div className="ai-review-cell ai-review-cell-suggested">
          <ValueView value={suggested} />
        </div>
      ) : (
        <div className="ai-review-compare">
          <div className="ai-review-cell ai-review-cell-current">
            <span className="ai-review-cell-tag">Atual</span>
            <ValueView value={current} />
          </div>
          <div className="ai-review-cell ai-review-cell-suggested">
            <span className="ai-review-cell-tag">Sugerido</span>
            <ValueView value={suggested} />
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewCard({
  title,
  description,
  checked,
  onToggle,
  checkboxName,
  checkboxValue,
  optional,
  children,
}: {
  title: string;
  description?: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
  checkboxName: string;
  checkboxValue?: string;
  optional?: ReactNode;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section className={`ai-review-card mc-card-rise${checked ? "" : " is-skipped"}`}>
      <div className="ai-review-card-head">
        <div className="ai-review-card-check">
          <span className="ai-review-card-title">{title}</span>
          {optional}
        </div>
        <label className="mc-switch" title={checked ? "Será aplicado" : "Não será aplicado"}>
          <input
            type="checkbox"
            name={checkboxName}
            value={checkboxValue}
            checked={checked}
            onChange={(event) => onToggle(event.target.checked)}
          />
          <span className="mc-switch-track" aria-hidden="true" />
          <span className="sr-only">Aplicar {title}</span>
        </label>
      </div>
      {description ? <p className="ai-review-card-desc">{description}</p> : null}
      <div className={`ai-review-card-body${expanded ? " is-expanded" : ""}`}>
        {children}
      </div>
      <button
        type="button"
        className="ai-review-toggle"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
      >
        {expanded ? "Mostrar menos" : "Ver texto completo"}
      </button>
    </section>
  );
}

type CheckGroup = {
  key: string;
  tone: "danger" | "warn" | "info";
  title: string;
  items: string[];
  hint: string;
};

/**
 * Um card só com tudo o que vale conferir antes de aplicar. Documentos de
 * outra pessoa abrem o card sozinhos e vêm primeiro; o resto fica resumido.
 */
function ReviewChecks({
  identity,
  sensitive,
  concept,
  missing,
}: {
  identity: string[];
  sensitive: string[];
  concept: string[];
  missing: string[];
}) {
  const groups: CheckGroup[] = [
    {
      key: "identity",
      tone: "danger" as const,
      title: "Documentos de outra pessoa?",
      items: identity,
      hint: "Se os PDFs forem de outra pessoa, não aplique: volte ao estúdio e troque os documentos.",
    },
    {
      key: "sensitive",
      tone: "warn" as const,
      title: "Ética profissional",
      items: sensitive,
      hint: "Ajuste no editor depois de aplicar, ou desligue a seção.",
    },
    {
      key: "concept",
      tone: "warn" as const,
      title: "Conceito característico",
      items: concept,
      hint: "Dá para incluir no editor depois de aplicar.",
    },
    {
      key: "missing",
      tone: "info" as const,
      title: "Não encontrado nos PDFs",
      items: missing,
      hint: "A IA não inventou esses dados. Preencha no editor ou no perfil, se quiser.",
    },
  ].filter((group) => group.items.length > 0);

  if (groups.length === 0) {
    return (
      <div className="ai-checks ai-checks-ok mc-card-rise" role="status">
        <span className="ai-checks-icon" aria-hidden="true">
          <IconCheck size={16} />
        </span>
        <div>
          <strong>Nada para conferir</strong>
          <p>A proposta passou em todas as verificações automáticas.</p>
        </div>
      </div>
    );
  }

  const total = groups.reduce(
    (sum, group) => sum + (group.key === "missing" ? 1 : group.items.length),
    0,
  );
  const urgent = identity.length > 0;

  return (
    <details
      className="ai-checks mc-card-rise"
      data-tone={urgent ? "danger" : "warn"}
      open={urgent}
    >
      <summary>
        <span className="ai-checks-icon" aria-hidden="true">
          <IconAlertCircle size={16} />
        </span>
        <span className="ai-checks-head">
          <strong>
            {total} {total === 1 ? "ponto para conferir" : "pontos para conferir"}
          </strong>
          <span className="ai-checks-tags">
            {groups.map((group) => (
              <span key={group.key} className="ai-checks-tag" data-tone={group.tone}>
                {group.title}
              </span>
            ))}
          </span>
        </span>
        <IconChevronDown size={16} className="ai-checks-chevron" />
      </summary>
      <div className="ai-checks-body">
        {groups.map((group) => (
          <section key={group.key} className="ai-checks-group" data-tone={group.tone}>
            <span className="ai-checks-group-title">{group.title}</span>
            {group.key === "missing" ? (
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <span key={item} className="beta-pill">
                    {item}
                  </span>
                ))}
              </div>
            ) : (
              <ul>
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            <span className="ai-checks-hint">{group.hint}</span>
          </section>
        ))}
      </div>
    </details>
  );
}

function runStatusLabel(status: string) {
  switch (status) {
    case "applied":
      return "Aplicada ao rascunho";
    case "completed":
    case "completed_with_gaps":
      return "Pronta para revisão";
    default:
      return status;
  }
}

export function AiReviewPanel({
  siteId,
  portal,
  runId,
  status,
  missingFields,
  mapped,
  review,
  appliedAt,
  editorHref,
}: AiReviewPanelProps) {
  const action = applySiteGeneration.bind(null, siteId, portal, runId);
  const [state, formAction, pending] = useActionState(action, initialState);
  // O botão fica no fim da página: o aviso flutuante confirma onde o usuário está.
  useActionToast(pending, state, "Proposta aplicada ao rascunho");
  const applied = Boolean(appliedAt) || Boolean(state.success);
  const appliedLabel = appliedAt
    ? `Aplicada em ${new Date(appliedAt).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "Aplicada ao rascunho";

  const [selectedModules, setSelectedModules] = useState<
    Record<string, boolean>
  >(() =>
    Object.fromEntries(mapped.sections.map((s) => [s.module_key, true])),
  );
  const [applySeo, setApplySeo] = useState(Boolean(mapped.seo));
  const [applyProfile, setApplyProfile] = useState(false);

  const selectedModuleCount = mapped.sections.filter(
    (s) => selectedModules[s.module_key],
  ).length;
  const totalSelected =
    selectedModuleCount +
    (mapped.seo && applySeo ? 1 : 0) +
    (mapped.professional && applyProfile ? 1 : 0);

  function setAllModules(checked: boolean) {
    setSelectedModules(
      Object.fromEntries(mapped.sections.map((s) => [s.module_key, checked])),
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {state.error ? (
        <p className="portal-error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? (
        <div
          className="publish-pending-banner publish-pending-banner-ok flex-wrap justify-between"
          role="status"
        >
          <div className="flex items-start gap-2.5">
            <IconCheckCircle size={18} className="shrink-0 mt-0.5" />
            <div>
              <strong>Alterações aplicadas ao rascunho.</strong>{" "}
              <span>{state.success}</span>
            </div>
          </div>
          <Link
            href={editorHref}
            className="portal-btn portal-btn-primary portal-btn-sm"
          >
            <span>Abrir no editor</span>
            <IconArrowRight size={14} />
          </Link>
        </div>
      ) : null}

      <ReviewChecks
        identity={review.identityWarnings}
        sensitive={review.sensitiveWarnings}
        concept={review.conceptWarnings}
        missing={[...new Set(missingFields.map(missingLabel))]}
      />

      <div className="ai-review-controls">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusChip
            live={applied}
            pending={!applied}
            label={applied ? appliedLabel : runStatusLabel(status)}
          />
          <span className="text-sm text-[var(--portal-muted)]">
            Cada seção ligada substitui o texto atual dela no rascunho.
          </span>
        </div>

        {mapped.sections.length > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(true)}
            >
              Ligar todas
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(false)}
            >
              Desligar todas
            </button>
          </div>
        ) : null}
      </div>

      <form action={formAction} className="flex flex-col gap-3.5">
        {mapped.sections.map((section) => {
          const current = review.currentSections[section.module_key];
          return (
            <ReviewCard
              key={section.module_key}
              title={moduleLabel(section.module_key as ModuleKey)}
              description={moduleDescription(section.module_key)}
              checked={Boolean(selectedModules[section.module_key])}
              onToggle={(checked) =>
                setSelectedModules((prev) => ({
                  ...prev,
                  [section.module_key]: checked,
                }))
              }
              checkboxName="modules"
              checkboxValue={section.module_key}
            >
              {fieldKeys(section.content).map((key) => (
                <CompareField
                  key={key}
                  label={FIELD_LABELS[key] ?? key}
                  current={formatValue(current?.[key])}
                  suggested={formatValue(section.content[key])}
                />
              ))}
            </ReviewCard>
          );
        })}

        {mapped.seo ? (
          <ReviewCard
            title="Como aparece no Google (SEO)"
            description="Título e descrição do resultado de busca."
            checked={applySeo}
            onToggle={setApplySeo}
            checkboxName="apply_seo"
          >
            <CompareField
              label="Título"
              current={formatValue(review.currentSeo.title)}
              suggested={formatValue(mapped.seo.title)}
            />
            <CompareField
              label="Descrição"
              current={formatValue(review.currentSeo.description)}
              suggested={formatValue(mapped.seo.description)}
            />
          </ReviewCard>
        ) : null}

        {mapped.professional ? (
          <ReviewCard
            title="Sugestões de perfil"
            description="Bio, especialidade e formação. Desmarcado por padrão: CRP, WhatsApp e dados factuais nunca são alterados pela IA."
            checked={applyProfile}
            onToggle={setApplyProfile}
            checkboxName="apply_professional"
            optional={
              <span className="beta-pill inline-flex items-center gap-1">
                <IconLock size={11} />
                Opcional
              </span>
            }
          >
            {mapped.professional.bio ? (
              <CompareField
                label="Bio"
                current={formatValue(review.currentBio)}
                suggested={formatValue(mapped.professional.bio)}
              />
            ) : null}
            {mapped.professional.specialty ? (
              <CompareField
                label="Especialidade"
                current={undefined}
                suggested={formatValue(mapped.professional.specialty)}
              />
            ) : null}
            {mapped.professional.education?.length ? (
              <CompareField
                label="Formação"
                current={undefined}
                suggested={formatValue(mapped.professional.education)}
              />
            ) : null}
          </ReviewCard>
        ) : null}

        <div className="ai-review-applybar">
          <span className="ai-review-applybar-count">
            <strong key={totalSelected} className="mc-pop">
              {totalSelected} {totalSelected === 1 ? "item" : "itens"}
            </strong>{" "}
            {applied ? "na última aplicação" : "serão aplicados ao rascunho"}
          </span>
          <div className="flex flex-wrap items-center gap-2">
          <Link
            href={editorHref}
            className={`portal-btn ${applied ? "portal-btn-primary" : "portal-btn-ghost"}`}
          >
            {applied ? "Ver no editor" : "Voltar ao editor"}
          </Link>
          <button
            type="submit"
            className={`portal-btn ${applied ? "portal-btn-ghost" : "portal-btn-primary"}`}
            disabled={pending || totalSelected === 0}
          >
            <IconCheck size={15} />
            <span>
              {pending
                ? "Aplicando ao rascunho…"
                : applied
                  ? "Aplicar de novo"
                  : "Aplicar"}
            </span>
          </button>
          </div>
        </div>
      </form>
    </div>
  );
}
