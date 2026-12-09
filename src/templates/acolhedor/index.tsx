import { Fragment, type ReactNode } from "react";

import type { SiteDocument } from "@/lib/sites/document";
import { BlogLatest, blogExtrasCss, latestPostsAnchor } from "@/templates/blog/extras";
import { renderAcolhedorSection } from "@/templates/acolhedor/sections";
import { AcolhedorShell } from "@/templates/acolhedor/shell";
import { homeSections, ScrollReveal } from "@/templates/shared";

type AcolhedorTemplateProps = {
  document: SiteDocument;
  banner?: ReactNode;
  basePath?: string;
};

export function AcolhedorTemplate({
  document,
  banner,
  basePath = "",
}: AcolhedorTemplateProps) {
  const sections = homeSections(document);
  // Últimos artigos do blog antes das dúvidas (ou do contato).
  const latestAnchor = latestPostsAnchor(sections);
  const latest =
    document.blog.enabled && document.blog.posts.length > 0 ? (
    <ScrollReveal>
      <style>{blogExtrasCss}</style>
      <BlogLatest document={document} basePath={basePath} />
    </ScrollReveal>
    ) : null;

  return (
    <AcolhedorShell document={document} banner={banner} basePath={basePath}>
      {sections.map((section, index) => {
        const node = renderAcolhedorSection(section, document);
        const isHero = section.module === "hero";
        return (
          <Fragment key={section.key}>
            {section.key === latestAnchor ? latest : null}
            <ScrollReveal
              immediate={isHero}
              delayMs={isHero ? 0 : Math.min(index * 40, 160)}
            >
              {node}
            </ScrollReveal>
          </Fragment>
        );
      })}
      {latestAnchor ? null : latest}
    </AcolhedorShell>
  );
}
