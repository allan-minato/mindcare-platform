import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { REVISTA_READING_ID } from "@/templates/revista/labels";
import { siteHref } from "@/templates/shared";

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

/** Data de publicação por extenso ("3 de março de 2026"), ou nada. */
export function revistaPostDate(post: SiteDocumentBlogPost): string | null {
  if (!post.published_at) return null;
  const date = new Date(post.published_at);
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
}

/** Tempo de leitura estimado a partir do texto real do artigo. */
export function revistaReadingTime(post: SiteDocumentBlogPost): string | null {
  const words = post.body_markdown.trim().split(/\s+/).filter(Boolean).length;
  if (words < 60) return null;
  return `${Math.max(1, Math.round(words / 200))} min de leitura`;
}

/**
 * "Leituras": os artigos publicados no blog, na própria página inicial.
 * Um em destaque (com a capa, se houver) e até três na lateral.
 */
export function RevistaReading({ document, basePath = "" }: { document: SiteDocument; basePath?: string }) {
  const { blog } = document;
  if (!blog.enabled || blog.posts.length === 0) return null;
  const [featured, ...others] = blog.posts;
  const side = others.slice(0, 3);
  const featuredDate = revistaPostDate(featured);
  const featuredTime = revistaReadingTime(featured);

  return (
    <section id={REVISTA_READING_ID} className="rv-section rv-reading">
      <div className="rv-wrap">
        <header className="rv-head">
          <p className="rv-kicker">
            <span className="rv-kicker-bar" aria-hidden="true" />
            Leituras
          </p>
          <div className="rv-head-row rv-reading-head">
            <h2 className="rv-title">{blog.title || "Artigos"}</h2>
            <a href={siteHref("/blog", basePath)} className="rv-link">
              Todos os artigos <span aria-hidden="true">→</span>
            </a>
          </div>
          {blog.intro ? <p className="rv-body rv-reading-intro">{blog.intro}</p> : null}
        </header>

        <div className="rv-reading-grid" data-single={side.length === 0 ? "true" : undefined}>
          <article className="rv-story rv-story-featured">
            <a href={siteHref(`/blog/${featured.slug}`, basePath)} className="rv-story-link">
              {featured.cover_image_url ? (
                <div className="rv-story-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={featured.cover_image_url} alt="" loading="lazy" decoding="async" />
                </div>
              ) : null}
              <p className="rv-story-meta">
                <span>Em destaque</span>
                {featuredDate ? <span>{featuredDate}</span> : null}
                {featuredTime ? <span>{featuredTime}</span> : null}
              </p>
              <h3 className="rv-story-title">{featured.title}</h3>
              {featured.excerpt ? <p className="rv-story-excerpt">{featured.excerpt}</p> : null}
              <span className="rv-story-more">
                Ler artigo <span aria-hidden="true">→</span>
              </span>
            </a>
          </article>

          {side.length > 0 ? (
            <ol className="rv-story-list">
              {side.map((post) => {
                const date = revistaPostDate(post);
                return (
                  <li key={post.slug}>
                    <a href={siteHref(`/blog/${post.slug}`, basePath)} className="rv-story-link">
                      {date ? <p className="rv-story-meta">{date}</p> : null}
                      <h3 className="rv-story-title rv-story-title-sm">{post.title}</h3>
                      {post.excerpt ? <p className="rv-story-excerpt">{post.excerpt}</p> : null}
                    </a>
                  </li>
                );
              })}
            </ol>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export const revistaReadingCss = `
.rv-reading-head { grid-template-columns: minmax(0, 1fr); }
.rv-reading-head .rv-link { justify-self: start; }
.rv-reading-intro { margin-top: 1.25rem; }
.rv-reading-grid { display: grid; gap: 2.5rem; }
.rv-story-link { display: grid; gap: 0.85rem; text-decoration: none; }
.rv-story-cover { overflow: hidden; border-radius: var(--rv-radius-card); background: var(--rv-surface); }
.rv-story-cover img {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
  object-position: 50% 30%;
  transition: transform 1.2s var(--rv-ease);
}
.rv-story-link:hover .rv-story-cover img { transform: scale(1.04); }
.rv-story-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem 1rem;
  margin: 0.4rem 0 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rv-muted);
}
.rv-story-meta span:first-child { color: var(--rv-accent); }
.rv-story-list .rv-story-meta { color: var(--rv-muted); }
.rv-story-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 400;
  font-size: clamp(1.7rem, 3.6cqi, 2.6rem);
  line-height: 1.08;
  letter-spacing: -0.03em;
  text-wrap: balance;
  transition: color 0.2s ease;
}
.rv-story-title-sm { font-size: clamp(1.25rem, 2.1cqi, 1.5rem); line-height: 1.2; letter-spacing: -0.015em; }
.rv-story-link:hover .rv-story-title { color: var(--rv-accent); }
.rv-story-excerpt {
  margin: 0;
  color: var(--rv-muted);
  line-height: 1.7;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.rv-story-more { font-size: 0.92rem; font-weight: 600; color: var(--rv-accent); }
.rv-story-list { display: grid; margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--rv-ink); }
.rv-story-list li { padding: 1.5rem 0; border-bottom: 1px solid var(--rv-line); }
@container site (min-width: 960px) {
  .rv-reading-head { grid-template-columns: minmax(0, 1fr) auto; }
  .rv-reading-grid { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: 4.5rem; align-items: start; }
  .rv-reading-grid[data-single] { grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); }
}
`;
