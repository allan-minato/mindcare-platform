import { z } from "zod";

import type { SiteDocument } from "@/lib/sites/document";
import { professionalDisplayName } from "@/lib/sites/document";
import type { TemplateKey } from "@/lib/templates/registry";

/**
 * Identidade visual do site (coluna `sites.theme`).
 *
 * Personalização com limites: paletas curadas por template ou uma cor
 * própria, pares de fontes prontos e logo opcional. Os tons usados em texto
 * são ajustados automaticamente para manter contraste legível (WCAG AA).
 */

export const fontPairKeys = [
  "classica",
  "editorial",
  "elegante",
  "contemporanea",
  "humanista",
] as const;
export type FontPairKey = (typeof fontPairKeys)[number];

export const FONT_PAIR_META: Record<
  FontPairKey,
  { label: string; description: string }
> = {
  classica: {
    label: "Clássica",
    description: "Cormorant Garamond + Outfit · acolhedora e elegante",
  },
  editorial: {
    label: "Editorial",
    description: "Instrument Serif + Instrument Sans · leve e contemporânea",
  },
  elegante: {
    label: "Elegante",
    description: "Cormorant Garamond + Source Sans 3 · sóbria e refinada",
  },
  contemporanea: {
    label: "Contemporânea",
    description: "DM Serif Display + DM Sans · marcante e moderna",
  },
  humanista: {
    label: "Humanista",
    description: "Lora + Nunito Sans · calorosa e muito legível",
  },
};

export const DEFAULT_FONT_PAIR: Record<TemplateKey, FontPairKey> = {
  acolhedor: "classica",
  minimalista: "editorial",
  premium: "elegante",
};

export type ThemePalette = { key: string; label: string; accent: string };

export const THEME_PALETTES: Record<TemplateKey, readonly ThemePalette[]> = {
  acolhedor: [
    { key: "dourado", label: "Dourado", accent: "#b89a6a" },
    { key: "salvia", label: "Sálvia", accent: "#7d9a83" },
    { key: "terracota", label: "Terracota", accent: "#c0775a" },
    { key: "azul-sereno", label: "Azul sereno", accent: "#5b7fa6" },
    { key: "ameixa", label: "Ameixa", accent: "#8a6a8f" },
  ],
  minimalista: [
    { key: "grafite", label: "Grafite", accent: "#171717" },
    { key: "azul-tinta", label: "Azul tinta", accent: "#2f4b6e" },
    { key: "musgo", label: "Musgo", accent: "#3f5e4a" },
    { key: "vinho", label: "Vinho", accent: "#7a3b45" },
    { key: "terracota", label: "Terracota", accent: "#9c4f35" },
  ],
  premium: [
    { key: "dourado", label: "Dourado", accent: "#c9a86c" },
    { key: "champanhe", label: "Champanhe", accent: "#d8c3a0" },
    { key: "salvia", label: "Sálvia clara", accent: "#9fbfa6" },
    { key: "cobre", label: "Cobre", accent: "#d08f6a" },
    { key: "azul-gelo", label: "Azul gelo", accent: "#9fb8d6" },
  ],
};

export const CUSTOM_PALETTE = "custom";

export const logoDisplays = ["logo", "logo_and_name"] as const;
export type LogoDisplay = (typeof logoDisplays)[number];

