import type { ReactNode } from "react";

import { Markdown } from "@/lib/markdown";
import { BlogRelated, BlogUpdatedNote, blogExtrasCss } from "@/templates/blog/extras";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { revistaPostDate, revistaReadingTime, revistaReadingCss } from "@/templates/revista/reading";
import { revistaSectionsCss } from "@/templates/revista/sections";
import { RevistaShell } from "@/templates/revista/shell";
import { ScrollReveal } from "@/templates/scroll-reveal";
import { formatCouncil, professionalDisplayName, siteHref, whatsappHref } from "@/templates/shared";

type BlogProps = {
  document: SiteDocument;
  banner?: ReactNode;
  basePath?: string;
};

type BlogPostProps = BlogProps & {
  post: SiteDocumentBlogPost;
};

/** Lista de artigos: capa da edição com o destaque e o arquivo em grade. */
export function RevistaBlogList({ document, banner, basePath = "" }: BlogProps) {
  const blog = document.blog;
  const [featured, ...others] = blog.posts;
  const name = professionalDisplayName(document.professional);

  return (
    <RevistaShell document={document} banner={banner} basePath={basePath}>
      <style>{`${revistaSectionsCss}${revistaReadingCss}${css}`}</style>
      <section className="rv-section rv-blog-hero">
        <div className="rv-wrap">
          <p className="rv-kicker">
            <span className="rv-kicker-bar" aria-hidden="true" />
            Leituras · {name}
          </p>
          <h1 className="rv-blog-title">{blog.title}</h1>
          {blog.intro ? <p className="rv-lede rv-blog-intro">{blog.intro}</p> : null}
        </div>
      </section>

      {featured ? (
        <section className="rv-blog-featured">
          <div className="rv-wrap">
            <a href={siteHref(`/blog/${featured.slug}`, basePath)} className="rv-story-link rv-blog-feature" data-has-cover={featured.cover_image_url ? "true" : undefined}>
              {featured.cover_image_url ? (
                <div className="rv-story-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featured.cover_image_url} alt="" decoding="async" />
                </div>
              ) : null}
              <div className="rv-blog-feature-text">
                <p className="rv-story-meta">
                  <span>Mais recente</span>
                  {revistaPostDate(featured) ? <span>{revistaPostDate(featured)}</span> : null}
                  {revistaReadingTime(featured) ? <span>{revistaReadingTime(featured)}</span> : null}
                </p>
                <h2 className="rv-story-title">{featured.title}</h2>
                {featured.excerpt ? <p className="rv-story-excerpt">{featured.excerpt}</p> : null}
                <span className="rv-story-more">
                  Ler artigo <span aria-hidden="true">→</span>
                </span>
              </div>
            </a>
          </div>
        </section>
      ) : null}

      {others.length > 0 ? (
        <section className="rv-section rv-blog-archive">
          <div className="rv-wrap">
            <p className="rv-kicker">
              <span className="rv-kicker-bar" aria-hidden="true" />
              Arquivo
            </p>
            <div className="rv-blog-grid">
              {others.map((post, index) => (
                <ScrollReveal key={post.slug} delayMs={Math.min(index * 40, 160)}>
                  <a href={siteHref(`/blog/${post.slug}`, basePath)} className="rv-story-link rv-blog-card">
                    {post.cover_image_url ? (
                      <div className="rv-story-cover">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={post.cover_image_url} alt="" loading="lazy" decoding="async" />
                      </div>
                    ) : null}
                    {revistaPostDate(post) ? <p className="rv-story-meta">{revistaPostDate(post)}</p> : null}
                    <h2 className="rv-story-title rv-story-title-sm">{post.title}</h2>
                    {post.excerpt ? <p className="rv-story-excerpt">{post.excerpt}</p> : null}
                  </a>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </RevistaShell>
  );
}

/** Artigo: título grande, linha fina, capa larga e assinatura no fim. */
export function RevistaBlogPost({ document, post, banner, basePath = "" }: BlogPostProps) {
  const name = professionalDisplayName(document.professional);
  const council = formatCouncil(document.professional);
  const specialty = document.professional.specialty?.trim();
  const photo = document.professional.photo_url?.trim();
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const date = revistaPostDate(post);
  const time = revistaReadingTime(post);

  return (
    <RevistaShell document={document} banner={banner} basePath={basePath}>
      <style>{`${revistaSectionsCss}${revistaReadingCss}${css}`}</style>
      <article>
        <header className="rv-section rv-post-head">
          <div className="rv-narrow">
            <a href={siteHref("/blog", basePath)} className="rv-link rv-post-back">
              <span aria-hidden="true">←</span> Leituras
            </a>
            <p className="rv-story-meta rv-post-meta">
              <span>Artigo</span>
              {date ? <span>{date}</span> : null}
              {time ? <span>{time}</span> : null}
            </p>
            <h1 className="rv-post-title">{post.title}</h1>
            {post.excerpt ? <p className="rv-lede rv-post-dek">{post.excerpt}</p> : null}
            <p className="rv-post-byline">
              Por <strong>{name}</strong>
              {council ? ` · ${council}` : ""}
            </p>
          </div>
        </header>
        {post.cover_image_url ? (
          <div className="rv-wrap rv-post-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={post.cover_image_url} alt="" decoding="async" />
          </div>
        ) : null}
        <div className="rv-narrow rv-post-body">
          <Markdown source={post.body_markdown} />
        </div>
        <aside className="rv-narrow rv-post-author" aria-label="Sobre quem escreveu">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" loading="lazy" decoding="async" />
          ) : null}
          <div>
            <p className="rv-post-author-name">{name}</p>
            {specialty || council ? (
              <p className="rv-post-author-role">{[specialty, council].filter(Boolean).join(" · ")}</p>
            ) : null}
            {whatsapp ? (
              <a href={whatsapp} className="rv-btn rv-btn-sm rv-post-author-cta" target="_blank" rel="noreferrer">
                Agendar uma conversa <span className="rv-btn-arrow" aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        </aside>
        <div className="rv-narrow">
          <style>{blogExtrasCss}</style>
          <BlogUpdatedNote post={post} />
          <BlogRelated document={document} post={post} basePath={basePath} />
        </div>
      </article>
    </RevistaShell>
  );
}

const css = `
.rv-blog-hero { padding-bottom: clamp(2.5rem, 6cqi, 4rem); }
.rv-blog-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 350;
  font-size: clamp(3rem, 10cqi, 8rem);
  line-height: 0.92;
  letter-spacing: -0.05em;
}
.rv-blog-intro { margin-top: 1.75rem; max-width: 40ch; color: var(--rv-muted); }
.rv-blog-featured { padding-bottom: clamp(3rem, 8cqi, 5rem); }
.rv-blog-feature { padding-top: 2rem; border-top: 1px solid var(--rv-ink); gap: 2rem; }
.rv-blog-feature-text { display: grid; gap: 0.9rem; align-content: center; }
.rv-blog-archive { background: var(--rv-surface); }
.rv-blog-grid { display: grid; gap: 3rem 2.5rem; }
.rv-blog-card { padding-top: 1.25rem; border-top: 1px solid var(--rv-line-strong); }

.rv-post-head { padding-bottom: clamp(2.5rem, 6cqi, 4rem); }
.rv-post-back { margin-bottom: 2.5rem; }
.rv-post-meta { margin-bottom: 1.25rem; }
.rv-post-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 350;
  font-size: clamp(2.4rem, 6.6cqi, 4.6rem);
  line-height: 1;
  letter-spacing: -0.04em;
  text-wrap: balance;
}
.rv-post-dek { margin: 1.75rem 0 0; color: var(--rv-muted); }
.rv-post-byline {
  margin: 2rem 0 0;
  padding-top: 1.1rem;
  border-top: 1px solid var(--rv-line);
  font-size: 0.92rem;
  color: var(--rv-muted);
}
.rv-post-byline strong { color: var(--rv-ink); font-weight: 600; }
.rv-post-cover img {
  display: block;
  width: 100%;
  aspect-ratio: 21 / 9;
  object-fit: cover;
  object-position: 50% 30%;
  border-radius: var(--rv-radius-card);
}
.rv-post-body { padding: clamp(2.5rem, 6cqi, 4rem) 0 0; font-size: 1.08rem; }
.rv-post-body h2, .rv-post-body h3 {
  margin: 2.6rem 0 0.9rem;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 400;
  line-height: 1.15;
  letter-spacing: -0.02em;
}
.rv-post-body h2 { font-size: 1.9rem; }
.rv-post-body h3 { font-size: 1.45rem; }
.rv-post-body p, .rv-post-body li { color: var(--rv-ink); line-height: 1.85; margin: 1rem 0; }
.rv-post-body ul, .rv-post-body ol { padding-left: 1.3rem; }
.rv-post-body a { color: var(--rv-accent); text-underline-offset: 3px; }
.rv-post-body blockquote {
  margin: 2.25rem 0;
  padding: 0 0 0 1.5rem;
  border-left: 2px solid var(--rv-accent);
  font-family: var(--font-revista-display), Georgia, serif;
  font-style: italic;
  font-size: 1.35rem;
  line-height: 1.45;
}
.rv-post-body blockquote p { color: inherit; }
.rv-post-author {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 1.25rem;
  margin-top: 3.5rem;
  margin-bottom: clamp(4rem, 9cqi, 6rem);
  padding-top: 1.75rem;
  border-top: 1px solid var(--rv-ink);
}
.rv-post-author img { width: 4.5rem; height: 4.5rem; border-radius: 999px; object-fit: cover; object-position: 50% 30%; }
.rv-post-author-name { margin: 0; font-family: var(--font-revista-display), Georgia, serif; font-size: 1.3rem; }
.rv-post-author-role { margin: 0.2rem 0 0; font-size: 0.88rem; color: var(--rv-muted); }
.rv-post-author-cta { margin-top: 1rem; }

@container site (min-width: 640px) {
  .rv-blog-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@container site (min-width: 960px) {
  .rv-blog-feature[data-has-cover] { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: 4rem; }
  .rv-blog-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
`;
