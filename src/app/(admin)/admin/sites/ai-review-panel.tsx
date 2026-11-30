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
    <section className={`ai-review-card${checked ? "" : " is-skipped"}`}>
      <div className="ai-review-card-head">
        <label className="ai-review-card-check">
          <input
            type="checkbox"
            name={checkboxName}
            value={checkboxValue}
            checked={checked}
            onChange={(event) => onToggle(event.target.checked)}
            className="h-4 w-4 accent-[var(--portal-sage)]"
          />
          <span className="ai-review-card-title">{title}</span>
          {optional}
        </label>
        <span className="beta-pill">{checked ? "Será aplicado" : "Ignorado"}</span>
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

      {review.identityWarnings.length > 0 ? (
        <div className="ai-review-identity" role="alert">
          <IconAlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="grid gap-1">
            <strong>Confira se os PDFs são deste profissional</strong>
            {review.identityWarnings.map((warning) => (
              <p key={warning} className="m-0 text-sm">
                {warning}
              </p>
            ))}
            <p className="m-0 text-xs">
              Se os documentos forem de outra pessoa, não aplique: volte ao
              estúdio e substitua os PDFs.
            </p>
          </div>
        </div>
      ) : null}

      {review.sensitiveWarnings.length > 0 ? (
        <div className="ai-review-identity" role="alert">
          <IconAlertCircle size={18} className="shrink-0 mt-0.5" />
          <div className="grid gap-1">
            <strong>Trechos para revisar (ética profissional)</strong>
            <ul className="m-0 grid gap-1 pl-4 text-sm">
              {review.sensitiveWarnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
            <p className="m-0 text-xs">
              Ajuste no editor depois de aplicar, ou desmarque a seção.
            </p>
          </div>
        </div>
      ) : null}

      {review.conceptWarnings.length > 0 ? (
        <div className="publish-pending-banner">
          <IconAlertCircle
            size={18}
            className="shrink-0 mt-0.5 text-[var(--portal-gold-deep)]"
          />
          <div className="grid gap-1">
            <strong>Conceito característico fora de destaque</strong>
            {review.conceptWarnings.map((warning) => (
              <p key={warning} className="m-0 text-sm">
                {warning}
              </p>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusChip
            live={applied}
            pending={!applied}
            label={applied ? appliedLabel : runStatusLabel(status)}
          />
          <span className="text-sm text-[var(--portal-muted)]">
            {totalSelected}{" "}
            {totalSelected === 1 ? "item selecionado" : "itens selecionados"}{" "}
            para aplicar. Cada item marcado substitui o texto atual da seção.
          </span>
        </div>

        {mapped.sections.length > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(true)}
            >
              Selecionar todos
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(false)}
            >
              Desmarcar módulos
            </button>
          </div>
        ) : null}
      </div>

      {missingFields.length > 0 ? (
        <div className="publish-pending-banner">
          <IconAlertCircle
            size={18}
            className="shrink-0 mt-0.5 text-[var(--portal-gold-deep)]"
          />
          <div className="grid gap-1">
            <strong>Informações não encontradas nos PDFs</strong>
            <p className="m-0 text-xs text-[var(--portal-muted)]">
              A IA manteve estes pontos sem invenção. Preencha manualmente no
              editor se desejar:
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[...new Set(missingFields.map(missingLabel))]
                .slice(0, 12)
                .map((label) => (
                  <span key={label} className="beta-pill">
                    {label}
                  </span>
                ))}
            </div>
          </div>
        </div>
      ) : null}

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

        <div className="portal-form-actions mt-2">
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
                  ? `Aplicar de novo (${totalSelected})`
                  : `Aplicar selecionados (${totalSelected})`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