export type SiteTheme = {
  palette: string | null;
  accent: string | null;
  font_pair: FontPairKey | null;
  logo_url: string | null;
  logo_display: LogoDisplay;
};

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function stringOrNull(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Leitura tolerante de `sites.theme`: campos inválidos viram o padrão. */
export function parseSiteTheme(raw: unknown): SiteTheme {
  const record =
    raw && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  const accent = stringOrNull(record.accent);
  const fontPair = stringOrNull(record.font_pair);
  const logoUrl = stringOrNull(record.logo_url);
  const logoDisplay = stringOrNull(record.logo_display);

  return {
    palette: stringOrNull(record.palette),
    accent: accent && HEX_COLOR.test(accent) ? accent.toLowerCase() : null,
    font_pair: fontPairKeys.find((key) => key === fontPair) ?? null,
    logo_url: logoUrl && /^https:\/\//i.test(logoUrl) ? logoUrl : null,
    logo_display:
      logoDisplays.find((value) => value === logoDisplay) ?? "logo_and_name",
  };
}

const emptyToNull = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

export const siteThemeFormSchema = z.object({
  palette: z.string().trim().max(40).transform(emptyToNull),
  accent: z
    .string()
    .transform(emptyToNull)
    .refine((value) => value === null || HEX_COLOR.test(value), {
      message: "Use uma cor no formato #RRGGBB.",
    }),
  font_pair: z
    .string()
    .transform(emptyToNull)
    .refine(
      (value) => value === null || fontPairKeys.some((key) => key === value),
      { message: "Escolha uma combinação de fontes válida." },
    ),
  logo_url: z
    .string()
    .transform(emptyToNull)
    .refine((value) => value === null || /^https:\/\//i.test(value), {
      message: "A URL do logo precisa começar com https://.",
    }),
  logo_display: z.enum(logoDisplays),
});

export type SiteThemeForm = z.infer<typeof siteThemeFormSchema>;

export function parseSiteThemeForm(formData: FormData) {
  return siteThemeFormSchema.safeParse({
    palette: String(formData.get("palette") ?? ""),
    accent: String(formData.get("accent") ?? ""),
    font_pair: String(formData.get("font_pair") ?? ""),
    logo_url: String(formData.get("logo_url") ?? ""),
    logo_display: String(formData.get("logo_display") ?? "logo_and_name"),
  });
}

/** Preserva chaves desconhecidas de `theme` e grava só o que o form controla. */
export function mergeSiteTheme(
  current: Record<string, unknown>,
  form: SiteThemeForm,
  templateKey: TemplateKey,
): Record<string, unknown> {
  const isCustom = form.palette === CUSTOM_PALETTE && form.accent !== null;
  const palette = isCustom
    ? CUSTOM_PALETTE
    : THEME_PALETTES[templateKey].some((item) => item.key === form.palette)
      ? form.palette
      : null;
  const fontPair =
    form.font_pair && form.font_pair !== DEFAULT_FONT_PAIR[templateKey]
      ? form.font_pair
      : null;

  return {
    ...current,
    palette,
    accent: isCustom ? form.accent?.toLowerCase() : null,
    font_pair: fontPair,
    logo_url: form.logo_url,
    logo_display: form.logo_display,
  };
}

// ---------------------------------------------------------------------------
// Cor: contraste e tons derivados
// ---------------------------------------------------------------------------

type Rgb = [number, number, number];

function hexToRgb(hex: string): Rgb {
  const value = hex.replace("#", "");
  return [0, 2, 4].map((index) =>
    Number.parseInt(value.slice(index, index + 2), 16),
  ) as Rgb;
}

