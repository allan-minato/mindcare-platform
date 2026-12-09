import {
  BACKGROUND_TONES,
  DEFAULT_FONT_PAIR,
  DEFAULT_SHAPE,
  FONT_PAIR_META,
  SHAPE_META,
  THEME_PALETTES,
  type FontPairKey,
  type ShapeKey,
} from "@/lib/sites/theme";
import type { TemplateKey } from "@/lib/templates/registry";
import { templateLabel } from "@/lib/templates/registry";
import type { TemplateScore } from "@/lib/templates/recommend";
import { SECTION_LAYOUT_OPTIONS } from "@/modules/layouts";
import type { ModuleKey } from "@/modules/registry";

/**
 * Direções visuais prontas para um site, escolhidas por regra (sem IA):
 * modelo que combina com os PDFs + paleta, fontes, formato, fundo e formato
 * das seções que OUTROS sites da plataforma ainda usam pouco. Assim, mesmo
 * dezenas de profissionais vindos dos mesmos PDFs começam com sites
 * diferentes. Empates se resolvem por um sorteio fixo pelo id do site:
 * a mesma pessoa vê as mesmas direções ao voltar à página.
 */

/** Escolhas de estilo de outro site (sem nada que identifique quem é). */
export type StyleUsageRow = {
  template_key: string;
  theme: { palette?: unknown; font_pair?: unknown; shape?: unknown; background?: unknown } | null;
  layouts: Record<string, unknown> | null;
};

/** "padrao" = não grava formato: a seção usa o desenho próprio do modelo. */
export const DESIGN_DEFAULT = "padrao";

export type DirectionLayouts = Partial<Record<ModuleKey, string>>;

export type SiteDirection = {
  id: string;
  template: TemplateKey;
  palette: string;
  fontPair: FontPairKey;
  shape: ShapeKey;
  background: string;
  layouts: DirectionLayouts;
  title: string;
  traits: string[];
  /** Quantos outros sites já usam este modelo com esta cor. */
  sameLook: number;
  recommended: boolean;
};

/** Fontes que combinam com cada modelo (a primeira é a original). */
const FONT_FITS: Record<TemplateKey, FontPairKey[]> = {
  acolhedor: ["classica", "humanista", "elegante"],
  minimalista: ["editorial", "contemporanea", "elegante"],
  premium: ["elegante", "classica", "contemporanea"],
  assinatura: ["contemporanea", "editorial", "humanista"],
  revista: ["revista", "contemporanea", "elegante"],
};

/** Formato de abertura e "sobre" que cada modelo usa sem escolha salva. */
const ABOUT_DEFAULT: Record<TemplateKey, string> = {
  acolhedor: "foto-esquerda",
  minimalista: "foto-direita",
  premium: "foto-esquerda",
  assinatura: "foto-esquerda",
  revista: "foto-esquerda",
};
const FAQ_DEFAULT: Record<TemplateKey, string> = {
  acolhedor: "aberta",
  minimalista: "abre-fecha",
  premium: "abre-fecha",
  assinatura: "abre-fecha",
  revista: "abre-fecha",
};

const LIST_MODULES: ModuleKey[] = ["recognition", "approach", "services", "how_it_works"];

const LAYOUT_TRAIT: Partial<Record<ModuleKey, Record<string, string>>> = {
  hero: {
    lado: "Abertura com foto ao lado",
    fundo: "Abertura com foto de fundo",
    circulo: "Abertura com foto em círculo",
    "texto-foto-texto": "Abertura com foto no meio do texto",
    centro: "Abertura só com texto",
  },
  about: {
    "foto-esquerda": "Sobre com foto à esquerda",
    "foto-direita": "Sobre com foto à direita",
    "foto-larga": "Sobre com foto larga",
    "texto-foto-texto": "Sobre com foto no meio do texto",
    texto: "Sobre só com texto",
  },
  services: {
    cartoes: "Serviços em cartões",
    lista: "Serviços em lista",
    colunas: "Serviços em colunas",
    numerada: "Serviços numerados",
  },
  how_it_works: {
    linha: "Etapas em linha do tempo",
    colunas: "Etapas em colunas",
    cartoes: "Etapas em cartões",
  },
};

/** Hash estável (FNV-1a) para desempates que não mudam a cada visita. */
function seeded(seed: string): number {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) / 4294967295;
}

/**
 * O menos usado; empate decidido pelo sorteio fixo. `rank` 1, 2… devolve o
 * segundo, o terceiro… menos usado (para variações do mesmo modelo).
 */
function leastUsed<T extends string>(
  options: readonly T[],
  count: (option: T) => number,
  seed: string,
  rank = 0,
): T {
  const sorted = [...options].sort((a, b) => {
    const diff = count(a) - count(b);
    return diff !== 0 ? diff : seeded(`${seed}:${a}`) - seeded(`${seed}:${b}`);
  });
  return sorted[rank % sorted.length];
}

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Linha de uso já com os padrões do modelo preenchidos. */
type NormalizedUsage = {
  template: TemplateKey;
  palette: string;
  fontPair: string;
  shape: string;
  background: string;
  layouts: Partial<Record<ModuleKey, string>>;
};

