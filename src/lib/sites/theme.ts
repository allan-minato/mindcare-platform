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
  "revista",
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
  revista: {
    label: "Revista",
    description: "Fraunces + Inter Tight · expressiva e contemporânea",
  },
};

export const DEFAULT_FONT_PAIR: Record<TemplateKey, FontPairKey> = {
  acolhedor: "classica",
  minimalista: "editorial",
  premium: "elegante",
  assinatura: "contemporanea",
  revista: "revista",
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
  assinatura: [
    { key: "verde-marca", label: "Verde", accent: "#2f6b55" },
    { key: "azul-marca", label: "Azul", accent: "#2d5c8a" },
    { key: "vinho", label: "Vinho", accent: "#8a3b52" },
    { key: "terracota", label: "Terracota", accent: "#b45c3c" },
    { key: "grafite", label: "Grafite", accent: "#2e2e33" },
  ],
  revista: [
    { key: "argila", label: "Argila", accent: "#b4532f" },
    { key: "petroleo", label: "Petróleo", accent: "#1f5f5b" },
    { key: "indigo", label: "Índigo", accent: "#3b4a8f" },
    { key: "vinho", label: "Vinho", accent: "#7d2e3e" },
    { key: "oliva", label: "Oliva", accent: "#5c6a2e" },
  ],
};

export const CUSTOM_PALETTE = "custom";

// ---------------------------------------------------------------------------
// Formato (cantos de botões, fotos e cartões)
// ---------------------------------------------------------------------------

export const shapeKeys = ["reto", "suave", "arredondado"] as const;
export type ShapeKey = (typeof shapeKeys)[number];

export const SHAPE_META: Record<ShapeKey, { label: string; description: string }> = {
  reto: { label: "Reto", description: "Cantos retos · sóbrio e editorial" },
  suave: { label: "Suave", description: "Cantos levemente curvos · equilibrado" },
  arredondado: {
    label: "Arredondado",
    description: "Botões em pílula e cantos curvos · acolhedor",
  },
};

/** Formato que reproduz o visual original de cada template. */
export const DEFAULT_SHAPE: Record<TemplateKey, ShapeKey> = {
  acolhedor: "suave",
  minimalista: "reto",
  premium: "arredondado",
  assinatura: "arredondado",
  revista: "reto",
};

export type ShapeValues = { button: string; card: string; pill: string };

export const SHAPE_VALUES: Record<TemplateKey, Record<ShapeKey, ShapeValues>> = {
  acolhedor: {
    reto: { button: "0", card: "0", pill: "0" },
    suave: { button: "4px", card: "14px", pill: "999px" },
    arredondado: { button: "999px", card: "26px", pill: "999px" },
  },
  minimalista: {
    reto: { button: "0", card: "0", pill: "0" },
    suave: { button: "6px", card: "10px", pill: "6px" },
    arredondado: { button: "999px", card: "22px", pill: "999px" },
  },
  premium: {
    reto: { button: "0", card: "0", pill: "0" },
    suave: { button: "4px", card: "8px", pill: "4px" },
    arredondado: { button: "999px", card: "0", pill: "999px" },
  },
  assinatura: {
    reto: { button: "0", card: "0", pill: "0" },
    suave: { button: "8px", card: "14px", pill: "8px" },
    arredondado: { button: "999px", card: "24px", pill: "999px" },
  },
  revista: {
    reto: { button: "0", card: "0", pill: "0" },
    suave: { button: "6px", card: "10px", pill: "999px" },
    arredondado: { button: "999px", card: "22px", pill: "999px" },
  },
};

// ---------------------------------------------------------------------------
// Tom do fundo
// ---------------------------------------------------------------------------

export type BackgroundTone = {
  key: string;
  label: string;
  /** Fundo principal do site. */
  surface: string;
  /** Fundo alternado de seções e cartões. */
  surfaceAlt: string;
};

