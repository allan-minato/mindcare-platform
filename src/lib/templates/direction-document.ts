import type { SiteDocument } from "@/lib/sites/document";
import { THEME_PALETTES } from "@/lib/sites/theme";
import { DESIGN_DEFAULT, type SiteDirection } from "@/lib/templates/directions";

/** Em outro modelo, fica só o que é da marca (logo); cores e fontes são do modelo. */
export function brandOnlyTheme(document: SiteDocument): Record<string, unknown> {
  const theme = (document.site.theme ?? {}) as Record<string, unknown>;
  return { logo_url: theme.logo_url ?? null, logo_display: theme.logo_display ?? null };
}

/** O site inteiro como ficaria com a direção: modelo, cores, fontes e formatos. */
export function documentWithDirection(document: SiteDocument, direction: SiteDirection): SiteDocument {
  return {
    ...document,
    site: {
      ...document.site,
      template: { ...document.site.template, key: direction.template },
      theme: {
        ...brandOnlyTheme(document),
        palette: direction.palette,
        font_pair: direction.fontPair,
        shape: direction.shape,
        background: direction.background,
      },
    },
    pages: document.pages.map((page) => ({
      ...page,
      sections: page.sections.map((section) => {
        const layout = direction.layouts[section.module];
        if (!layout) return section;
        const settings = { ...(section.settings ?? {}) };
        if (layout === DESIGN_DEFAULT) delete settings.layout;
        else settings.layout = layout;
        return { ...section, settings };
      }),
    })),
  };
}

/** Cor da direção, para a bolinha do cartão. */
export function directionAccent(direction: SiteDirection): string {
  return THEME_PALETTES[direction.template].find((item) => item.key === direction.palette)?.accent ?? "#444";
}
