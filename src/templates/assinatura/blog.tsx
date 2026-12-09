import type { ReactNode } from "react";

import { Markdown } from "@/lib/markdown";
import { BlogAuthorBox, BlogRelated, blogExtrasCss } from "@/templates/blog/extras";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { BrandMark } from "@/templates/assinatura/brand";
import { AssinaturaShell } from "@/templates/assinatura/shell";
import { ScrollReveal } from "@/templates/scroll-reveal";
import { professionalDisplayName, siteHref } from "@/templates/shared";

type BlogProps = {
  document: SiteDocument;
  banner?: ReactNode;
  basePath?: string;
};

type BlogPostProps = BlogProps & {
  post: SiteDocumentBlogPost;
};

export function AssinaturaBlogList({ document, banner, basePath = "" }: BlogProps) {
  const blog = document.blog;
  return (
    <AssinaturaShell document={document} banner={banner} basePath={basePath}>
      <style>{css}</style>
      <section className="as-section as-blog-hero">
        <div className="as-narrow as-center">
          <BrandMark document={document} size="md" decorative />
          <p className="as-kicker" style={{ marginTop: "1.2rem" }}>
            Blog
          </p>
          <h1 className="as-title">{blog.title}</h1>
          {blog.intro ? <p className="as-lead as-blog-intro">{blog.intro}</p> : null}
        </div>
      </section>
      <section className="as-section as-section-alt">
        <div className="as-narrow as-blog-list">
          {blog.posts.map((post, index) => (
            <ScrollReveal key={post.slug} delayMs={Math.min(index * 40, 160)}>
              <a href={siteHref(`/blog/${post.slug}`, basePath)} className="as-card as-blog-card">
                <h2>{post.title}</h2>
                {post.excerpt ? <p>{post.excerpt}</p> : null}
                <span className="as-blog-more">Ler artigo →</span>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </AssinaturaShell>
  );
}

export function AssinaturaBlogPost({ document, post, banner, basePath = "" }: BlogPostProps) {
  const name = professionalDisplayName(document.professional);
  return (
    <AssinaturaShell document={document} banner={banner} basePath={basePath}>
      <style>{css}</style>
      <article className="as-section">
        <div className="as-narrow">
          <a href={siteHref("/blog", basePath)} className="as-blog-back">
            ← Blog
          </a>
          <header className="as-blog-post-head">
            <h1 className="as-title">{post.title}</h1>
            <p className="as-blog-author">
              <BrandMark document={document} size="sm" decorative />
              <span>{name}</span>
            </p>
          </header>
          <div className="as-blog-body">
            <Markdown source={post.body_markdown} />
          </div>
          <style>{blogExtrasCss}</style>
          <BlogAuthorBox document={document} post={post} basePath={basePath} />
          <BlogRelated document={document} post={post} basePath={basePath} />
        </div>
      </article>
    </AssinaturaShell>
  );
}

const css = `
.as-blog-hero .as-title { margin-inline: auto; }
.as-blog-hero .as-mark { margin-inline: auto; }
.as-blog-intro { margin-inline: auto; }
.as-blog-list { display: grid; gap: 1rem; }
.as-blog-card {
  display: grid;
  gap: 0.6rem;
  text-decoration: none;
  transition: transform 0.2s ease;
}
.as-blog-card:hover { transform: translateY(-2px); }
.as-blog-card h2 {
  margin: 0;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: 1.5rem;
  font-weight: 400;
  line-height: 1.2;
}
.as-blog-card p { margin: 0; color: var(--as-muted); line-height: 1.65; }
.as-blog-more { font-size: 0.9rem; font-weight: 600; color: var(--as-accent); }
.as-blog-back {
  display: inline-block;
  margin-bottom: 1.5rem;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--as-accent) !important;
  text-decoration: none;
}
.as-blog-post-head { display: grid; gap: 1.1rem; }
.as-blog-author {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0;
  font-size: 0.92rem;
  color: var(--as-muted);
}
.as-blog-body { margin-top: 2.2rem; }
.as-blog-body h2, .as-blog-body h3 {
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-weight: 400;
  margin: 2rem 0 0.75rem;
}
.as-blog-body p, .as-blog-body li { color: var(--as-muted); line-height: 1.85; margin: 0.85rem 0; }
.as-blog-body ul, .as-blog-body ol { padding-left: 1.3rem; }
.as-blog-body blockquote {
  margin: 1.5rem 0;
  padding: 0.6rem 1.2rem;
  border-left: 3px solid var(--as-accent);
  background: rgb(var(--as-accent-rgb) / 0.06);
  border-radius: 0 12px 12px 0;
}
.as-blog-body a { color: var(--as-accent); }
`;
