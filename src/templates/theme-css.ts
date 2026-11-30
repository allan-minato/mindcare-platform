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