function normalizeUsage(rows: StyleUsageRow[], isTemplate: (key: string) => key is TemplateKey): NormalizedUsage[] {
  return rows.flatMap((row) => {
    if (!isTemplate(row.template_key)) return [];
    const template = row.template_key;
    const theme = row.theme ?? {};
    const raw = row.layouts ?? {};
    const layouts: Partial<Record<ModuleKey, string>> = {
      hero: text(raw.hero) ?? "lado",
      about: text(raw.about) ?? ABOUT_DEFAULT[template],
      faq: text(raw.faq) ?? FAQ_DEFAULT[template],
    };
    for (const key of LIST_MODULES) layouts[key] = text(raw[key]) ?? DESIGN_DEFAULT;
    return [
      {
        template,
        palette: text(theme.palette) ?? THEME_PALETTES[template][0].key,
        fontPair: text(theme.font_pair) ?? DEFAULT_FONT_PAIR[template],
        shape: text(theme.shape) ?? DEFAULT_SHAPE[template],
        background: text(theme.background) ?? BACKGROUND_TONES[template][0].key,
        layouts,
      },
    ];
  });
}

export type DirectionInput = {
  siteId: string;
  ranking: TemplateScore[];
  usage: StyleUsageRow[];
  isTemplate: (key: string) => key is TemplateKey;
  /** A abertura tem foto (própria ou do perfil). */
  heroHasPhoto: boolean;
  /** A seção Sobre tem foto. */
  aboutHasPhoto: boolean;
  count?: number;
  /**
   * Depois da 1ª publicação o modelo não muda: as direções viram variações
   * do modelo atual (cor, fontes, cantos, fundo e formatos).
   */
  fixedTemplate?: TemplateKey;
};

/**
 * Até 3 direções, cada uma num modelo diferente. O modelo que mais combina
 * com os PDFs vem primeiro, mas perde a vez se já estiver em boa parte dos
 * sites e outro modelo combinar quase tanto.
 */
export function buildDirections(input: DirectionInput): SiteDirection[] {
  const usage = normalizeUsage(input.usage, input.isTemplate);
  const total = usage.length;
  const best = input.ranking[0]?.key;

  const templateCount = (key: TemplateKey) => usage.filter((row) => row.template === key).length;
  const adjusted = input.ranking
    .map((item) => {
      const share = total > 0 ? templateCount(item.key) / total : 0;
      const fit = item.score + (item.key === best ? 2 : 0);
      return { key: item.key, value: fit - 6 * share, tie: seeded(`${input.siteId}:tpl:${item.key}`) };
    })
    .sort((a, b) => b.value - a.value || a.tie - b.tie);

  const count = input.count ?? 3;
  const templates = input.fixedTemplate
    ? Array.from({ length: count }, () => input.fixedTemplate as TemplateKey)
    : adjusted.slice(0, count).map((item) => item.key);

  return templates.map((template, index) => {
    const seed = `${input.siteId}:${template}`;
    // Variações do mesmo modelo: a 2ª pega a 2ª opção menos usada, e assim por diante.
    const rank = input.fixedTemplate ? index : 0;
    const sameTemplate = usage.filter((row) => row.template === template);

    const palette = leastUsed(
      THEME_PALETTES[template].map((item) => item.key),
      (key) => sameTemplate.filter((row) => row.palette === key).length,
      `${seed}:palette`,
      rank,
    );
    const fontPair = leastUsed(
      FONT_FITS[template],
      (key) => sameTemplate.filter((row) => row.fontPair === key).length,
      `${seed}:font`,
      rank,
    );
    const shape = leastUsed(
      ["reto", "suave", "arredondado"] as const,
      (key) => sameTemplate.filter((row) => row.shape === key).length,
      `${seed}:shape`,
      rank,
    );
    const background = leastUsed(
      BACKGROUND_TONES[template].map((tone) => tone.key),
      (key) => sameTemplate.filter((row) => row.background === key).length,
      `${seed}:background`,
      rank,
    );

    const layoutCount = (module: ModuleKey, value: string) =>
      sameTemplate.filter((row) => row.layouts[module] === value).length;
    const pick = (module: ModuleKey, options: string[]) =>
      leastUsed(options, (value) => layoutCount(module, value), `${seed}:${module}`, rank);
    const optionsOf = (module: ModuleKey) => (SECTION_LAYOUT_OPTIONS[module] ?? []).map((option) => option.value);

    const layouts: DirectionLayouts = {
      // "Centralizada" esconde a foto: só quando não há foto nenhuma.
      hero: input.heroHasPhoto ? pick("hero", ["lado", "fundo", "circulo"]) : "centro",
      about: input.aboutHasPhoto ? pick("about", ["foto-esquerda", "foto-direita", "foto-larga"]) : "texto",
      faq: pick("faq", optionsOf("faq")),
    };
    for (const key of LIST_MODULES) {
      layouts[key] = pick(key, [DESIGN_DEFAULT, ...optionsOf(key)]);
    }

    const paletteLabel = THEME_PALETTES[template].find((item) => item.key === palette)?.label ?? palette;
    const traits = [
      `Fontes ${FONT_PAIR_META[fontPair].label}`,
      LAYOUT_TRAIT.hero?.[layouts.hero ?? ""],
      LAYOUT_TRAIT.about?.[layouts.about ?? ""],
      layouts.services && layouts.services !== DESIGN_DEFAULT ? LAYOUT_TRAIT.services?.[layouts.services] : null,
      layouts.how_it_works && layouts.how_it_works !== DESIGN_DEFAULT
        ? LAYOUT_TRAIT.how_it_works?.[layouts.how_it_works]
        : null,
      `Cantos ${SHAPE_META[shape].label.toLowerCase()}`,
    ].filter((item): item is string => Boolean(item));

    return {
      id: `${template}-${palette}-${index}`,
      template,
      palette,
      fontPair,
      shape,
      background,
      layouts,
      title: `${templateLabel(template)} · ${paletteLabel}`,
      traits,
      sameLook: sameTemplate.filter((row) => row.palette === palette).length,
      recommended: index === 0,
    };
  });
}
