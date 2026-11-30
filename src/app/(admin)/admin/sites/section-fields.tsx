"use client";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { IconPlus, IconTrash } from "@/components/portal/icons";
import type { ModuleKey } from "@/modules/registry";

type SectionFieldsProps = {
  siteId: string;
  moduleKey: string;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
  onContentChange: (content: Record<string, unknown>) => void;
  onSettingsChange: (settings: Record<string, unknown>) => void;
};

export function SectionFields({
  siteId,
  moduleKey,
  content,
  settings,
  onContentChange,
  onSettingsChange,
}: SectionFieldsProps) {
  const key = moduleKey as ModuleKey;

  switch (key) {
    case "hero":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título principal"
            value={stringValue(content.headline)}
            onChange={(headline) => onContentChange({ ...content, headline })}
          />
          <TextAreaField
            label="Texto de apoio"
            value={stringValue(content.support)}
            onChange={(support) => onContentChange({ ...content, support })}
          />
          <StringListField
            label="Destaques curtos (ex.: Online, CRP)"
            values={stringArray(content.badges)}
            onChange={(badges) => onContentChange({ ...content, badges })}
          />
          <ImageUploadField
            label="Imagem principal"
            value={stringValue(content.image_url)}
            target={{ kind: "site", siteId }}
            onChange={(image_url) =>
              onContentChange({ ...content, image_url })
            }
          />
        </div>
      );
    case "recognition":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <ObjectListField
            label="Diferenciais"
            items={objectArray(content.items)}
            fields={[
              { key: "title", label: "Título" },
              { key: "detail", label: "Detalhe" },
            ]}
            emptyItem={{ title: "", detail: "" }}
            onChange={(items) => onContentChange({ ...content, items })}
          />
        </div>
      );
    case "about":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <TextAreaField
            label="Apresentação"
            value={stringValue(content.body)}
            onChange={(body) => onContentChange({ ...content, body })}
          />
          <TextField
            label="Registro profissional (ex.: CRP 06/12345)"
            value={stringValue(content.credential)}
            onChange={(credential) =>
              onContentChange({ ...content, credential })
            }
          />
          <ImageUploadField
            label="Foto da seção Sobre"
            value={stringValue(content.image_url)}
            target={{ kind: "site", siteId }}
            onChange={(image_url) =>
              onContentChange({ ...content, image_url })
            }
          />
        </div>
      );
    case "approach":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <ObjectListField
            label="Pilares"
            items={objectArray(content.pillars)}
            fields={[
              { key: "title", label: "Título" },
              { key: "body", label: "Texto", multiline: true },
            ]}
            emptyItem={{ title: "", body: "" }}
            onChange={(pillars) => onContentChange({ ...content, pillars })}
          />
        </div>
      );
    case "services":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <ObjectListField
            label="Serviços"
            items={objectArray(content.items)}
            fields={[
              { key: "title", label: "Título" },
              { key: "body", label: "Descrição", multiline: true },
            ]}
            emptyItem={{ title: "", body: "" }}
            onChange={(items) => onContentChange({ ...content, items })}
          />
        </div>
      );
    case "specialties":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <StringListField
            label="Especialidades"
            values={stringArray(content.items)}
            onChange={(items) => onContentChange({ ...content, items })}
          />
          <div className="portal-label">
            <span>Estilo de exibição</span>
            <select
              className="portal-input"
              value={stringValue(settings.display) || "tags"}
              onChange={(event) =>
                onSettingsChange({ ...settings, display: event.target.value })
              }
            >
              <option value="tags">Etiquetas</option>
              <option value="cards">Cards</option>
            </select>
          </div>
        </div>
      );
    case "how_it_works":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <ObjectListField
            label="Etapas"
            items={objectArray(content.steps)}
            fields={[
              { key: "title", label: "Título" },
              { key: "body", label: "Descrição", multiline: true },
            ]}
            emptyItem={{ title: "", body: "" }}
            onChange={(steps) => onContentChange({ ...content, steps })}
          />
        </div>
      );
    case "location":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <TextAreaField
            label="Texto"
            value={stringValue(content.body)}
            onChange={(body) => onContentChange({ ...content, body })}
          />
          <fieldset className="grid gap-2">
            <legend className="text-xs font-semibold uppercase tracking-wide text-[var(--portal-muted)]">
              Modalidades
            </legend>
            <div className="flex flex-wrap gap-2">
              {(["in_person", "online"] as const).map((mode) => {
                const modes = stringArray(content.modes);
                const checked = modes.includes(mode);
                return (
                  <label
                    key={mode}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      checked
                        ? "border-[var(--portal-sage)] bg-[var(--portal-sage-soft)] text-[var(--portal-sage)]"
                        : "border-[var(--portal-line-strong)] bg-white text-[var(--portal-ink-soft)]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(event) => {
                        const next = event.target.checked
                          ? [...modes, mode]
                          : modes.filter((item) => item !== mode);
                        onContentChange({ ...content, modes: next });
                      }}
                    />
                    {mode === "in_person" ? "Presencial" : "Online"}
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      );
    case "audience":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <TextAreaField
            label="Texto"
            value={stringValue(content.body)}
            onChange={(body) => onContentChange({ ...content, body })}
          />
        </div>
      );
    case "contact":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <TextField
            label="Cidade"
            value={stringValue(content.city)}
            onChange={(city) => onContentChange({ ...content, city })}
          />
          <TextAreaField
            label="Observação (ex.: horários, estacionamento)"
            value={stringValue(content.note)}
            onChange={(note) => onContentChange({ ...content, note })}
          />
        </div>
      );
    case "education":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <StringListField
            label="Formações"
            values={stringArray(content.items)}
            onChange={(items) => onContentChange({ ...content, items })}
          />
        </div>
      );
    case "faq":
      return (
        <div className="grid gap-3.5">
          <TextField
            label="Título"
            value={stringValue(content.title)}
            onChange={(title) => onContentChange({ ...content, title })}
          />
          <ObjectListField
            label="Perguntas frequentes"
            items={objectArray(content.items)}
            fields={[
              { key: "question", label: "Pergunta" },
              { key: "answer", label: "Resposta", multiline: true },
            ]}
            emptyItem={{ question: "", answer: "" }}
            onChange={(items) => onContentChange({ ...content, items })}
          />
        </div>
      );
    default:
      return (
        <p className="portal-hint">Módulo sem formulário nesta etapa.</p>
      );
  }
}

