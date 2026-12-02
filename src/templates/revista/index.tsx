import { Fragment, type ReactNode } from "react";

import type { SiteDocument } from "@/lib/sites/document";
import { RevistaReading, revistaReadingCss } from "@/templates/revista/reading";
import { renderRevistaSection, revistaSectionsCss } from "@/templates/revista/sections";
import { RevistaShell } from "@/templates/revista/shell";
import { homeSections, ScrollReveal } from "@/templates/shared";

type RevistaTemplateProps = {
  document: SiteDocument;
  banner?: ReactNode;
  basePath?: string;
};

/**
 * Página inicial do modelo Revista. A ordem e a visibilidade das seções
 * vêm do editor; o modelo só acrescenta "Leituras" (os artigos reais do
 * blog) antes das dúvidas, ou antes do contato quando não há dúvidas.
 */
export function RevistaTemplate({ document, banner, basePath = "" }: RevistaTemplateProps) {
  const sections = homeSections(document);
  const renderable = sections.filter((section) => section.module !== "hero");
  const anchor =
    renderable.find((section) => section.module === "faq") ??
    renderable.find((section) => section.module === "contact");
  const reading = <RevistaReading document={document} basePath={basePath} />;

  return (
    <RevistaShell document={document} banner={banner} basePath={basePath}>
      <style>{`${revistaSectionsCss}${revistaReadingCss}`}</style>
      {sections.map((section, index) => {
        const node = renderRevistaSection(section, document);
        if (!node) return null;
        const isHero = section.module === "hero";
        return (
          <Fragment key={section.key}>
            {anchor && section.key === anchor.key ? <ScrollReveal>{reading}</ScrollReveal> : null}
            {isHero ? node : <ScrollReveal delayMs={Math.min(index * 30, 120)}>{node}</ScrollReveal>}
          </Fragment>
        );
      })}
      {anchor ? null : <ScrollReveal>{reading}</ScrollReveal>}
    </RevistaShell>
  );
}
