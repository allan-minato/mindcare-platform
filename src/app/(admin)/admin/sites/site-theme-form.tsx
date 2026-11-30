"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import {
  type ThemeActionState,
  type ThemeSuggestionResult,
} from "@/app/(admin)/admin/sites/theme-actions";
import {
  ThemeShortcuts,
  type ThemeChoice,
} from "@/app/(admin)/admin/sites/theme-shortcuts";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { extractLogoColors } from "@/lib/sites/logo-colors";
import {
  BACKGROUND_TONES,
  CUSTOM_PALETTE,
  DEFAULT_FONT_PAIR,
  DEFAULT_SHAPE,
  FONT_PAIR_META,
  SHAPE_META,
  SHAPE_VALUES,
  THEME_PALETTES,
  fontPairKeys,
  resolveSiteTheme,
  shapeKeys,
  type FontPairKey,
  type LogoDisplay,
  type ShapeKey,
  type SiteTheme,
} from "@/lib/sites/theme";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";

type SiteThemeFormProps = {
  action: (
    state: ThemeActionState,
    formData: FormData,
  ) => Promise<ThemeActionState>;
  initial: SiteTheme;
  templateKey: TemplateKey;
  baseDocument: SiteDocument;
  siteId: string;
  previewHref: string;
  /** Sugestão por IA; ausente quando não há Dossiê de Marca processado. */
  suggestAction?: () => Promise<ThemeSuggestionResult>;
  /** Onde enviar os documentos da IA (mostrado quando não há dossiê). */
  aiHref?: string;
};

