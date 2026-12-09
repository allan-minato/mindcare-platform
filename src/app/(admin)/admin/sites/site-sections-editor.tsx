"use client";

import {
  startTransition as startActionTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  updateSiteSections,
  type SectionsActionState,
} from "@/app/(admin)/admin/sites/actions";
import { SectionFields } from "@/app/(admin)/admin/sites/section-fields";
import {
  TemplateSwitcher,
  type TemplateSwitcherConfig,
} from "@/app/(admin)/admin/sites/template-switcher";
import {
  IconArrowDown,
  IconArrowUp,
  IconChevronDown,
} from "@/components/portal/icons";
import { SiteEditorWorkspace } from "@/components/site-editor/site-editor-workspace";
import type { LiveEditorSection } from "@/components/site-editor/build-live-document";
import type { SiteDocument } from "@/lib/sites/document";
import type { SiteSection } from "@/lib/sites/schema";
import type { OverlapLevel, TextOverlap } from "@/lib/sites/variety";
import { moduleDescription, moduleLabel } from "@/modules/registry";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";

type SiteSectionsEditorProps = {
  siteId: string;
  sections: SiteSection[];
  baseDocument: SiteDocument;
  fullPreviewHref?: string;
  header?: ReactNode;
  aside?: ReactNode;
  /** Troca de modelo no próprio editor (portal do profissional). */
  templateSwitcher?: TemplateSwitcherConfig;
  /**
   * Campos parecidos demais com o mesmo campo de outro site da plataforma
   * (`section_key` → campos e faixa). Só o aviso: nunca se sabe de quem é o
   * outro site nem o número exato da semelhança.
   */
  textOverlap?: TextOverlap;
  /** Seção para abrir e mostrar ao carregar (vindo do checklist de publicação). */
  openSectionKey?: string;
  /** Campo dentro da seção para focar e destacar (ex.: "items.3.answer"). */
  openFieldPath?: string;
};

/** Valor no caminho "items.3.answer" dentro do conteúdo da seção. */
function valueAtPath(content: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((value, key) => {
    if (Array.isArray(value)) return value[Number(key)];
    if (value && typeof value === "object") return (value as Record<string, unknown>)[key];
    return undefined;
  }, content);
}

type OverlapEntry = { field: string; level: OverlapLevel };

const OVERLAP_FIELD_LABEL: Record<string, string> = {
  headline: "título principal",
  support: "texto de apoio",
  body: "texto",
  title: "título",
};

/** Faixa mostrada ao profissional: nome, pontinhos e o que fazer. */
const OVERLAP_LEVEL: Record<OverlapLevel, { label: string; dots: string; tip: string }> = {
  alta: {
    label: "Muito parecido",
    dots: "●●●",
    tip: "Quase igual ao de outro site da plataforma. Vale reescrever: troque o começo da frase ou o tema principal, com as suas palavras.",
  },
  media: {
    label: "Parecido",
    dots: "●●○",
    tip: "Muitas palavras em comum com outro site da plataforma. Um ajuste já resolve: troque algumas expressões por outras que você usaria.",
  },
};

function overlapFieldsList(fields: string[]): string {
  const labels = fields.map((field) => OVERLAP_FIELD_LABEL[field] ?? field);
  return labels.length > 1
    ? `${labels.slice(0, -1).join(", ")} e ${labels[labels.length - 1]}`
    : labels[0] ?? "";
}

/**
 * Dica para escrever com as próprias palavras. De propósito não oferece
 * "pedir à IA": ela leu os mesmos materiais e tende a repetir o parecido.
 */
const OVERLAP_WRITING_HINT: Record<string, string> = {
  headline:
    "Dica: como você explicaria o seu trabalho, em uma frase, para alguém que acabou de conhecer?",
  support:
    "Dica: diga para quem você atende e como é o seu jeito de acompanhar, do jeito que você fala no consultório.",
  body: "Dica: conte algo que só você viveu, como por que escolheu essa área ou o que você observa nos seus atendimentos.",
  title: "Dica: use uma expressão que você costuma usar com os seus pacientes.",
};

/** Leva o cursor ao fim do campo marcado, para reescrever na hora. */
function focusOverlapField(section: LiveEditorSection, field: string) {
  const card = document.getElementById(`editor-section-${section.id}`);
  const value = section.content[field];
  if (!card || typeof value !== "string") return;
  const target = [...card.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")].find(
    (element) => element.value === value,
  );
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.focus({ preventScroll: true });
  target.setSelectionRange(target.value.length, target.value.length);
}

