import type { CSSProperties } from "react";
import type { ModuleKey } from "@/modules/registry";

/**
 * Formatos de seção que o profissional escolhe no editor. Combinados com os
 * modelos, deixam cada site com uma "planta" própria. Guardados em
 * `site_sections.settings.layout`; sem valor, vale o formato padrão do modelo.
 */
export const HERO_LAYOUTS = [
  "lado",
  "fundo",
  "circulo",
  "texto-foto-texto",
  "centro",
] as const;
export const ABOUT_LAYOUTS = [
  "foto-esquerda",
  "foto-direita",
  "foto-larga",
  "texto-foto-texto",
  "texto",
] as const;
export const SERVICES_LAYOUTS = ["cartoes", "lista", "colunas", "numerada"] as const;
/** Listas de itens (diferenciais, abordagem). */
export const ITEMS_LAYOUTS = ["cartoes", "lista", "colunas", "numerada"] as const;
export const STEPS_LAYOUTS = ["linha", "colunas", "cartoes"] as const;
export const FAQ_LAYOUTS = ["abre-fecha", "aberta"] as const;

export type HeroLayout = (typeof HERO_LAYOUTS)[number];
export type AboutLayout = (typeof ABOUT_LAYOUTS)[number];
export type ServicesLayout = (typeof SERVICES_LAYOUTS)[number];
export type ItemsLayout = (typeof ITEMS_LAYOUTS)[number];
export type StepsLayout = (typeof STEPS_LAYOUTS)[number];
export type FaqLayout = (typeof FAQ_LAYOUTS)[number];

export type LayoutOption = {
  value: string;
  label: string;
  hint: string;
  /** Formato que esconde a foto da seção: o seletor avisa. */
  noPhoto?: boolean;
};

const ITEM_OPTIONS: LayoutOption[] = [
  { value: "cartoes", label: "Cartões", hint: "Cada item num cartão" },
  { value: "lista", label: "Lista", hint: "Um embaixo do outro, com linhas" },
  { value: "colunas", label: "Colunas", hint: "Lado a lado, sem caixas" },
  { value: "numerada", label: "Numerada", hint: "Números grandes ao lado de cada item" },
];

export const SECTION_LAYOUT_OPTIONS: Partial<Record<ModuleKey, LayoutOption[]>> = {
  hero: [
    { value: "lado", label: "Foto ao lado", hint: "Texto e foto lado a lado" },
    { value: "fundo", label: "Foto de fundo", hint: "A foto ocupa a abertura inteira" },
    { value: "circulo", label: "Foto em círculo", hint: "Foto redonda acima do texto, centralizada" },
    { value: "texto-foto-texto", label: "Texto, foto e texto", hint: "Título, a foto larga no meio e o resto embaixo" },
    { value: "centro", label: "Centralizada", hint: "Só o texto, no centro, sem foto", noPhoto: true },
  ],
  about: [
    { value: "foto-esquerda", label: "Foto à esquerda", hint: "Foto antes do texto" },
    { value: "foto-direita", label: "Foto à direita", hint: "Texto antes da foto" },
    { value: "foto-larga", label: "Foto larga", hint: "Uma faixa de foto acima do texto" },
    { value: "texto-foto-texto", label: "Texto, foto e texto", hint: "A foto larga no meio do texto" },
    { value: "texto", label: "Só texto", hint: "Sem foto, texto em destaque", noPhoto: true },
  ],
  services: ITEM_OPTIONS,
  recognition: ITEM_OPTIONS,
  approach: ITEM_OPTIONS,
  how_it_works: [
    { value: "linha", label: "Linha do tempo", hint: "Etapas uma embaixo da outra, ligadas por uma linha" },
    { value: "colunas", label: "Colunas", hint: "Etapas lado a lado" },
    { value: "cartoes", label: "Cartões", hint: "Cada etapa num cartão" },
  ],
  faq: [
    { value: "abre-fecha", label: "Abre e fecha", hint: "Mostra só as perguntas; a resposta abre ao tocar" },
    { value: "aberta", label: "Tudo aberto", hint: "Perguntas e respostas à mostra" },
  ],
};

/** Lê o formato salvo; se não houver (ou for inválido), devolve o padrão. */
export function sectionLayout<T extends string>(
  settings: Record<string, unknown> | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  const value = settings?.layout;
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/**
 * Formato escolhido para uma lista, ou null quando a pessoa não escolheu
 * (aí o modelo usa o próprio desenho padrão e nada muda).
 */
export function chosenLayout<T extends string>(
  settings: Record<string, unknown> | undefined,
  allowed: readonly T[],
): T | null {
  const value = settings?.layout;
  return typeof value === "string" && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : null;
}

/**
 * Ponto da foto que nunca pode ser cortado (normalmente o rosto), em % da
 * largura e da altura. Guardado em `settings.focus`. Sem escolha, a foto fica
 * um pouco acima do centro, o que já preserva a cabeça na maioria dos retratos.
 */
export type PhotoFocus = { x: number; y: number };
export const DEFAULT_PHOTO_FOCUS: PhotoFocus = { x: 50, y: 30 };

export function photoFocus(settings: Record<string, unknown> | undefined): PhotoFocus {
  const value = settings?.focus;
  if (!value || typeof value !== "object") return DEFAULT_PHOTO_FOCUS;
  const { x, y } = value as Record<string, unknown>;
  const clamp = (n: unknown, fallback: number) =>
    typeof n === "number" && Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : fallback;
  return { x: clamp(x, DEFAULT_PHOTO_FOCUS.x), y: clamp(y, DEFAULT_PHOTO_FOCUS.y) };
}

/** Estilo da foto: o recorte de cada formato gira em torno do ponto escolhido. */
export function photoFocusStyle(settings: Record<string, unknown> | undefined): CSSProperties {
  const { x, y } = photoFocus(settings);
  return { objectPosition: `${x}% ${y}%` };
}

/**
 * Divide o texto do Sobre em duas partes para o formato "texto, foto e texto":
 * pelos parágrafos quando há mais de um; senão, pelas frases, perto do meio.
 * Texto curto demais (uma frase só) fica inteiro na primeira parte.
 */
export function splitAroundPhoto(body: string): [string, string] {
  const text = body.trim();
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  if (paragraphs.length > 1) {
    const cut = Math.ceil(paragraphs.length / 2);
    return [paragraphs.slice(0, cut).join("\n\n"), paragraphs.slice(cut).join("\n\n")];
  }
  const sentences =
    text
      .match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g)
      ?.map((part) => part.trim())
      .filter(Boolean) ?? [];
  if (sentences.length < 2) return [text, ""];
  // Corta na frase que deixa as duas partes mais parecidas em tamanho.
  let best = 1;
  let bestDiff = Infinity;
  let before = 0;
  for (let index = 1; index < sentences.length; index += 1) {
    before += sentences[index - 1].length;
    const diff = Math.abs(text.length - 2 * before);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = index;
    }
  }
  return [sentences.slice(0, best).join(" "), sentences.slice(best).join(" ")];
}

/** Atributos para ligar o estilo compartilhado de listas (templates/layouts-css). */
export function layAttrs(layout: string | null): { "data-lay"?: string } {
  return layout ? { "data-lay": layout } : {};
}