const initialState: ThemeActionState = {};

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function SiteThemeForm({
  action,
  initial,
  templateKey,
  baseDocument,
  siteId,
  previewHref,
  suggestAction,
  aiHref,
}: SiteThemeFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useActionToast(pending, state, "Identidade visual salva no rascunho");
  const palettes = THEME_PALETTES[templateKey];
  const tones = BACKGROUND_TONES[templateKey];
  const initialResolved = resolveSiteTheme(templateKey, initial);

  // Valores salvos no rascunho: base para saber se há alterações e para
  // "Descartar". Após salvar, a página revalida e `initial` acompanha.
  const saved = {
    palette: initialResolved.paletteKey,
    customAccent: initial.accent ?? initialResolved.accent,
    fontPair: initialResolved.fontPair,
    logoUrl: initial.logo_url ?? "",
    logoDisplay: initial.logo_display,
    shape: initialResolved.shape,
    background: initialResolved.background.key,
  };

  const [palette, setPalette] = useState(saved.palette);
  const [customAccent, setCustomAccent] = useState(saved.customAccent);
  const [fontPair, setFontPair] = useState<FontPairKey>(saved.fontPair);
  const [logoUrl, setLogoUrl] = useState(saved.logoUrl);
  const [logoDisplay, setLogoDisplay] = useState<LogoDisplay>(
    saved.logoDisplay,
  );
  const [shape, setShape] = useState<ShapeKey>(saved.shape);
  const [background, setBackground] = useState(saved.background);

  const isDirty =
    palette !== saved.palette ||
    (palette === CUSTOM_PALETTE &&
      customAccent.toLowerCase() !== saved.customAccent.toLowerCase()) ||
    fontPair !== saved.fontPair ||
    logoUrl.trim() !== saved.logoUrl.trim() ||
    (logoUrl.trim() !== "" && logoDisplay !== saved.logoDisplay) ||
    shape !== saved.shape ||
    background !== saved.background;

  function discardChanges() {
    setPalette(saved.palette);
    setCustomAccent(saved.customAccent);
    setFontPair(saved.fontPair);
    setLogoUrl(saved.logoUrl);
    setLogoDisplay(saved.logoDisplay);
    setShape(saved.shape);
    setBackground(saved.background);
  }

  function applyChoice(choice: ThemeChoice) {
    setPalette(choice.palette);
    if (choice.palette === CUSTOM_PALETTE && choice.accent) {
      setCustomAccent(choice.accent);
    }
    setFontPair(choice.fontPair);
    setShape(choice.shape);
    setBackground(choice.background);
  }

  const formRef = useRef<HTMLFormElement>(null);
  const { shortcutLabel, shortcutTitle } = useUnsavedChanges(
    isDirty,
    pending,
    formRef,
  );

  // Cores sugeridas a partir do logo (lidas no navegador).
  const [logoColors, setLogoColors] = useState<{ url: string; colors: string[] }>({
    url: "",
    colors: [],
  });
  const trimmedLogo = logoUrl.trim();
  useEffect(() => {
    if (!trimmedLogo) {
      return;
    }
    let cancelled = false;
    extractLogoColors(trimmedLogo).then((colors) => {
      if (!cancelled) {
        setLogoColors({ url: trimmedLogo, colors });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [trimmedLogo]);
  const suggestedColors =
    trimmedLogo && logoColors.url === trimmedLogo ? logoColors.colors : [];

  function applyLogoColor(hex: string) {
    setPalette(CUSTOM_PALETTE);
    setCustomAccent(hex);
  }

  const customValid = HEX_COLOR.test(customAccent);
  const draftTheme: SiteTheme = useMemo(
    () => ({
      palette,
      accent: palette === CUSTOM_PALETTE && customValid ? customAccent : null,
      font_pair: fontPair,
      logo_url: logoUrl.trim() || null,
      logo_display: logoDisplay,
      shape,
      background,
    }),
    [
      palette,
      customAccent,
      customValid,
      fontPair,
      logoUrl,
      logoDisplay,
      shape,
      background,
    ],
  );
  const resolved = resolveSiteTheme(templateKey, draftTheme);

  const previewDocument: SiteDocument = useMemo(
    () => ({
      ...baseDocument,
      site: { ...baseDocument.site, theme: draftTheme },
    }),
    [baseDocument, draftTheme],
  );

  const isDarkTemplate = templateKey === "premium";

  return (
    <div className="theme-workspace">
      <form ref={formRef} action={formAction} className="theme-form">
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <input type="hidden" name="palette" value={palette} />
        <input
          type="hidden"
          name="accent"
          value={palette === CUSTOM_PALETTE ? customAccent : ""}
        />
        <input type="hidden" name="font_pair" value={fontPair} />
        <input type="hidden" name="logo_url" value={logoUrl} />
        <input type="hidden" name="logo_display" value={logoDisplay} />
        <input type="hidden" name="shape" value={shape} />
        <input type="hidden" name="background" value={background} />

        <ThemeShortcuts
          templateKey={templateKey}
          current={{
            palette,
            accent: palette === CUSTOM_PALETTE ? customAccent : null,
            fontPair,
            shape,
            background,
          }}
          onApply={applyChoice}
          suggestAction={suggestAction}
          aiHref={aiHref}
        />

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">1</span>
            Logo
          </legend>
          <p className="seo-legend-desc">
            Opcional. Com o logo, sugerimos as cores da sua marca no passo
            seguinte. Sem logo, o topo do site mostra o seu nome e a aba do
            navegador usa as suas iniciais.
          </p>
          <ImageUploadField
            label="Arquivo do logo"
            value={logoUrl}
            onChange={setLogoUrl}
            target={{ kind: "site", siteId }}
          />
          <p className="portal-hint theme-logo-hint">
            Prefira PNG com fundo transparente, na horizontal.
            {isDarkTemplate
              ? " Este template tem fundo escuro: use a versão clara do logo."
              : " Este template tem fundo claro: use a versão escura do logo."}
          </p>

          {logoUrl ? (
            <div
              className="seo-scope-options theme-logo-options"
              role="radiogroup"
              aria-label="Como mostrar o logo"
            >
              {(
                [
                  {
                    value: "logo_and_name" as const,
                    label: "Logo e nome",
                    hint: "Para logos só com símbolo",
                  },
                  {
                    value: "logo" as const,
                    label: "Só o logo",
                    hint: "Quando o nome já está no logo",
                  },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`seo-scope-option${
                    logoDisplay === option.value ? " is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="logo_display_choice"
                    value={option.value}
                    checked={logoDisplay === option.value}
                    onChange={() => setLogoDisplay(option.value)}
                  />
                  <span className="seo-scope-option-label">{option.label}</span>
                  <span className="seo-scope-option-hint">{option.hint}</span>
                </label>
              ))}
            </div>
          ) : null}
        </fieldset>

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">2</span>
            Cor da marca
          </legend>
          <p className="seo-legend-desc">
            Aparece em detalhes, títulos pequenos, links e botões. Use uma cor
            do seu logo, uma paleta pensada para este template ou a cor exata
            da sua marca.
          </p>

          {suggestedColors.length > 0 ? (
            <div className="theme-logo-colors">
              <span className="theme-logo-colors-label">Do seu logo</span>
              <div className="theme-logo-colors-list">
                {suggestedColors.map((hex) => {
                  const isActive =
                    palette === CUSTOM_PALETTE &&
                    customAccent.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      className={`theme-logo-color${isActive ? " is-active" : ""}`}
                      onClick={() => applyLogoColor(hex)}
                      aria-pressed={isActive}
                      title={`Usar ${hex}`}
                    >
                      <span
                        className="theme-logo-color-dot"
                        style={{ background: hex }}
                        aria-hidden="true"
                      />
                      {hex}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="theme-swatches" role="radiogroup" aria-label="Cor da marca">
            {palettes.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={palette === item.key}
                className={`theme-swatch${palette === item.key ? " is-active" : ""}`}
                onClick={() => setPalette(item.key)}
              >
                <span
                  className="theme-swatch-color"
                  style={{ background: item.accent }}
                  aria-hidden="true"
                />
                <span className="theme-swatch-label">
                  {item.label}
                  {index === 0 ? (
                    <span className="theme-swatch-hint">padrão</span>
                  ) : null}
                </span>
              </button>
            ))}
            <button
              type="button"
              role="radio"
              aria-checked={palette === CUSTOM_PALETTE}
              className={`theme-swatch${palette === CUSTOM_PALETTE ? " is-active" : ""}`}
              onClick={() => setPalette(CUSTOM_PALETTE)}
            >
              <span
                className="theme-swatch-color theme-swatch-custom"
                style={
                  palette === CUSTOM_PALETTE && customValid
                    ? { background: customAccent }
                    : undefined
                }
                aria-hidden="true"
              />
              <span className="theme-swatch-label">Cor própria</span>
            </button>
          </div>

          {palette === CUSTOM_PALETTE ? (
            <div className="theme-custom-color">
              <label htmlFor="theme-accent-picker" className="text-sm font-medium">
                Cor da sua marca
              </label>
              <div className="theme-custom-color-row">
                <input
                  id="theme-accent-picker"
                  type="color"
                  value={customValid ? customAccent : "#000000"}
                  onChange={(event) => setCustomAccent(event.target.value)}
                  className="theme-color-input"
                />
                <input
                  aria-label="Código da cor (hexadecimal)"
                  value={customAccent}
                  onChange={(event) => setCustomAccent(event.target.value.trim())}
                  maxLength={7}
                  placeholder="#5b7fa6"
                  className="portal-input theme-hex-input"
                  spellCheck={false}
                />
              </div>
              {!customValid ? (
                <p className="portal-error">Use o formato #RRGGBB, por exemplo #5b7fa6.</p>
              ) : null}
            </div>
          ) : null}

          {resolved.adjusted && !resolved.isDefaultColor ? (
            <p className="theme-contrast-note">
              <span
                className="theme-contrast-chip"
                style={{ background: resolved.accentText }}
                aria-hidden="true"
              />
              Para manter os textos legíveis, títulos pequenos e links usam um
              tom {isDarkTemplate ? "mais claro" : "mais escuro"} dessa cor (
              {resolved.accentText}). Detalhes decorativos usam a cor original.
            </p>
          ) : null}
        </fieldset>

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">3</span>
            Tipografia
          </legend>
          <p className="seo-legend-desc">
            Combinações prontas de fonte para títulos e texto, testadas para
            leitura confortável.
          </p>
          <div className="theme-fonts" role="radiogroup" aria-label="Tipografia">
            {fontPairKeys.map((key) => {
              const meta = FONT_PAIR_META[key];
              const families = FONT_PAIR_FAMILIES[key];
              const isActive = fontPair === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-font${isActive ? " is-active" : ""}`}
                  onClick={() => setFontPair(key)}
                >
                  <span
                    className="theme-font-sample"
                    style={{ fontFamily: families.display }}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  <span className="theme-font-text">
                    <span className="theme-font-label">
                      {meta.label}
                      {key === DEFAULT_FONT_PAIR[templateKey] ? (
                        <span className="theme-swatch-hint">padrão</span>
                      ) : null}
                    </span>
                    <span
                      className="theme-font-desc"
                      style={{ fontFamily: families.body }}
                    >
                      {meta.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">4</span>
            Formato e fundo
          </legend>
          <p className="seo-legend-desc">
            O formato muda os cantos de botões, fotos e cartões. O fundo define
            o tom do site inteiro.
          </p>

          <span className="theme-group-label">Formato</span>
          <div className="theme-shapes" role="radiogroup" aria-label="Formato">
            {shapeKeys.map((key) => {
              const meta = SHAPE_META[key];
              const values = SHAPE_VALUES[templateKey][key];
              const isActive = shape === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-shape${isActive ? " is-active" : ""}`}
                  onClick={() => setShape(key)}
                  title={meta.description}
                >
                  <span className="theme-shape-sample" aria-hidden="true">
                    <span
                      className="theme-shape-card"
                      style={{ borderRadius: cappedRadius(values.card, 10) }}
                    />
                    <span
                      className="theme-shape-button"
                      style={{ borderRadius: cappedRadius(values.button, 999) }}
                    />
                  </span>
                  <span className="theme-swatch-label">
                    {meta.label}
                    {key === DEFAULT_SHAPE[templateKey] ? (
                      <span className="theme-swatch-hint">padrão</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="theme-group-label">Fundo</span>
          <div className="theme-tones" role="radiogroup" aria-label="Tom do fundo">
            {tones.map((tone, index) => {
              const isActive = background === tone.key;
              return (
                <button
                  key={tone.key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-swatch${isActive ? " is-active" : ""}`}
                  onClick={() => setBackground(tone.key)}
                >
                  <span
                    className="theme-swatch-color theme-tone-color"
                    style={{
                      background: `linear-gradient(135deg, ${tone.surface} 50%, ${tone.surfaceAlt} 50%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="theme-swatch-label">
                    {tone.label}
                    {index === 0 ? (
                      <span className="theme-swatch-hint">padrão</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mc-editor-savebar theme-savebar">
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
                  ? "Alterações não salvas"
                  : "Rascunho sincronizado"}
            </span>
          </div>
          <div className="theme-savebar-actions">
            {isDirty && !pending ? (
              <button
                type="button"
                onClick={discardChanges}
                className="theme-savebar-discard"
              >
                Descartar
              </button>
            ) : null}
            <button
              type="submit"
              disabled={
                pending ||
                !isDirty ||
                (palette === CUSTOM_PALETTE && !customValid)
              }
              className="portal-btn portal-btn-primary portal-btn-sm"
              title={`Salvar identidade visual (${shortcutTitle})`}
            >
              {pending ? "Salvando…" : "Salvar"}
              {pending ? null : (
                <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>
              )}
            </button>
          </div>
        </div>
      </form>

      <div className="theme-preview">
        <LiveSitePreview
          document={previewDocument}
          fullPreviewHref={previewHref}
        />
      </div>
    </div>
  );
}

/** Raio da miniatura do formato, limitado ao tamanho do desenho. */
function cappedRadius(value: string, max: number): string {
  const pixels = Number.parseInt(value, 10);
  if (!Number.isFinite(pixels) || pixels === 0) {
    return "0";
  }
  return `${Math.min(pixels, max)}px`;
}