function TextField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="portal-label">
      <span>{label}</span>
      <input
        className="portal-input"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="portal-label">
      <span>{label}</span>
      <textarea
        className="portal-input min-h-24"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

function StringListField({
  label,
  values,
  onChange,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
}) {
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.84rem] font-semibold text-[var(--portal-ink-soft)]">
          {label}
        </span>
        <button
          type="button"
          className="portal-btn portal-btn-ghost portal-btn-sm"
          onClick={() => onChange([...values, ""])}
        >
          <IconPlus size={13} />
          <span>Adicionar</span>
        </button>
      </div>
      {values.length === 0 ? (
        <p className="portal-hint">Nenhum item adicionado.</p>
      ) : (
        values.map((value, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              className="portal-input"
              value={value}
              onChange={(event) => {
                const next = [...values];
                next[index] = event.target.value;
                onChange(next);
              }}
            />
            <button
              type="button"
              className="mc-icon-btn shrink-0"
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              aria-label="Remover item"
              title="Remover item"
            >
              <IconTrash size={14} />
            </button>
          </div>
        ))
      )}
    </div>
  );
}

function ObjectListField({
  label,
  items,
  fields,
  emptyItem,
  onChange,
}: {
  label: string;
  items: Record<string, string>[];
  fields: Array<{ key: string; label: string; multiline?: boolean }>;
  emptyItem: Record<string, string>;
  onChange: (items: Record<string, string>[]) => void;
}) {
  return (
    <div className="grid gap-2.5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.84rem] font-semibold text-[var(--portal-ink-soft)]">
          {label} ({items.length})
        </span>
        <button
          type="button"
          className="portal-btn portal-btn-ghost portal-btn-sm"
          onClick={() => onChange([...items, { ...emptyItem }])}
        >
          <IconPlus size={13} />
          <span>Adicionar</span>
        </button>
      </div>
      {items.length === 0 ? (
        <p className="portal-hint">Nenhum item cadastrado nesta seção.</p>
      ) : (
        items.map((item, index) => (
          <div
            key={index}
            className="grid gap-2.5 rounded-xl border border-[var(--portal-line)] bg-white p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--portal-muted)]">
                Item {index + 1}
              </span>
              <button
                type="button"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--portal-danger)] hover:underline"
                onClick={() => onChange(items.filter((_, i) => i !== index))}
              >
                <IconTrash size={13} />
                <span>Remover</span>
              </button>
            </div>
            {fields.map((field) =>
              field.multiline ? (
                <TextAreaField
                  key={field.key}
                  label={field.label}
                  value={item[field.key] ?? ""}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...next[index], [field.key]: value };
                    onChange(next);
                  }}
                />
              ) : (
                <TextField
                  key={field.key}
                  label={field.label}
                  value={item[field.key] ?? ""}
                  onChange={(value) => {
                    const next = [...items];
                    next[index] = { ...next[index], [field.key]: value };
                    onChange(next);
                  }}
                />
              ),
            )}
          </div>
        ))
      )}
    </div>
  );
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : "";
}

function stringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

function objectArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is Record<string, unknown> =>
      Boolean(item) && typeof item === "object" && !Array.isArray(item),
    )
    .map((item) => {
      const result: Record<string, string> = {};
      for (const [key, entry] of Object.entries(item)) {
        result[key] = typeof entry === "string" ? entry : "";
      }
      return result;
    });
}
