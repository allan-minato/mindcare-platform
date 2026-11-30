"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import {
  applySiteGeneration,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { StatusChip } from "@/components/portal";
import {
  IconAlertCircle,
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconLock,
} from "@/components/portal/icons";
import type { MappedDraft } from "@/lib/ai-content/map-to-site-draft";
import { moduleLabel, type ModuleKey } from "@/modules/registry";

const initialState: AiContentActionState = {};

type AiReviewPanelProps = {
  siteId: string;
  portal: "admin" | "app";
  runId: string;
  status: string;
  missingFields: string[];
  mapped: MappedDraft;
  editorHref: string;
};

function previewBlocks(
  content: Record<string, unknown>,
): Array<{ label: string; text: string }> {
  const blocks: Array<{ label: string; text: string }> = [];
  const labelMap: Record<string, string> = {
    headline: "Headline",
    support: "Apoio",
    title: "Título",
    body: "Texto",
    credential: "Credencial",
    city: "Cidade",
    note: "Nota",
    badges: "Selos",
    items: "Itens",
    pillars: "Pilares",
    steps: "Etapas",
  };

  for (const [key, value] of Object.entries(content)) {
    if (key === "image_url" || key === "modes") continue;
    const label = labelMap[key] ?? key;

    if (typeof value === "string" && value.trim()) {
      const clean = value.trim();
      blocks.push({
        label,
        text: clean.length > 360 ? `${clean.slice(0, 360)}…` : clean,
      });
    } else if (Array.isArray(value) && value.length > 0) {
      const formatted = value
        .map((item) => {
          if (typeof item === "string") return item;
          if (item && typeof item === "object") {
            const obj = item as Record<string, unknown>;
            return [obj.title, obj.body ?? obj.detail, obj.question, obj.answer]
              .filter((v) => typeof v === "string" && v.trim())
              .join(" — ");
          }
          return "";
        })
        .filter(Boolean)
        .join(" · ");

      if (formatted) {
        blocks.push({
          label,
          text:
            formatted.length > 380 ? `${formatted.slice(0, 380)}…` : formatted,
        });
      }
    }
  }
  return blocks;
}

function runStatusLabel(status: string) {
  switch (status) {
    case "applied":
      return "Aplicada ao rascunho";
    case "completed":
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
  editorHref,
}: AiReviewPanelProps) {
  const action = applySiteGeneration.bind(null, siteId, portal, runId);
  const [state, formAction, pending] = useActionState(action, initialState);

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

      {/* Review Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <StatusChip
            live={status === "applied"}
            pending={status !== "applied"}
            label={runStatusLabel(status)}
          />
          <span className="text-sm text-[var(--portal-muted)]">
            {totalSelected}{" "}
            {totalSelected === 1 ? "item selecionado" : "itens selecionados"}{" "}
            para aplicar ao rascunho.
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
              {missingFields.slice(0, 12).map((field) => (
                <span key={field} className="beta-pill">
                  {field}
                </span>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-3.5">
        {mapped.sections.map((section) => {
          const checked = Boolean(selectedModules[section.module_key]);
          const blocks = previewBlocks(section.content);
          return (
            <label key={section.module_key} className="mc-ai-review-card">
              <input
                type="checkbox"
                name="modules"
                value={section.module_key}
                checked={checked}
                onChange={(e) =>
                  setSelectedModules((prev) => ({
                    ...prev,
                    [section.module_key]: e.target.checked,
                  }))
                }
                className="mt-1 h-4 w-4 accent-[var(--portal-sage)]"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--portal-ink)]">
                    {moduleLabel(section.module_key as ModuleKey)}
                  </span>
                  <span className="beta-pill">
                    {checked ? "Será aplicado" : "Ignorado"}
                  </span>
                </span>
                <span className="grid gap-2">
                  {blocks.map((block, i) => (
                    <span
                      key={`${block.label}-${i}`}
                      className="block rounded-lg border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] px-3 py-2"
                    >
                      <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-[var(--portal-muted)]">
                        {block.label}
                      </span>
                      <span className="mt-0.5 block whitespace-pre-wrap text-sm leading-relaxed text-[var(--portal-ink-soft)]">
                        {block.text}
                      </span>
                    </span>
                  ))}
                </span>
              </span>
            </label>
          );
        })}

        {mapped.seo ? (
          <label className="mc-ai-review-card">
            <input
              type="checkbox"
              name="apply_seo"
              checked={applySeo}
              onChange={(e) => setApplySeo(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--portal-sage)]"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-sm font-semibold text-[var(--portal-ink)]">
                Metadados de SEO (título e descrição)
              </span>
              <span className="block rounded-lg border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] px-3 py-2 text-sm text-[var(--portal-ink-soft)]">
                <strong className="block text-[var(--portal-ink)]">
                  {mapped.seo.title ?? "—"}
                </strong>
                <span className="block mt-0.5 text-[var(--portal-muted)]">
                  {mapped.seo.description ?? ""}
                </span>
              </span>
            </span>
          </label>
        ) : null}

        {mapped.professional ? (
          <label className="mc-ai-review-card">
            <input
              type="checkbox"
              name="apply_professional"
              checked={applyProfile}
              onChange={(e) => setApplyProfile(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--portal-sage)]"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--portal-ink)]">
                  Sugestões de perfil (bio / especialidade / formação)
                </span>
                <span className="beta-pill">Opcional</span>
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[var(--portal-muted)]">
                <IconLock size={13} className="text-[var(--portal-sage)]" />
                <span>
                  Desmarcado por padrão. CRP, WhatsApp e dados factuais nunca
                  são alterados pela IA.
                </span>
              </span>
              {mapped.professional.bio ? (
                <span className="block rounded-lg border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] px-3 py-2 whitespace-pre-wrap text-sm text-[var(--portal-ink-soft)]">
                  {mapped.professional.bio.slice(0, 380)}
                  {mapped.professional.bio.length > 380 ? "…" : ""}
                </span>
              ) : null}
            </span>
          </label>
        ) : null}

        <div className="portal-form-actions mt-2">
          <Link href={editorHref} className="portal-btn portal-btn-ghost">
            Voltar ao editor
          </Link>
          <button
            type="submit"
            className="portal-btn portal-btn-primary"
            disabled={pending || totalSelected === 0}
          >
            <IconCheck size={15} />
            <span>
              {pending
                ? "Aplicando ao rascunho…"
                : `Aplicar selecionados (${totalSelected})`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
