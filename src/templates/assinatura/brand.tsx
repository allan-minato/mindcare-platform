import { initialsFor, resolveDocumentTheme } from "@/lib/sites/theme";
import type { SiteDocument } from "@/lib/sites/document";
import { professionalDisplayName } from "@/templates/shared";

/**
 * A marca do profissional no modelo Assinatura: o logo, quando houver;
 * senão um monograma com as iniciais. Usada no menu, na abertura, nos
 * divisores, na marca d'água, no fechamento e no rodapé.
 */
export function BrandMark({
  document,
  size,
  decorative = false,
}: {
  document: SiteDocument;
  size: "sm" | "md" | "lg" | "xl";
  /** Só enfeite (divisor, marca d'água): escondido de leitores de tela. */
  decorative?: boolean;
}) {
  const theme = resolveDocumentTheme(document);
  const name = professionalDisplayName(document.professional);

  if (theme.logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={theme.logoUrl}
        alt={decorative ? "" : name}
        aria-hidden={decorative ? true : undefined}
        className={`as-mark as-mark-${size} as-mark-logo`}
      />
    );
  }

  return (
    <span
      className={`as-mark as-mark-${size} as-mark-monogram`}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : name}
    >
      {initialsFor(name)}
    </span>
  );
}

/** Divisor entre blocos: linha fina com a marca pequena no meio, como um carimbo. */
export function BrandDivider({ document }: { document: SiteDocument }) {
  return (
    <div className="as-divider" aria-hidden="true">
      <span className="as-divider-line" />
      <BrandMark document={document} size="sm" decorative />
      <span className="as-divider-line" />
    </div>
  );
}

/** Marca d'água grande e suave no fundo de uma seção de destaque. */
export function BrandWatermark({ document }: { document: SiteDocument }) {
  return (
    <div className="as-watermark" aria-hidden="true">
      <BrandMark document={document} size="xl" decorative />
    </div>
  );
}
