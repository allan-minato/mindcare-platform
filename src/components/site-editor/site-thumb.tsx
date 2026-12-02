import type { CSSProperties } from "react";

import { parseSiteTheme, resolveSiteTheme } from "@/lib/sites/theme";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";

type SiteThumbProps = {
  templateKey: TemplateKey;
  theme: Record<string, unknown>;
  name: string;
  photoUrl?: string | null;
};

const SURFACES: Record<
  TemplateKey,
  { bg: string; ink: string; muted: string; line: string }
> = {
  acolhedor: {
    bg: "#fafafa",
    ink: "#121212",
    muted: "rgba(18,18,18,0.14)",
    line: "rgba(18,18,18,0.08)",
  },
  minimalista: {
    bg: "#ffffff",
    ink: "#171717",
    muted: "rgba(23,23,23,0.12)",
    line: "#ececec",
  },
  premium: {
    bg: "#0a0a0a",
    ink: "#f3ebe0",
    muted: "rgba(243,235,224,0.16)",
    line: "rgba(243,235,224,0.08)",
  },
  assinatura: {
    bg: "#fbfaf8",
    ink: "#18181b",
    muted: "rgba(24,24,27,0.12)",
    line: "rgba(24,24,27,0.08)",
  },
  revista: {
    bg: "#f4f3ef",
    ink: "#142321",
    muted: "rgba(20,35,33,0.13)",
    line: "rgba(20,35,33,0.1)",
  },
};

/**
 * Miniatura ilustrativa do site, desenhada em CSS a partir do template e da
 * identidade visual (cor, fonte, logo e foto) — sem gerar screenshot.
 */
export function SiteThumb({ templateKey, theme, name, photoUrl }: SiteThumbProps) {
  const resolved = resolveSiteTheme(templateKey, parseSiteTheme(theme));
  const surface = SURFACES[templateKey];
  const fonts = FONT_PAIR_FAMILIES[resolved.fontPair];
  const style = {
    "--thumb-bg": surface.bg,
    "--thumb-ink": surface.ink,
    "--thumb-muted": surface.muted,
    "--thumb-line": surface.line,
    "--thumb-accent": templateKey === "acolhedor" ? resolved.accent : resolved.accentText,
    "--thumb-display": fonts.display,
  } as CSSProperties;

  return (
    <div className={`site-thumb site-thumb-${templateKey}`} style={style} aria-hidden="true">
      <div className="site-thumb-nav">
        {resolved.logoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={resolved.logoUrl} alt="" className="site-thumb-logo" />
        ) : (
          <span className="site-thumb-brand">{name}</span>
        )}
        <span className="site-thumb-links">
          <i />
          <i />
          <i />
        </span>
        <span className="site-thumb-cta" />
      </div>
      <div className="site-thumb-hero">
        <div className="site-thumb-copy">
          <span className="site-thumb-kicker" />
          <span className="site-thumb-title">{name}</span>
          <span className="site-thumb-line" />
          <span className="site-thumb-line site-thumb-line-short" />
          <span className="site-thumb-button" />
        </div>
        <div className="site-thumb-media">
          {photoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photoUrl} alt="" loading="lazy" />
          ) : null}
        </div>
      </div>
    </div>
  );
}
