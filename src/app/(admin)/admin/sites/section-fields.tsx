"use client";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { IconPlus, IconTrash } from "@/components/portal/icons";
import type { ModuleKey } from "@/modules/registry";
import { PhotoFocusField } from "@/app/(admin)/admin/sites/photo-focus-field";
import { SECTION_LAYOUT_OPTIONS, type LayoutOption } from "@/modules/layouts";

type SectionFieldsProps = {
  siteId: string;
  moduleKey: string;
  content: Record<string, unknown>;
  settings: Record<string, unknown>;
  onContentChange: (content: Record<string, unknown>) => void;
  onSettingsChange: (settings: Record<string, unknown>) => void;
  /** Foto do perfil: a abertura usa quando a seção não tem imagem própria. */
  fallbackPhotoUrl?: string;
};

/** Campos da seção, com o seletor de formato no topo quando a seção tem formatos. */
export function SectionFields(props: SectionFieldsProps) {
  const options = SECTION_LAYOUT_OPTIONS[props.moduleKey as ModuleKey];
  if (!options) {
    return <ModuleFields {...props} />;
  }
  // Sem escolha salva, vale o padrão do modelo (que varia de um modelo para outro).
  const current = typeof props.settings.layout === "string" ? props.settings.layout : "";
  return (
    <div className="grid gap-4">
      <LayoutPicker
        moduleKey={props.moduleKey}
        options={options}
        value={current}
        hasPhoto={typeof props.content.image_url === "string" && props.content.image_url.trim() !== ""}
        onChange={(layout) => props.onSettingsChange({ ...props.settings, layout })}
      />
      <ModuleFields {...props} />
    </div>
  );
}

/** Formatos com um desenho pequeno de cada um: escolher é ver. */
function LayoutPicker({
  moduleKey,
  options,
  value,
  hasPhoto,
  onChange,
}: {
  moduleKey: string;
  options: LayoutOption[];
  value: string;
  hasPhoto: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="portal-label">
      <span>
        Formato da seção
        {value ? null : <em className="layout-picker-default"> · usando o padrão do modelo</em>}
      </span>
      <div className="layout-picker" role="radiogroup" aria-label="Formato da seção">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            className="layout-option"
            data-selected={option.value === value ? "true" : undefined}
            title={option.hint}
            onClick={() => onChange(option.value)}
          >
            <LayoutSketch moduleKey={moduleKey} layout={option.value} />
            <span>{option.label}</span>
            {option.noPhoto ? <small className="layout-option-note">sem foto</small> : null}
          </button>
        ))}
      </div>
      {hasPhoto && options.find((option) => option.value === value)?.noPhoto ? (
        <p className="portal-hint layout-picker-warning">
          Este formato não mostra a foto da seção. Para ela aparecer no site, escolha um
          formato com foto.
        </p>
      ) : null}
    </div>
  );
}

