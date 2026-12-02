import type { SiteDocument } from "@/lib/sites/document";
import {
  resolveDocumentTheme,
  type ResolvedSiteTheme,
} from "@/lib/sites/theme";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";

function colorVars(theme: ResolvedSiteTheme): string[] {
  switch (theme.templateKey) {
    case "acolhedor":
      return [
        `--ac-gold: ${theme.accent}`,
        `--ac-gold-rgb: ${theme.accentRgb}`,
        `--ac-gold-deep: ${theme.accentText}`,
        `--ac-gold-on-dark: ${theme.accentOnDark}`,
        `--ac-on-gold: ${theme.onAccent}`,
      ];
    case "minimalista":
      return [
        `--mn-accent: ${theme.accentText}`,
        `--mn-on-accent: ${theme.onAccent}`,
        `--mn-kicker: ${theme.accentText}`,
      ];
    case "premium":
      return [
        `--pr-accent: ${theme.accentText}`,
        `--pr-accent-rgb: ${theme.accentRgb}`,
        `--pr-on-accent: ${theme.onAccent}`,
      ];
    case "assinatura":
      return [
        `--as-accent: ${theme.accentText}`,
        `--as-accent-rgb: ${theme.accentRgb}`,
        `--as-on-accent: ${theme.onAccent}`,
      ];
    case "revista":
      return [
        `--rv-accent: ${theme.accentText}`,
        `--rv-accent-rgb: ${theme.accentRgb}`,
        `--rv-accent-on-dark: ${theme.accentOnDark}`,
        `--rv-on-accent: ${theme.onAccent}`,
      ];
  }
}

function shapeVars(theme: ResolvedSiteTheme): string[] {
  const { button, card, pill } = theme.shapeValues;
  switch (theme.templateKey) {
    case "acolhedor":
      return [
        `--ac-radius: ${button}`,
        `--ac-radius-lg: ${card}`,
        `--ac-radius-pill: ${pill}`,
      ];
    case "minimalista":
      return [`--mn-radius-btn: ${button}`, `--mn-radius-card: ${card}`];
    case "premium":
      return [
        `--pr-radius-btn: ${button}`,
        `--pr-radius-card: ${card}`,
        `--pr-radius-pill: ${pill}`,
      ];
    case "assinatura":
      return [
        `--as-radius-btn: ${button}`,
        `--as-radius-card: ${card}`,
        `--as-radius-pill: ${pill}`,
      ];
    case "revista":
      return [
        `--rv-radius-btn: ${button}`,
        `--rv-radius-card: ${card}`,
        `--rv-radius-pill: ${pill}`,
      ];
  }
}

function rgbChannels(hex: string): string {
  const value = hex.replace("#", "");
  return [0, 2, 4]
    .map((index) => Number.parseInt(value.slice(index, index + 2), 16))
    .join(" ");
}

function backgroundVars(theme: ResolvedSiteTheme): string[] {
  const { surface, surfaceAlt } = theme.background;
  switch (theme.templateKey) {
    case "acolhedor":
      return [`--ac-paper: ${surface}`, `--ac-paper-warm: ${surfaceAlt}`];
    case "minimalista":
      return [
        `--mn-bg: ${surface}`,
        `--mn-bg-rgb: ${rgbChannels(surface)}`,
        `--mn-nav-bg: ${surfaceAlt}`,
      ];
    case "premium":
      return [
        `--pr-bg: ${surface}`,
        `--pr-bg-rgb: ${rgbChannels(surface)}`,
        `--pr-surface: ${surfaceAlt}`,
      ];
    case "assinatura":
      return [
        `--as-bg: ${surface}`,
        `--as-bg-rgb: ${rgbChannels(surface)}`,
        `--as-surface: ${surfaceAlt}`,
      ];
    case "revista":
      return [
        `--rv-bg: ${surface}`,
        `--rv-bg-rgb: ${rgbChannels(surface)}`,
        `--rv-surface: ${surfaceAlt}`,
      ];
  }
}

function fontVars(theme: ResolvedSiteTheme, templateKey: TemplateKey): string[] {
  const families = FONT_PAIR_FAMILIES[theme.fontPair];
  return [
    `--font-${templateKey}-display: ${families.display}`,
    `--font-${templateKey}-body: ${families.body}`,
  ];
}

/**
 * CSS da identidade visual do site. Vazio quando o site usa o padrão do
 * template — assim o visual padrão fica exatamente como antes.
 * Seletor duplicado para vencer as classes de variável do next/font.
 */
export function siteThemeCss(document: SiteDocument): string {
  const theme = resolveDocumentTheme(document);
  const templateKey = document.site.template.key;
  const declarations = [
    ...(theme.isDefaultColor ? [] : colorVars(theme)),
    ...(theme.isDefaultFont ? [] : fontVars(theme, templateKey)),
    ...(theme.isDefaultShape ? [] : shapeVars(theme)),
    ...(theme.isDefaultBackground ? [] : backgroundVars(theme)),
  ];
  if (declarations.length === 0) {
    return "";
  }
  const root = `.${templateKey}-root.${templateKey}-root`;
  return `${root}{${declarations.join(";")}}`;
}

export const siteLogoCss = `
.site-logo {
  display: block;
  height: 2.6rem;
  width: auto;
  max-width: 11rem;
  object-fit: contain;
  object-position: left center;
}
@container site (max-width: 767px) {
  .site-logo { height: 2.1rem; max-width: 8.5rem; }
}
`;
