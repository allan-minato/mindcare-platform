import { Fragment, type ReactNode } from "react";

import type { SiteDocument } from "@/lib/sites/document";
import { BlogLatest, blogExtrasCss, latestPostsAnchor } from "@/templates/blog/extras";
import { BrandDivider } from "@/templates/assinatura/brand";
import {
  assinaturaSectionsCss,
  renderAssinaturaSection,
} from "@/templates/assinatura/sections";
import { AssinaturaShell } from "@/templates/assinatura/shell";
import { homeSections, ScrollReveal, sectionHasNavContent } from "@/templates/shared";

type AssinaturaTemplateProps = {
  document: SiteDocument;
  banner?: ReactNode;
  basePath?: string;
};

/** Antes destes blocos entra o divisor com a marca, como um carimbo. */
const DIVIDER_BEFORE = new Set(["approach", "specialties", "audience", "faq"]);

export function AssinaturaTemplate({
  document,
  banner,
  basePath = "",
}: AssinaturaTemplateProps) {
  const sections = homeSections(document);
  const latestAnchor = latestPostsAnchor(sections);
  const latest =
    document.blog.enabled && document.blog.posts.length > 0 ? (
    <ScrollReveal>
      <style>{blogExtrasCss}</style>
      <BlogLatest document={document} basePath={basePath} />
    </ScrollReveal>
    ) : null;

  return (
    <AssinaturaShell document={document} banner={banner} basePath={basePath}>
      <style>{assinaturaSectionsCss}</style>
      {sections.map((section, index) => {
        const node = renderAssinaturaSection(section, document);
        const isHero = section.module === "hero";
        if (!node) return null;
        return (
          <Fragment key={section.key}>
            {section.key === latestAnchor ? latest : null}
            {DIVIDER_BEFORE.has(section.module) && sectionHasNavContent(section) ? (
              <BrandDivider document={document} />
            ) : null}
            <ScrollReveal immediate={isHero} delayMs={isHero ? 0 : Math.min(index * 40, 160)}>
              {node}
            </ScrollReveal>
          </Fragment>
        );
      })}
      {latestAnchor ? null : latest}
    </AssinaturaShell>
  );
}