/** Esboço em SVG de cada formato (texto = linhas, foto = bloco). */
function LayoutSketch({ moduleKey, layout }: { moduleKey: string; layout: string }) {
  const text = (x: number, y: number, w: number) => (
    <>
      <rect x={x} y={y} width={w} height={3} rx={1.5} className="sk-strong" />
      <rect x={x} y={y + 6} width={w * 0.8} height={2} rx={1} />
      <rect x={x} y={y + 10} width={w * 0.65} height={2} rx={1} />
    </>
  );
  const photo = (x: number, y: number, w: number, h: number, round = false) => (
    <rect x={x} y={y} width={w} height={h} rx={round ? Math.min(w, h) / 2 : 2} className="sk-photo" />
  );
  let body: React.ReactNode = null;

  if (moduleKey === "hero") {
    if (layout === "fundo") body = <>{photo(2, 2, 56, 36)}{text(8, 14, 26)}</>;
    else if (layout === "centro") body = text(17, 13, 26);
    else if (layout === "circulo") body = <>{photo(23, 3, 14, 14, true)}{text(17, 21, 26)}</>;
    else if (layout === "texto-foto-texto")
      body = (
        <>
          <rect x={12} y={3} width={36} height={3} rx={1.5} className="sk-strong" />
          {photo(6, 10, 48, 15)}
          <rect x={12} y={29} width={36} height={2} rx={1} />
          <rect x={18} y={33} width={24} height={3} rx={1.5} className="sk-strong" />
        </>
      );
    else body = <>{text(5, 13, 26)}{photo(36, 6, 19, 28)}</>;
  } else if (moduleKey === "about") {
    if (layout === "texto") body = <>{text(10, 8, 40)}{text(10, 22, 34)}</>;
    else if (layout === "foto-larga") body = <>{photo(6, 4, 48, 14)}{text(10, 23, 40)}</>;
    else if (layout === "texto-foto-texto")
      body = (
        <>
          <rect x={10} y={3} width={40} height={3} rx={1.5} className="sk-strong" />
          <rect x={10} y={9} width={32} height={2} rx={1} />
          {photo(6, 14, 48, 12)}
          <rect x={10} y={30} width={40} height={2} rx={1} />
          <rect x={10} y={34} width={28} height={2} rx={1} />
        </>
      );
    else {
      const left = layout === "foto-esquerda";
      body = <>{photo(left ? 5 : 36, 6, 19, 28)}{text(left ? 29 : 5, 13, 26)}</>;
    }
  } else if (moduleKey === "faq") {
    body =
      layout === "aberta"
        ? [5, 19].map((y) => (
            <g key={y}>
              <rect x={6} y={y} width={36} height={3} rx={1.5} className="sk-strong" />
              <rect x={6} y={y + 6} width={46} height={2} rx={1} />
              <rect x={6} y={y + 10} width={34} height={2} rx={1} />
            </g>
          ))
        : [7, 17, 27].map((y) => (
            <g key={y}>
              <rect x={6} y={y} width={36} height={3} rx={1.5} className="sk-strong" />
              <rect x={50} y={y} width={4} height={3} rx={1} className="sk-strong" />
              <rect x={6} y={y + 6} width={48} height={0.8} />
            </g>
          ));
  } else if (layout === "lista") {
    body = [8, 18, 28].map((y) => (
      <g key={y}>
        <rect x={6} y={y} width={22} height={3} rx={1.5} className="sk-strong" />
        <rect x={32} y={y} width={22} height={2} rx={1} />
        <rect x={6} y={y + 6} width={48} height={0.8} />
      </g>
    ));
  } else if (layout === "colunas") {
    body = [5, 23, 41].map((x) => <g key={x}>{text(x, 12, 14)}</g>);
  } else if (layout === "numerada") {
    body = [6, 18, 30].map((y, index) => (
      <g key={y}>
        <text x={6} y={y + 6} className="sk-num">
          {index + 1}
        </text>
        <rect x={16} y={y} width={26} height={3} rx={1.5} className="sk-strong" />
        <rect x={16} y={y + 5} width={36} height={2} rx={1} />
      </g>
    ));
  } else if (layout === "linha") {
    body = (
      <>
        <rect x={9.6} y={8} width={0.8} height={26} />
        {[6, 18, 30].map((y) => (
          <g key={y}>
            <circle cx={10} cy={y + 2} r={2.6} className="sk-dot" />
            <rect x={17} y={y} width={26} height={3} rx={1.5} className="sk-strong" />
            <rect x={17} y={y + 5} width={34} height={2} rx={1} />
          </g>
        ))}
      </>
    );
  } else {
    body = [4, 22, 40].map((x) => (
      <g key={x}>
        <rect x={x} y={8} width={16} height={24} rx={2.5} className="sk-card" />
        {text(x + 3, 13, 10)}
      </g>
    ));
  }
  return (
    <svg viewBox="0 0 60 40" className="layout-sketch" aria-hidden="true">
      {body}
    </svg>
  );
}

function ModuleFields({
  siteId,
  moduleKey,
  content,
  settings,
  onContentChange,
  onSettingsChange,
  fallbackPhotoUrl,
}: SectionFieldsProps) {
  const key = moduleKey as ModuleKey;
  const focusField = (imageUrl: string, hidden: boolean) =>
    imageUrl && !hidden ? (
      <PhotoFocusField imageUrl={imageUrl} settings={settings} onSettingsChange={onSettingsChange} />
    ) : null;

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
          {focusField(stringValue(content.image_url) || (fallbackPhotoUrl ?? ""), settings.layout === "centro")}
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
          {focusField(stringValue(content.image_url), settings.layout === "texto")}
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