/** A faixa mais alta entre os avisos que ainda valem. */
function topLevel(entries: OverlapEntry[]): OverlapLevel {
  return entries.some((entry) => entry.level === "alta") ? "alta" : "media";
}

const initialState: SectionsActionState = {};

function serializeSections(list: LiveEditorSection[]) {
  return JSON.stringify(
    list.map((s) => ({
      id: s.id,
      is_visible: s.is_visible,
      content: cleanContent(s.content),
      settings: s.settings,
    })),
  );
}

export function SiteSectionsEditor({
  siteId,
  sections: initialSections,
  baseDocument,
  fullPreviewHref,
  header,
  aside,
  templateSwitcher,
  textOverlap = {},
  openSectionKey,
  openFieldPath,
}: SiteSectionsEditorProps) {
  const action = updateSiteSections.bind(null, siteId);
  const [state, formAction, pending] = useActionState(action, initialState);

  const mappedInitial = useMemo<LiveEditorSection[]>(
    () =>
      initialSections.map((section) => ({
        id: section.id,
        module_key: section.module_key,
        section_key: section.section_key,
        is_visible: section.is_visible,
        content: section.content,
        settings: section.settings,
      })),
    [initialSections],
  );

  const [sections, setSections] = useState<LiveEditorSection[]>(mappedInitial);

  // Avisos de texto parecido que ainda valem: some assim que o campo é editado.
  const activeOverlap = (section: LiveEditorSection): OverlapEntry[] => {
    const initial = mappedInitial.find((item) => item.id === section.id);
    return (textOverlap[section.section_key] ?? []).filter(
      (entry) => initial?.content[entry.field] === section.content[entry.field],
    );
  };

  // Modelo mostrado na prévia: o atual, ou um que a pessoa está testando.
  const savedTemplate = templateSwitcher?.current ?? baseDocument.site.template.key;
  const [previewTemplate, setPreviewTemplate] = useState(savedTemplate);
  const [lastSavedTemplate, setLastSavedTemplate] = useState(savedTemplate);
  if (lastSavedTemplate !== savedTemplate) {
    setLastSavedTemplate(savedTemplate);
    setPreviewTemplate(savedTemplate);
  }
  const previewBaseDocument = useMemo<SiteDocument>(
    () =>
      previewTemplate === baseDocument.site.template.key
        ? baseDocument
        : {
            ...baseDocument,
            site: {
              ...baseDocument.site,
              template: { ...baseDocument.site.template, key: previewTemplate },
              // O logo acompanha; cores e fontes escolhidas são do modelo atual.
              theme: {
                logo_url: (baseDocument.site.theme as Record<string, unknown>)?.logo_url ?? null,
                logo_display:
                  (baseDocument.site.theme as Record<string, unknown>)?.logo_display ?? null,
              },
            },
          },
    [baseDocument, previewTemplate],
  );
  const requestedSection = openSectionKey
    ? mappedInitial.find((section) => section.section_key === openSectionKey)
    : undefined;
  const firstOpen = requestedSection ?? mappedInitial[0];
  const [focusSectionKey, setFocusSectionKey] = useState<string | null>(
    firstOpen?.section_key ?? null,
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() =>
    firstOpen ? { [firstOpen.id]: true } : {},
  );
  // Veio de "Resolver": leva a pessoa direto à seção e, se houver, ao campo
  // exato (aberto, em foco e destacado por alguns segundos).
  const requestedId = requestedSection?.id;
  const requestedKey = requestedSection?.section_key;
  const requestedValue =
    requestedSection && openFieldPath ? valueAtPath(requestedSection.content, openFieldPath) : undefined;
  useEffect(() => {
    if (!requestedId) return;
    const timer = window.setTimeout(() => {
      // Pedido novo sem remontar (ex.: link para outra seção na mesma página).
      setExpandedIds((current) => (current[requestedId] ? current : { ...current, [requestedId]: true }));
      if (requestedKey) setFocusSectionKey(requestedKey);
      const card = document.getElementById(`editor-section-${requestedId}`);
      const field =
        card && typeof requestedValue === "string" && requestedValue.trim()
          ? [...card.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input, textarea")].find(
              (element) => element.value === requestedValue,
            )
          : undefined;
      if (!field) {
        card?.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
      field.scrollIntoView({ behavior: "smooth", block: "center" });
      field.focus({ preventScroll: true });
      field.classList.add("mc-field-attention");
      window.setTimeout(() => field.classList.remove("mc-field-attention"), 4500);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [requestedId, requestedKey, requestedValue]);

  const initialSnapshot = useMemo(
    () => serializeSections(mappedInitial),
    [mappedInitial],
  );
  const currentSnapshot = useMemo(
    () => serializeSections(sections),
    [sections],
  );
  const isDirty = currentSnapshot !== initialSnapshot;
  const visibleCount = sections.filter((s) => s.is_visible).length;
  const formRef = useRef<HTMLFormElement>(null);
  // Avisa antes de perder alterações; Ctrl/⌘+S salva o rascunho.
  // Salva o rascunho sozinho poucos segundos depois de cada mudança.
  const { shortcutLabel, shortcutTitle, autoSubmitted, markManualSave } = useUnsavedChanges(
    isDirty,
    pending,
    formRef,
    { changeKey: currentSnapshot, enabled: sections.length > 0 },
  );
  // Só avisa com "salvo" quando a pessoa clicou para salvar.
  useActionToast(pending, state, () => (autoSubmitted.current ? null : "Rascunho salvo"));

  function moveSection(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= sections.length) {
      return;
    }
    setSections((current) => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }

  // Move e mantém a seção à vista (o cartão troca de lugar na lista).
  function moveSectionAndFollow(section: LiveEditorSection, index: number, direction: -1 | 1) {
    moveSection(index, direction);
    setFocusSectionKey(section.section_key);
    window.setTimeout(() => {
      document
        .getElementById(`editor-section-${section.id}`)
        ?.querySelector(".mc-section-order")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  function toggleExpand(section: LiveEditorSection) {
    setExpandedIds((prev) => {
      const nextOpen = !prev[section.id];
      if (nextOpen) {
        setFocusSectionKey(section.section_key);
      }
      return { ...prev, [section.id]: nextOpen };
    });
  }

  function jumpToSection(section: LiveEditorSection) {
    setFocusSectionKey(section.section_key);
    setExpandedIds((prev) => ({ ...prev, [section.id]: true }));
    const el = document.getElementById(`editor-section-${section.id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  const allExpanded =
    sections.length > 0 && sections.every((s) => Boolean(expandedIds[s.id]));

  function toggleExpandAll() {
    if (allExpanded) {
      setExpandedIds({});
    } else {
      const next: Record<string, boolean> = {};
      for (const s of sections) next[s.id] = true;
      setExpandedIds(next);
    }
  }

  return (
    <SiteEditorWorkspace
      baseDocument={previewBaseDocument}
      sections={sections}
      fullPreviewHref={fullPreviewHref}
      focusSectionKey={focusSectionKey}
      header={header}
      aside={aside}
    >
      <form
        ref={formRef}
        onSubmit={(event) => {
          // Envia sem o reset automático do <form action>: ele descartaria o
          // que a pessoa digitar enquanto o rascunho está sendo salvo.
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startActionTransition(() => formAction(data));
        }}
        className="grid gap-5"
      >
        <input type="hidden" name="sections" value={currentSnapshot} />

        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="portal-section-title" style={{ fontSize: "1.18rem" }}>
              Seções da página inicial
            </h2>
            <p className="portal-section-desc">
              {visibleCount} de {sections.length} visíveis · edite e acompanhe
              na prévia ao vivo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {templateSwitcher ? (
              <TemplateSwitcher
                config={templateSwitcher}
                preview={previewTemplate}
                onPreview={setPreviewTemplate}
              />
            ) : null}
            <button
              type="button"
              onClick={toggleExpandAll}
              className="portal-btn portal-btn-ghost portal-btn-sm"
            >
              {allExpanded ? "Recolher todas" : "Expandir todas"}
            </button>
          </div>
        </div>

        {/* Texto parecido com o de outros sites da plataforma */}
        {(() => {
          const flagged = sections.filter((section) => activeOverlap(section).length > 0);
          if (flagged.length === 0) return null;
          return (
            <div className="overlap-summary" role="status" data-tour="parecidos">
              <span className="overlap-summary-icon" aria-hidden="true">≈</span>
              <div>
                <p className="overlap-summary-title">
                  {flagged.length === 1
                    ? "1 trecho do seu site está parecido com o de outro site da plataforma"
                    : `${flagged.length} trechos do seu site estão parecidos com os de outros sites da plataforma`}
                </p>
                <p className="overlap-summary-body">
                  Vários sites nascem de materiais parecidos. Reescrever com as suas palavras deixa o
                  site com a sua cara e ajuda no Google, que valoriza texto original.
                </p>
                <div className="overlap-summary-links">
                  {flagged.map((section) => {
                    const level = OVERLAP_LEVEL[topLevel(activeOverlap(section))];
                    return (
                      <button
                        key={section.id}
                        type="button"
                        onClick={() => jumpToSection(section)}
                        title={`${level.label}: ${level.tip}`}
                      >
                        {moduleLabel(section.module_key)}
                        <span className="overlap-dots" aria-label={level.label}>
                          {level.dots}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Quick Section Outline Bar */}
        {sections.length > 1 ? (
          <div
            className="mc-editor-outline"
            data-tour="atalhos"
            role="navigation"
            aria-label="Atalhos de seções"
          >
            {sections.map((section, idx) => (
              <button
                key={section.id}
                type="button"
                className="mc-outline-chip"
                data-active={
                  focusSectionKey === section.section_key ? "true" : "false"
                }
                data-hidden={!section.is_visible ? "true" : "false"}
                onClick={() => jumpToSection(section)}
              >
                <span className="opacity-55">{idx + 1}.</span>
                <span>{moduleLabel(section.module_key)}</span>
              </button>
            ))}
          </div>
        ) : null}

        {/* Accordion Section Cards */}
        <div className="grid gap-3">
          {sections.map((section, index) => {
            const expanded = Boolean(expandedIds[section.id]);
            return (
              <section
                id={`editor-section-${section.id}`}
                key={section.id}
                className="mc-section-card"
                data-tour={index === 0 ? "secao" : undefined}
                data-expanded={expanded ? "true" : "false"}
                data-hidden={!section.is_visible ? "true" : "false"}
                onFocusCapture={() => setFocusSectionKey(section.section_key)}
              >
                <div
                  className="mc-section-card-head"
                  onClick={(event) => {
                    // A faixa toda abre e fecha; o interruptor e os botões têm ação própria.
                    if ((event.target as HTMLElement).closest("button, label, input")) return;
                    toggleExpand(section);
                  }}
                >
                  <button
                    type="button"
                    className="mc-section-toggle"
                    aria-expanded={expanded}
                    onClick={() => toggleExpand(section)}
                  >
                    <span className="mc-section-index">{index + 1}</span>
                    <span className="grid min-w-0">
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--portal-ink)]">
                          {moduleLabel(section.module_key)}
                        </span>
                        {section.is_visible ? null : (
                          <span className="mc-section-hidden-badge">Oculta</span>
                        )}
                        {(() => {
                          const entries = activeOverlap(section);
                          if (entries.length === 0) return null;
                          const levelKey = topLevel(entries);
                          const level = OVERLAP_LEVEL[levelKey];
                          return (
                            <span className="overlap-badge" data-level={levelKey} data-tip={level.tip}>
                              {level.label}
                              <span className="overlap-dots" aria-hidden="true">
                                {level.dots}
                              </span>
                            </span>
                          );
                        })()}
                      </span>
                      <span className="mc-section-desc">
                        {moduleDescription(section.module_key)}
                      </span>
                    </span>
                  </button>

                  <div className="mc-section-head-actions">
                    <label
                      className="mc-section-visibility"
                      data-tour={index === 0 ? "visibilidade" : undefined}
                      title={
                        section.is_visible
                          ? "Aparece no site. Desligue para ocultar esta seção."
                          : "Oculta no site. Ligue para mostrar esta seção."
                      }
                    >
                      <span className="mc-switch">
                        <input
                          type="checkbox"
                          checked={section.is_visible}
                          aria-label={`Mostrar ${moduleLabel(section.module_key)} no site`}
                          onChange={(event) => {
                            const visible = event.target.checked;
                            setSections((current) =>
                              current.map((item, itemIndex) =>
                                itemIndex === index
                                  ? { ...item, is_visible: visible }
                                  : item,
                              ),
                            );
                          }}
                        />
                        <span className="mc-switch-track" aria-hidden="true" />
                      </span>
                      <span className="mc-section-visibility-label" aria-hidden="true">
                        {section.is_visible ? "No site" : "Oculta"}
                      </span>
                    </label>

                    <button
                      type="button"
                      className="mc-section-chevron"
                      data-open={expanded ? "true" : undefined}
                      onClick={() => toggleExpand(section)}
                      aria-label={expanded ? "Fechar seção" : "Abrir seção"}
                      title={expanded ? "Fechar" : "Abrir"}
                    >
                      <IconChevronDown size={16} />
                    </button>
                  </div>
                </div>

                {expanded ? (
                  <div className="mc-section-card-body">
                    {(() => {
                      const entries = activeOverlap(section);
                      if (entries.length === 0) return null;
                      const levelKey = topLevel(entries);
                      const level = OVERLAP_LEVEL[levelKey];
                      return (
                        <div className="overlap-note" data-level={levelKey}>
                          <p>
                            <strong>
                              {level.label} <span aria-hidden="true">{level.dots}</span>
                            </strong>{" "}
                            · O {overlapFieldsList(entries.map((entry) => entry.field))} desta seção.{" "}
                            {level.tip}
                          </p>
                          <p className="overlap-note-hint">
                            {OVERLAP_WRITING_HINT[entries[0].field] ?? OVERLAP_WRITING_HINT.body}
                          </p>
                          <button
                            type="button"
                            className="overlap-note-link"
                            onClick={() => focusOverlapField(section, entries[0].field)}
                          >
                            Reescrever agora
                          </button>
                        </div>
                      );
                    })()}
                    <SectionFields
                      siteId={siteId}
                      moduleKey={section.module_key}
                      content={section.content}
                      settings={section.settings}
                      fallbackPhotoUrl={baseDocument.professional?.photo_url ?? ""}
                      onContentChange={(content) => {
                        setSections((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, content } : item,
                          ),
                        );
                      }}
                      onSettingsChange={(settings) => {
                        setSections((current) =>
                          current.map((item, itemIndex) =>
                            itemIndex === index ? { ...item, settings } : item,
                          ),
                        );
                      }}
                    />
                    <div className="mc-section-order">
                      <span>
                        Posição no site: <strong>{index + 1}</strong> de {sections.length}
                      </span>
                      <div className="mc-section-order-actions">
                        <button
                          type="button"
                          className="portal-btn portal-btn-ghost portal-btn-sm"
                          disabled={index === 0}
                          onClick={() => moveSectionAndFollow(section, index, -1)}
                        >
                          <IconArrowUp size={14} />
                          <span>Subir</span>
                        </button>
                        <button
                          type="button"
                          className="portal-btn portal-btn-ghost portal-btn-sm"
                          disabled={index === sections.length - 1}
                          onClick={() => moveSectionAndFollow(section, index, 1)}
                        >
                          <IconArrowDown size={14} />
                          <span>Descer</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>

        {/* Floating Sticky Save Bar */}
        <div className="mc-editor-savebar" data-tour="salvar" data-dirty={isDirty && !pending ? "true" : undefined} data-saving={pending ? "true" : undefined}>
          <div className="mc-editor-savebar-status">
            <span
              className={`mc-editor-savebar-dot${
                isDirty ? " mc-editor-savebar-dot-dirty" : ""
              }`}
              aria-hidden="true"
            />
            <span>
              {pending
                ? "Salvando no rascunho…"
                : isDirty
                  ? "Alterações feitas · salvando em instantes"
                  : "Tudo salvo no rascunho"}
            </span>
          </div>
          <button
            type="submit"
            disabled={pending || sections.length === 0}
            onClick={markManualSave}
            className="portal-btn portal-btn-primary portal-btn-sm"
            title={`Salvar rascunho agora (${shortcutTitle})`}
          >
            {pending ? "Salvando…" : "Salvar rascunho"}
            {pending ? null : (
              <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>
            )}
          </button>
        </div>
      </form>
    </SiteEditorWorkspace>
  );
}

function cleanContent(content: Record<string, unknown>) {
  const next: Record<string, unknown> = { ...content };
  for (const [key, value] of Object.entries(next)) {
    if (
      Array.isArray(value) &&
      value.every((item) => typeof item === "string")
    ) {
      next[key] = value
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }
  }
  return next;
}