function rgbToHex(rgb: Rgb): string {
  return `#${rgb
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function mix(hex: string, target: string, amount: number): string {
  const from = hexToRgb(hex);
  const to = hexToRgb(target);
  return rgbToHex(
    from.map((channel, index) => channel + (to[index] - channel) * amount) as Rgb,
  );
}

/** Escurece ou clareia a cor aos poucos até atingir o contraste mínimo. */
function ensureContrast(hex: string, background: string, minimum = 4.5): string {
  if (contrastRatio(hex, background) >= minimum) {
    return hex;
  }
  const target = luminance(background) > 0.5 ? "#000000" : "#ffffff";
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mix(hex, target, step * 0.05);
    if (contrastRatio(candidate, background) >= minimum) {
      return candidate;
    }
  }
  return target;
}

function bestTextOn(background: string, light: string, dark: string): string {
  return contrastRatio(light, background) >= contrastRatio(dark, background)
    ? light
    : dark;
}

const TEMPLATE_SURFACES: Record<
  TemplateKey,
  { surface: string; dark: string; light: string }
> = {
  acolhedor: { surface: "#fafafa", dark: "#121212", light: "#fafafa" },
  minimalista: { surface: "#fafafa", dark: "#171717", light: "#ffffff" },
  premium: { surface: "#0a0a0a", dark: "#0a0a0a", light: "#f3ebe0" },
};

export type ResolvedSiteTheme = {
  templateKey: TemplateKey;
  paletteKey: string;
  /** Cor escolhida, usada em detalhes decorativos (linhas, fundos suaves). */
  accent: string;
  /** Tom da cor usado em texto sobre o fundo principal (contraste AA). */
  accentText: string;
  /** Tom usado em texto sobre seções escuras (template acolhedor). */
  accentOnDark: string;
  /** Cor do texto quando o fundo é a cor de destaque. */
  onAccent: string;
  accentRgb: string;
  /** True quando o tom de texto precisou ser ajustado para manter leitura. */
  adjusted: boolean;
  isDefaultColor: boolean;
  fontPair: FontPairKey;
  isDefaultFont: boolean;
  logoUrl: string | null;
  logoDisplay: LogoDisplay;
};

export function resolveSiteTheme(
  templateKey: TemplateKey,
  theme: SiteTheme,
): ResolvedSiteTheme {
  const palettes = THEME_PALETTES[templateKey];
  const defaultPalette = palettes[0];
  const preset = palettes.find((item) => item.key === theme.palette);
  const isCustom = theme.palette === CUSTOM_PALETTE && theme.accent !== null;
  const accent = isCustom
    ? (theme.accent as string)
    : (preset ?? defaultPalette).accent;
  const paletteKey = isCustom ? CUSTOM_PALETTE : (preset ?? defaultPalette).key;
  const surfaces = TEMPLATE_SURFACES[templateKey];

  const accentText = ensureContrast(accent, surfaces.surface);
  const accentOnDark = ensureContrast(accent, surfaces.dark);
  // Cor que de fato vira fundo de botão: no acolhedor é a cor escolhida;
  // nos outros, o tom já ajustado para contraste.
  const buttonAccent = templateKey === "acolhedor" ? accent : accentText;
  const fontPair = theme.font_pair ?? DEFAULT_FONT_PAIR[templateKey];

  return {
    templateKey,
    paletteKey,
    accent,
    accentText,
    accentOnDark,
    onAccent: bestTextOn(buttonAccent, surfaces.light, surfaces.dark),
    accentRgb: hexToRgb(templateKey === "premium" ? accentText : accent).join(" "),
    adjusted: accentText !== accent,
    isDefaultColor: paletteKey === defaultPalette.key,
    fontPair,
    isDefaultFont: fontPair === DEFAULT_FONT_PAIR[templateKey],
    logoUrl: theme.logo_url,
    logoDisplay: theme.logo_display,
  };
}

export function resolveDocumentTheme(document: SiteDocument): ResolvedSiteTheme {
  return resolveSiteTheme(
    document.site.template.key,
    parseSiteTheme(document.site.theme),
  );
}

// ---------------------------------------------------------------------------
// Favicon
// ---------------------------------------------------------------------------

const HONORIFICS = /^(dr|dra|psi|prof|profa)\.?$/i;

function initialsFor(name: string): string {
  const words = name
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}]/gu, ""))
    .filter((word) => word.length > 0 && !HONORIFICS.test(word));
  if (words.length === 0) {
    return "•";
  }
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
}

/**
 * Ícone da aba do navegador: o logo, quando houver; senão um monograma com
 * as iniciais na cor da marca (SVG embutido, sem arquivo extra).
 */
export function siteIconHref(document: SiteDocument): string {
  const theme = resolveDocumentTheme(document);
  if (theme.logoUrl) {
    return theme.logoUrl;
  }
  const initials = initialsFor(professionalDisplayName(document.professional));
  const isDark = theme.templateKey === "premium";
  const background = isDark ? "#0a0a0a" : theme.accentText;
  const foreground = isDark ? theme.accentText : "#ffffff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${background}"/><text x="32" y="42" font-family="Georgia, serif" font-size="${initials.length > 1 ? 26 : 32}" text-anchor="middle" fill="${foreground}">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