/** O primeiro tom de cada template é o original. */
export const BACKGROUND_TONES: Record<TemplateKey, readonly BackgroundTone[]> = {
  acolhedor: [
    { key: "claro", label: "Claro", surface: "#fafafa", surfaceAlt: "#f3efe7" },
    { key: "creme", label: "Creme", surface: "#f8f4ec", surfaceAlt: "#efe7d9" },
    { key: "areia", label: "Areia", surface: "#f2ebe0", surfaceAlt: "#e7dccb" },
  ],
  minimalista: [
    { key: "claro", label: "Claro", surface: "#fafafa", surfaceAlt: "#ffffff" },
    { key: "branco", label: "Branco", surface: "#ffffff", surfaceAlt: "#ffffff" },
    { key: "creme", label: "Creme", surface: "#f7f4ee", surfaceAlt: "#fbf9f5" },
  ],
  premium: [
    { key: "preto", label: "Preto", surface: "#0a0a0a", surfaceAlt: "#121212" },
    { key: "grafite", label: "Grafite", surface: "#17181a", surfaceAlt: "#212225" },
    { key: "cafe", label: "Café", surface: "#15110d", surfaceAlt: "#201a14" },
  ],
  assinatura: [
    { key: "claro", label: "Claro", surface: "#fbfaf8", surfaceAlt: "#f2efe9" },
    { key: "branco", label: "Branco", surface: "#ffffff", surfaceAlt: "#f5f5f4" },
    { key: "nevoa", label: "Névoa", surface: "#f5f7f6", surfaceAlt: "#e9eeec" },
  ],
  revista: [
    { key: "papel", label: "Papel", surface: "#f4f3ef", surfaceAlt: "#e9e7e1" },
    { key: "branco", label: "Branco", surface: "#ffffff", surfaceAlt: "#f2f1ed" },
    { key: "pedra", label: "Pedra", surface: "#ebeae6", surfaceAlt: "#dfddd6" },
  ],
};

// ---------------------------------------------------------------------------
// Estilos prontos (cor + fonte + formato + fundo de uma vez)
// ---------------------------------------------------------------------------

export type StylePreset = {
  key: string;
  label: string;
  description: string;
  palette: string;
  font_pair: FontPairKey;
  shape: ShapeKey;
  background: string;
};

/** O primeiro estilo de cada template é o visual original. */
export const STYLE_PRESETS: Record<TemplateKey, readonly StylePreset[]> = {
  acolhedor: [
    {
      key: "acolhedor",
      label: "Acolhedor",
      description: "Dourado e serifa clássica",
      palette: "dourado",
      font_pair: "classica",
      shape: "suave",
      background: "claro",
    },
    {
      key: "natural",
      label: "Natural",
      description: "Sálvia, fundo creme e curvas",
      palette: "salvia",
      font_pair: "humanista",
      shape: "arredondado",
      background: "creme",
    },
    {
      key: "sereno",
      label: "Sereno",
      description: "Azul calmo e leitura leve",
      palette: "azul-sereno",
      font_pair: "editorial",
      shape: "suave",
      background: "claro",
    },
    {
      key: "terroso",
      label: "Terroso",
      description: "Terracota, areia e linhas retas",
      palette: "terracota",
      font_pair: "contemporanea",
      shape: "reto",
      background: "areia",
    },
  ],
  minimalista: [
    {
      key: "clinico",
      label: "Clínico",
      description: "Grafite, limpo e direto",
      palette: "grafite",
      font_pair: "editorial",
      shape: "reto",
      background: "claro",
    },
    {
      key: "editorial",
      label: "Editorial",
      description: "Azul tinta e serifa refinada",
      palette: "azul-tinta",
      font_pair: "elegante",
      shape: "reto",
      background: "branco",
    },
    {
      key: "leve",
      label: "Leve",
      description: "Musgo, creme e curvas",
      palette: "musgo",
      font_pair: "humanista",
      shape: "arredondado",
      background: "creme",
    },
  ],
  premium: [
    {
      key: "classico",
      label: "Clássico",
      description: "Dourado sobre preto",
      palette: "dourado",
      font_pair: "elegante",
      shape: "arredondado",
      background: "preto",
    },
    {
      key: "contemporaneo",
      label: "Contemporâneo",
      description: "Azul gelo, grafite e linhas retas",
      palette: "azul-gelo",
      font_pair: "contemporanea",
      shape: "reto",
      background: "grafite",
    },
    {
      key: "caloroso",
      label: "Caloroso",
      description: "Cobre sobre tom café",
      palette: "cobre",
      font_pair: "classica",
      shape: "suave",
      background: "cafe",
    },
  ],
  assinatura: [
    {
      key: "marca",
      label: "Marca",
      description: "Verde, serifa marcante e curvas",
      palette: "verde-marca",
      font_pair: "contemporanea",
      shape: "arredondado",
      background: "claro",
    },
    {
      key: "institucional",
      label: "Institucional",
      description: "Azul, fundo branco e cantos suaves",
      palette: "azul-marca",
      font_pair: "editorial",
      shape: "suave",
      background: "branco",
    },
    {
      key: "autoral",
      label: "Autoral",
      description: "Vinho, névoa e serifa clássica",
      palette: "vinho",
      font_pair: "classica",
      shape: "arredondado",
      background: "nevoa",
    },
  ],
  revista: [
    {
      key: "revista",
      label: "Revista",
      description: "Argila, serifa expressiva e linhas retas",
      palette: "argila",
      font_pair: "revista",
      shape: "reto",
      background: "papel",
    },
    {
      key: "clinico",
      label: "Clínico",
      description: "Petróleo, fundo branco e cantos suaves",
      palette: "petroleo",
      font_pair: "contemporanea",
      shape: "suave",
      background: "branco",
    },
    {
      key: "ensaio",
      label: "Ensaio",
      description: "Vinho, tom pedra e serifa clássica",
      palette: "vinho",
      font_pair: "elegante",
      shape: "reto",
      background: "pedra",
    },
  ],
};

