import type { CSSProperties } from "react";

import type { SiteDocument } from "@/lib/sites/document";
import { photoFocusStyle } from "@/modules/layouts";

/**
 * Ajustes de aparência da página /blog, guardados em `sites.seo.blog` junto
 * com título, apresentação e imagem.
 */
export const BLOG_TEXT_SIZES = ["menor", "padrao", "maior"] as const;
export type BlogTextSize = (typeof BLOG_TEXT_SIZES)[number];

export const BLOG_LIST_LAYOUTS = ["linhas", "grade", "destaque"] as const;
export type BlogListLayout = (typeof BLOG_LIST_LAYOUTS)[number];

export const BLOG_LIST_LAYOUT_OPTIONS: { value: BlogListLayout; label: string; hint: string }[] = [
  { value: "linhas", label: "Lista", hint: "Um artigo por linha, com a miniatura ao lado." },
  { value: "grade", label: "Cards", hint: "Cards lado a lado, com a capa em cima." },
  { value: "destaque", label: "Destaque", hint: "O artigo mais recente grande; os outros em lista." },
];

export type BlogPageLook = {
  titleSize: BlogTextSize;
  introSize: BlogTextSize;
  listLayout: BlogListLayout;
};

function pick<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  return typeof value === "string" && (options as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

/** Lê os ajustes de `seo.blog` (valores desconhecidos voltam ao padrão). */
export function blogPageLook(blog: Record<string, unknown>): BlogPageLook {
  return {
    titleSize: pick(blog.title_size, BLOG_TEXT_SIZES, "padrao"),
    introSize: pick(blog.intro_size, BLOG_TEXT_SIZES, "padrao"),
    listLayout: pick(blog.list_layout, BLOG_LIST_LAYOUTS, "linhas"),
  };
}

/**
 * "Sua foto": a foto do perfil ou, sem ela, a foto da abertura do site
 * (muitos sites têm a foto só lá, vinda dos documentos). Vem com o ponto de
 * foco escolhido para essa foto.
 */
export function ownerPhotoWithFocus(
  document: SiteDocument,
): { url: string; style: CSSProperties } | null {
  const profile = document.professional.photo_url?.trim();
  if (profile) {
    return { url: profile, style: photoFocusStyle({ focus: document.professional.photo_focus }) };
  }
  for (const page of document.pages) {
    for (const section of page.sections) {
      if (section.module !== "hero") continue;
      const content = section.content as Record<string, unknown> | null;
      const url = typeof content?.image_url === "string" ? content.image_url.trim() : "";
      if (url) return { url, style: photoFocusStyle(section.settings) };
    }
  }
  return null;
}

export function ownerPhoto(document: SiteDocument): string | null {
  return ownerPhotoWithFocus(document)?.url ?? null;
}

/**
 * Foco da foto da abertura: a foto própria da seção usa o foco da seção; sem
 * ela, a abertura mostra a foto do perfil, com o foco do perfil (a menos que
 * a seção já tenha um foco escolhido).
 */
export function heroPhotoSettings(
  settings: Record<string, unknown>,
  hasOwnImage: boolean,
  document: SiteDocument,
): Record<string, unknown> {
  if (hasOwnImage || settings.focus || !document.professional.photo_focus) return settings;
  return { ...settings, focus: document.professional.photo_focus };
}
