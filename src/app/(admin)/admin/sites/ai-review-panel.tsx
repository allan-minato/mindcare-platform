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
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconChevronDown,
  IconUser,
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
  /** Volta para "IA e documentos" (antes de aplicar). */
  studioHref: string;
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
  "professional_facts.approaches": "Abordagens",
  "professional_facts.specialties": "Áreas de atuação",
  "professional_facts.differentials": "Diferenciais",
  "site_copy.about.credential": "Registro no Sobre",
  "site_copy.education_items": "Itens de formação",
  "site_copy.location_body": "Texto de atendimento",
  "site_copy.contact_note": "Observação do contato",
  "site_copy.professional_suggestions.education": "Formação no perfil",
  "site_copy.professional_suggestions.bio": "Bio do perfil",
};

/** Último pedaço do caminho, quando não há nome pronto (inglês → português). */
const MISSING_WORDS: Record<string, string> = {
  approaches: "Abordagens",
  specialties: "Áreas de atuação",
  differentials: "Diferenciais",
  education: "Formação",
  trajectory_summary: "Trajetória",
  philosophy: "Filosofia de trabalho",
  credentials_summary: "Registro e títulos",
  display_name: "Nome profissional",
  bio: "Bio",
};

function missingLabel(path: string): string {
  if (MISSING_LABELS[path]) return MISSING_LABELS[path];
  const last = path.split(".").pop() ?? path;
  return MISSING_WORDS[last] ?? last.replace(/_/g, " ");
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
  currentTag = "Hoje no site",
}: {
  label: string;
  currentTag?: string;
  /** undefined = não há texto atual para comparar; mostra só a sugestão. */
  current: FieldValue | null | undefined;
  suggested: FieldValue | null;
}) {
  if (current === undefined || current === null) {
    return (
      <div className="ai-review-field">
        <span className="ai-review-field-label">{label}</span>
        <div className="ai-review-cell ai-review-cell-suggested ai-review-cell-solo">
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
            <span className="ai-review-cell-tag">{currentTag}</span>
            <ValueView value={current} />
          </div>
          <div className="ai-review-cell ai-review-cell-suggested">
            <span className="ai-review-cell-tag">Sugestão da IA</span>
            <ValueView value={suggested} />
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewCard({
  id,
  title,
  description,
  checked,
  onToggle,
  checkboxName,
  checkboxValue,
  badge,
  notes,
  collapsible,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  checked: boolean;
  onToggle: (checked: boolean) => void;
  checkboxName: string;
  checkboxValue?: string;
  badge?: ReactNode;
  /** Avisos que valem para esta parte. */
  notes?: string[];
  /** Só quando há comparação lado a lado: o texto começa recolhido. */
  collapsible: boolean;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <section
      id={id}
      className={`ai-review-card mc-card-rise${checked ? "" : " is-skipped"}`}
      data-has-notes={notes?.length ? "true" : undefined}
    >
      <div className="ai-review-card-head">
        <div className="ai-review-card-check">
          <span className="ai-review-card-title">{title}</span>
          {badge}
        </div>
        <label className="ai-review-use">
          <span className="ai-review-use-label">{checked ? "Usar esta parte" : "Não usar"}</span>
          <span className="mc-switch">
            <input
              type="checkbox"
              name={checkboxName}
              value={checkboxValue}
              checked={checked}
              onChange={(event) => onToggle(event.target.checked)}
            />
            <span className="mc-switch-track" aria-hidden="true" />
          </span>
          <span className="sr-only">Usar {title}</span>
        </label>
      </div>
      {description ? <p className="ai-review-card-desc">{description}</p> : null}
      {notes?.length ? (
        <ul className="ai-review-notes" aria-label={`Pontos para conferir em ${title}`}>
          {notes.map((note) => (
            <li key={note}>
              <IconAlertCircle size={14} />
              <span>{note}</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div
        className={`ai-review-card-body${!collapsible || expanded ? " is-expanded" : ""}`}
      >
        {children}
      </div>
      {collapsible ? (
        <button
          type="button"
          className="ai-review-toggle"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
        >
          {expanded ? "Mostrar menos" : "Ver texto completo"}
        </button>
      ) : null}
    </section>
  );
}

/**
 * Resumo do topo. Documentos de outra pessoa continuam com destaque; os
 * outros avisos aparecem dentro de cada parte, e aqui viram atalhos até ela.
 */
function ReviewSummary({
  identity,
  noteTargets,
  missing,
}: {
  identity: string[];
  noteTargets: Array<{ id: string; label: string; count: number }>;
  missing: string[];
}) {
  const noteTotal = noteTargets.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="ai-review-summary mc-card-rise">
      {identity.length > 0 ? (
        <section className="ai-checks-group" data-tone="danger">
          <span className="ai-checks-group-title">Documentos de outra pessoa?</span>
          <ul>
            {identity.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <span className="ai-checks-hint">
            Se os PDFs forem de outra pessoa, não aplique: volte e troque os documentos.
          </span>
        </section>
      ) : null}

      {noteTotal > 0 ? (
        <div className="ai-review-summary-row">
          <span className="ai-review-summary-icon" data-tone="warn" aria-hidden="true">
            <IconAlertCircle size={15} />
          </span>
          <div className="ai-review-summary-text">
            <strong>
              {noteTotal} {noteTotal === 1 ? "ponto para conferir" : "pontos para conferir"}
            </strong>
            <span>Estão marcados dentro de cada parte. Toque para ir até lá:</span>
            <span className="ai-review-summary-links">
              {noteTargets.map((item) => (
                <a key={item.id} href={`#${item.id}`} className="ai-review-summary-link">
                  {item.label}
                  <span>{item.count}</span>
                </a>
              ))}
            </span>
          </div>
        </div>
      ) : identity.length === 0 ? (
        <div className="ai-review-summary-row">
          <span className="ai-review-summary-icon" data-tone="ok" aria-hidden="true">
            <IconCheck size={15} />
          </span>
          <div className="ai-review-summary-text">
            <strong>Nada para conferir</strong>
            <span>A proposta passou em todas as verificações automáticas.</span>
          </div>
        </div>
      ) : null}

      {missing.length > 0 ? (
        <details className="ai-review-missing">
          <summary>
            <span>
              <strong>{missing.length}</strong>{" "}
              {missing.length === 1
                ? "informação não estava nos PDFs"
                : "informações não estavam nos PDFs"}
              . A IA não inventou nada.
            </span>
            <IconChevronDown size={15} className="ai-checks-chevron" />
          </summary>
          <div className="ai-review-missing-body">
            <div className="flex flex-wrap gap-1.5">
              {missing.map((item) => (
                <span key={item} className="beta-pill">
                  {item}
                </span>
              ))}
            </div>
            <span className="ai-checks-hint">
              Se quiser, complete depois no editor ou em Meu perfil.
            </span>
          </div>
        </details>
      ) : null}
    </div>
  );
}

export function AiReviewPanel({
  siteId,
  portal,
  runId,
  missingFields,
  mapped,
  review,
  appliedAt,
  editorHref,
  studioHref,
}: AiReviewPanelProps) {
  const action = applySiteGeneration.bind(null, siteId, portal, runId);
  const [state, formAction, pending] = useActionState(action, initialState);
  // O botão fica no fim da página: o aviso flutuante confirma onde o usuário está.
  useActionToast(pending, state, "Proposta aplicada ao seu site");
  const applied = Boolean(appliedAt) || Boolean(state.success);
  const appliedLabel = appliedAt
    ? `Aplicada em ${new Date(appliedAt).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : "Aplicada ao rascunho";

  // Primeira revisão: o site ainda não tem texto, então não há o que comparar.
  const hasCurrentText = Object.values(review.currentSections).some((content) =>
    Object.values(content ?? {}).some((value) => formatValue(value) !== null),
  );

  const [selectedModules, setSelectedModules] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(mapped.sections.map((s) => [s.module_key, true])),
  );
  const [applySeo, setApplySeo] = useState(Boolean(mapped.seo));
  const [applyProfile, setApplyProfile] = useState(false);

  const selectedModuleCount = mapped.sections.filter(
    (s) => selectedModules[s.module_key],
  ).length;
  const siteParts = mapped.sections.length + (mapped.seo ? 1 : 0);
  const totalSelected =
    selectedModuleCount +
    (mapped.seo && applySeo ? 1 : 0) +
    (mapped.professional && applyProfile ? 1 : 0);

  function setAllModules(checked: boolean) {
    setSelectedModules(
      Object.fromEntries(mapped.sections.map((s) => [s.module_key, checked])),
    );
    if (mapped.seo) setApplySeo(checked);
  }

  const notesFor = (key: string) => review.sectionNotes[key] ?? [];
  const noteTargets = [
    ...mapped.sections.map((section) => ({
      id: `revisar-${section.module_key}`,
      label: moduleLabel(section.module_key as ModuleKey),
      count: notesFor(section.module_key).length,
    })),
    ...(mapped.seo
      ? [{ id: "revisar-seo", label: "Google (SEO)", count: notesFor("seo").length }]
      : []),
  ].filter((item) => item.count > 0);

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
              <strong>Pronto, o texto já está no seu site.</strong>{" "}
              <span>{state.success}</span>
            </div>
          </div>
          <Link href={editorHref} className="portal-btn portal-btn-primary portal-btn-sm">
            <span>Ver e ajustar os textos</span>
            <IconArrowRight size={14} />
          </Link>
        </div>
      ) : null}

      <ReviewSummary
        identity={review.identityWarnings}
        noteTargets={noteTargets}
        missing={[...new Set(missingFields.map(missingLabel))]}
      />

      <div className="ai-review-controls">
        <div className="flex flex-wrap items-center gap-2.5">
          {applied ? <StatusChip live label={appliedLabel} /> : null}
          <span className="text-sm text-[var(--portal-muted)]">
            {hasCurrentText
              ? "Cada parte marcada troca o texto de hoje pela sugestão."
              : `As ${siteParts} partes vêm marcadas. Desmarque o que não quiser usar.`}
          </span>
        </div>

        {siteParts > 1 ? (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(true)}
            >
              Marcar todas
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              onClick={() => setAllModules(false)}
            >
              Desmarcar todas
            </button>
          </div>
        ) : null}
      </div>

      <form action={formAction} className="flex flex-col gap-3.5">
        {mapped.sections.map((section) => {
          const current = hasCurrentText ? review.currentSections[section.module_key] : undefined;
          return (
            <ReviewCard
              key={section.module_key}
              id={`revisar-${section.module_key}`}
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
              notes={notesFor(section.module_key)}
              collapsible={hasCurrentText}
            >
              {fieldKeys(section.content).map((key) => (
                <CompareField
                  key={key}
                  label={FIELD_LABELS[key] ?? key}
                  current={current ? formatValue(current[key]) : undefined}
                  suggested={formatValue(section.content[key])}
                />
              ))}
            </ReviewCard>
          );
        })}

        {mapped.seo ? (
          <ReviewCard
            id="revisar-seo"
            title="Como aparece no Google (SEO)"
            description="Título e descrição do resultado de busca."
            checked={applySeo}
            onToggle={setApplySeo}
            checkboxName="apply_seo"
            notes={notesFor("seo")}
            collapsible={false}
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
          <div className="ai-review-profile">
            <div className="ai-review-profile-head">
              <span className="ai-review-profile-icon" aria-hidden="true">
                <IconUser size={16} />
              </span>
              <div>
                <strong>Sugestões para o seu perfil</strong>
                <span>
                  Opcional e separado do site: muda o que está em Meu perfil. Vem
                  desmarcado. Registro, WhatsApp e dados oficiais nunca são
                  alterados pela IA.
                </span>
              </div>
            </div>
            <ReviewCard
              title="Bio, especialidade e formação"
              checked={applyProfile}
              onToggle={setApplyProfile}
              checkboxName="apply_professional"
              collapsible={false}
            >
              {mapped.professional.bio ? (
                <CompareField
                  label="Bio"
                  currentTag="Hoje no perfil"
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
          </div>
        ) : null}

        <div className="ai-review-applybar">
          <span className="ai-review-applybar-count">
            <strong key={totalSelected} className="mc-pop">
              {totalSelected} {totalSelected === 1 ? "parte" : "partes"}
            </strong>{" "}
            {applied
              ? "na última aplicação"
              : totalSelected === 1
                ? "será usada no seu site"
                : "serão usadas no seu site"}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {applied ? (
              <Link href={editorHref} className="portal-btn portal-btn-primary">
                <span>Ver e ajustar os textos</span>
                <IconArrowRight size={14} />
              </Link>
            ) : (
              <Link href={studioHref} className="portal-btn portal-btn-ghost">
                <IconArrowLeft size={14} />
                <span>Voltar</span>
              </Link>
            )}
            <button
              type="submit"
              className={`portal-btn ${applied ? "portal-btn-ghost" : "portal-btn-primary"}`}
              disabled={pending || totalSelected === 0}
            >
              <IconCheck size={15} />
              <span>
                {pending
                  ? "Aplicando…"
                  : applied
                    ? "Aplicar de novo"
                    : "Aplicar ao meu site"}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
