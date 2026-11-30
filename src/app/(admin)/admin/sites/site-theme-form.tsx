"use client";

import { useActionState, useMemo, useState } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type ThemeActionState } from "@/app/(admin)/admin/sites/theme-actions";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import {
  CUSTOM_PALETTE,
  DEFAULT_FONT_PAIR,
  FONT_PAIR_META,
  THEME_PALETTES,
  fontPairKeys,
  resolveSiteTheme,
  type FontPairKey,
  type LogoDisplay,
  type SiteTheme,
} from "@/lib/sites/theme";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";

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
}: SiteThemeFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const palettes = THEME_PALETTES[templateKey];
  const initialResolved = resolveSiteTheme(templateKey, initial);

  const [palette, setPalette] = useState(initialResolved.paletteKey);
  const [customAccent, setCustomAccent] = useState(
    initial.accent ?? initialResolved.accent,
  );
  const [fontPair, setFontPair] = useState<FontPairKey>(
    initialResolved.fontPair,
  );
  const [logoUrl, setLogoUrl] = useState(initial.logo_url ?? "");
  const [logoDisplay, setLogoDisplay] = useState<LogoDisplay>(
    initial.logo_display,
  );

  const customValid = HEX_COLOR.test(customAccent);
  const draftTheme: SiteTheme = useMemo(
    () => ({
      palette,
      accent: palette === CUSTOM_PALETTE && customValid ? customAccent : null,
      font_pair: fontPair,
      logo_url: logoUrl.trim() || null,
      logo_display: logoDisplay,
    }),
    [palette, customAccent, customValid, fontPair, logoUrl, logoDisplay],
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
      <form action={formAction} className="theme-form">
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}
        {state.saved ? (
          <div className="seo-banner seo-banner-success" role="status">
            <strong>Identidade visual salva no rascunho.</strong>
            <span> Publique o site de novo para ela ir ao ar.</span>
          </div>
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

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">1</span>
            Cor da marca
          </legend>
          <p className="seo-legend-desc">
            Aparece em detalhes, títulos pequenos, links e botões. Escolha uma
            paleta pensada para este template ou use a cor da sua marca.
          </p>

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
            <span className="seo-legend-step">2</span>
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
            <span className="seo-legend-step">3</span>
            Logo
          </legend>
          <p className="seo-legend-desc">
            Opcional. Sem logo, o topo do site mostra o nome do profissional. O
            logo também vira o ícone da aba do navegador; sem ele, usamos as
            iniciais na cor da marca.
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

        <div className="theme-submit-row">
          <button
            type="submit"
            disabled={pending || (palette === CUSTOM_PALETTE && !customValid)}
            className="portal-btn portal-btn-primary disabled:opacity-60"
          >
            {pending ? "Salvando…" : "Salvar identidade visual"}
          </button>
          {state.saved && !pending ? (
            <span className="theme-saved-inline" role="status">
              Salvo no rascunho
            </span>
          ) : null}
          {state.error && !pending ? (
            <span className="portal-error">{state.error}</span>
          ) : null}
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
