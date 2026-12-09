/**
 * Formatos de seção que escondem a foto. Quando a pessoa envia uma foto
 * nova e a seção está num deles, a seção passa para um formato com foto:
 * quem envia a foto espera vê-la no site.
 */
const NO_PHOTO_LAYOUT = { hero: "centro", about: "texto" } as const;
const PHOTO_LAYOUT = { hero: "lado", about: "foto-esquerda" } as const;

export type PhotoModule = keyof typeof NO_PHOTO_LAYOUT;

export function isPhotoModule(module: string): module is PhotoModule {
  return module === "hero" || module === "about";
}

/** Novo formato para a seção, ou null se o atual já mostra a foto. */
export function layoutForNewPhoto(
  module: PhotoModule,
  currentLayout: unknown,
  previousUrl: string | null | undefined,
  nextUrl: string | null | undefined,
): string | null {
  const next = nextUrl?.trim() ?? "";
  if (!next || next === (previousUrl?.trim() ?? "")) return null;
  return currentLayout === NO_PHOTO_LAYOUT[module] ? PHOTO_LAYOUT[module] : null;
}