export const logoDisplays = ["logo", "logo_and_name"] as const;
export type LogoDisplay = (typeof logoDisplays)[number];

export type SiteTheme = {
  palette: string | null;
  accent: string | null;
  font_pair: FontPairKey | null;
  logo_url: string | null;
  logo_display: LogoDisplay;
  shape: ShapeKey | null;
  background: string | null;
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
  const shape = stringOrNull(record.shape);

  return {
    palette: stringOrNull(record.palette),
    accent: accent && HEX_COLOR.test(accent) ? accent.toLowerCase() : null,
    font_pair: fontPairKeys.find((key) => key === fontPair) ?? null,
    logo_url: logoUrl && /^https:\/\//i.test(logoUrl) ? logoUrl : null,
    logo_display:
      logoDisplays.find((value) => value === logoDisplay) ?? "logo_and_name",
    shape: shapeKeys.find((key) => key === shape) ?? null,
    background: stringOrNull(record.background),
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
  shape: z
    .string()
    .transform(emptyToNull)
    .refine((value) => value === null || shapeKeys.some((key) => key === value), {
      message: "Escolha um formato válido.",
    }),
  background: z.string().trim().max(40).transform(emptyToNull),
});

export type SiteThemeForm = z.infer<typeof siteThemeFormSchema>;

export function parseSiteThemeForm(formData: FormData) {
  return siteThemeFormSchema.safeParse({
    palette: String(formData.get("palette") ?? ""),
    accent: String(formData.get("accent") ?? ""),
    font_pair: String(formData.get("font_pair") ?? ""),
    logo_url: String(formData.get("logo_url") ?? ""),
    logo_display: String(formData.get("logo_display") ?? "logo_and_name"),
    shape: String(formData.get("shape") ?? ""),
    background: String(formData.get("background") ?? ""),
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
  // Padrões do template ficam como null: o site segue o visual original.
  const shape =
    form.shape && form.shape !== DEFAULT_SHAPE[templateKey] ? form.shape : null;
  const tones = BACKGROUND_TONES[templateKey];
  const background =
    form.background &&
    form.background !== tones[0].key &&
    tones.some((tone) => tone.key === form.background)
      ? form.background
      : null;

  return {
    ...current,
    palette,
    accent: isCustom ? form.accent?.toLowerCase() : null,
    font_pair: fontPair,
    logo_url: form.logo_url,
    logo_display: form.logo_display,
    shape,
    background,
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

/** Tons fixos de cada template (o fundo principal vem do tom escolhido). */
const TEMPLATE_INKS: Record<TemplateKey, { dark: string; light: string }> = {
  acolhedor: { dark: "#121212", light: "#fafafa" },
  minimalista: { dark: "#171717", light: "#ffffff" },
  premium: { dark: "#0a0a0a", light: "#f3ebe0" },
  assinatura: { dark: "#18181b", light: "#ffffff" },
  revista: { dark: "#142321", light: "#f6f5f1" },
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
  shape: ShapeKey;
  shapeValues: ShapeValues;
  isDefaultShape: boolean;
  background: BackgroundTone;
  isDefaultBackground: boolean;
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
  const tones = BACKGROUND_TONES[templateKey];
  const background =
    tones.find((tone) => tone.key === theme.background) ?? tones[0];
  const inks = TEMPLATE_INKS[templateKey];
  // No premium o fundo escuro é o próprio tom escolhido.
  const surfaces = {
    surface: background.surface,
    dark: templateKey === "premium" ? background.surface : inks.dark,
    light: inks.light,
  };
  const shape = theme.shape ?? DEFAULT_SHAPE[templateKey];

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
    shape,
    shapeValues: SHAPE_VALUES[templateKey][shape],
    isDefaultShape: shape === DEFAULT_SHAPE[templateKey],
    background,
    isDefaultBackground: background.key === tones[0].key,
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

export function initialsFor(name: string): string {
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
  const background = isDark ? theme.background.surface : theme.accentText;
  const foreground = isDark ? theme.accentText : "#ffffff";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${background}"/><text x="32" y="42" font-family="Georgia, serif" font-size="${initials.length > 1 ? 26 : 32}" text-anchor="middle" fill="${foreground}">${initials}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
