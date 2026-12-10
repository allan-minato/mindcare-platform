import { blogPageLook, ownerPhotoWithFocus } from "@/lib/sites/blog-page";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { professionalDisplayName } from "@/lib/sites/document";
import { ScrollReveal } from "@/templates/scroll-reveal";
import { siteHref } from "@/templates/shared";

/**
 * Página /blog em formato editorial, igual para todos os modelos: coluna
 * estreita, título grande, foto de quem escreve e a lista de textos em
 * linhas (miniatura, assunto · leitura, título, resumo e "Ler o texto").
 * Fontes e cores vêm do modelo (`--lay-display`, `--lay-accent`).
 */

/** Título padrão quando o profissional ainda não deu nome ao blog. */
export const BLOG_DEFAULT_TITLE = "Textos sobre saúde mental";

function readingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  // Igual à página do artigo (arredonda para cima).
  return Math.max(1, Math.ceil(words / 200));
}

function postTopic(post: SiteDocumentBlogPost): string | null {
  const value = post.seo.category;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function blogSettings(document: SiteDocument): Record<string, unknown> {
  const seo = document.site.seo as Record<string, unknown>;
  return seo.blog && typeof seo.blog === "object" && !Array.isArray(seo.blog)
    ? (seo.blog as Record<string, unknown>)
    : {};
}

/** Imagem do topo: a escolhida em "Página do blog" ou a sua foto (perfil ou abertura). */
export function blogHeroImage(document: SiteDocument): string | null {
  const settings = blogSettings(document);
  if (settings.image === "none") return null;
  if (settings.image === "custom" && typeof settings.image_url === "string" && settings.image_url) {
    return settings.image_url;
  }
  return ownerPhotoWithFocus(document)?.url ?? null;
}

export function BlogIndex({
  document,
  basePath = "",
}: {
  document: SiteDocument;
  basePath?: string;
}) {
  const { blog, professional } = document;
  const title = blog.title && blog.title !== "Blog" ? blog.title : BLOG_DEFAULT_TITLE;
  const name = professionalDisplayName(professional);
  const heroImage = blogHeroImage(document);
  // O foco só vale para a sua foto; a imagem enviada em "Outra imagem" segue centralizada.
  const owner = ownerPhotoWithFocus(document);
  const heroStyle = owner && owner.url === heroImage ? owner.style : undefined;
  const look = blogPageLook(blogSettings(document));

  return (
    <>
      <section
        className="blogi-hero"
        data-title-size={look.titleSize}
        data-intro-size={look.introSize}
      >
        <div className="blogi-col">
          <nav className="blogi-crumbs" aria-label="Trilha">
            <a href={siteHref("/", basePath)}>Início</a>
            <span aria-hidden="true"> · </span>
            <span>Blog</span>
          </nav>
          <h1 className="blogi-title">{title}</h1>
          {heroImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={heroImage} alt={name} className="blogi-photo" style={heroStyle} />
          ) : null}
          {blog.intro ? <p className="blogi-intro">{blog.intro}</p> : null}
        </div>
      </section>

      <section className="blogi-list-section" aria-label="Textos" data-layout={look.listLayout}>
        <div className="blogi-col">
          {blog.posts.length === 0 ? (
            <p className="blogi-empty">Novos textos em breve.</p>
          ) : (
            <ol className="blogi-list">
              {blog.posts.map((post, index) => {
                const href = siteHref(`/blog/${post.slug}`, basePath);
                const topic = postTopic(post);
                const meta = [topic, `Leitura de ${readingMinutes(post.body_markdown)} min`]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <li key={post.slug}>
                    <ScrollReveal delayMs={Math.min(index * 50, 200)}>
                      <article className="blogi-row">
                        <a href={href} className="blogi-thumb" tabIndex={-1} aria-hidden="true">
                          {post.cover_image_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={post.cover_image_url} alt="" loading="lazy" />
                          ) : (
                            <span className="blogi-thumb-card">
                              {topic ? <span className="blogi-thumb-topic">{topic}</span> : null}
                              <span className="blogi-thumb-title">{post.title}</span>
                              <i className="blogi-thumb-mark" />
                            </span>
                          )}
                        </a>
                        <div className="blogi-text">
                          <p className="blogi-meta">{meta}</p>
                          <h2 className="blogi-post-title">
                            <a href={href}>{post.title}</a>
                          </h2>
                          {post.excerpt ? <p className="blogi-excerpt">{post.excerpt}</p> : null}
                          <a href={href} className="blogi-more">
                            Ler o texto <span aria-hidden="true">→</span>
                          </a>
                        </div>
                      </article>
                    </ScrollReveal>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </section>
    </>
  );
}

export const blogIndexCss = `
.blogi-col {
  width: min(100% - 2.5rem, 42rem);
  margin-inline: auto;
}
.blogi-hero { padding: clamp(2.5rem, 7vw, 4.5rem) 0 clamp(2rem, 5vw, 3rem); }
.blogi-crumbs {
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lay-accent, currentColor);
}
.blogi-crumbs a { color: inherit; text-decoration: none; }
.blogi-crumbs a:hover { text-decoration: underline; text-underline-offset: 3px; }
.blogi-title {
  margin: 1.1rem 0 0;
  font-family: var(--lay-display, inherit);
  font-size: clamp(2.2rem, 5.2vw, 3.4rem);
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.015em;
  color: color-mix(in srgb, var(--lay-accent, currentColor) 55%, currentColor);
}
.blogi-photo {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 2;
  margin-top: clamp(1.5rem, 4vw, 2.25rem);
  object-fit: cover;
  object-position: center 25%;
  border-radius: var(--lay-radius, 0);
}
.blogi-intro {
  margin: 1.4rem 0 0;
  font-size: 1rem;
  line-height: 1.7;
  opacity: 0.8;
}

.blogi-list-section {
  padding: clamp(2.5rem, 6vw, 4rem) 0 clamp(3rem, 8vw, 5.5rem);
  border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
}
.blogi-list { margin: 0; padding: 0; list-style: none; }
.blogi-list > li { border-top: 1px solid color-mix(in srgb, currentColor 13%, transparent); }
.blogi-list > li:last-child { border-bottom: 1px solid color-mix(in srgb, currentColor 13%, transparent); }
.blogi-row {
  display: grid;
  grid-template-columns: 10.5rem minmax(0, 1fr);
  gap: 1.5rem;
  align-items: start;
  padding: 1.6rem 0;
}
.blogi-thumb {
  display: block;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: var(--lay-radius, 0);
  color: inherit;
  text-decoration: none;
}
.blogi-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
.blogi-row:hover .blogi-thumb img { transform: scale(1.03); }
.blogi-thumb-card {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.35rem;
  height: 100%;
  padding: 0.75rem 1.4rem 0.75rem 0.8rem;
  border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
  border-radius: inherit;
  background: color-mix(in srgb, var(--lay-accent, currentColor) 9%, transparent);
}
.blogi-thumb-topic {
  font-size: 0.55rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--lay-accent, currentColor);
}
.blogi-thumb-title {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-family: var(--lay-display, inherit);
  font-size: 0.95rem;
  font-style: italic;
  line-height: 1.3;
  opacity: 0.85;
}
.blogi-thumb-mark {
  position: absolute;
  top: 0.6rem;
  right: 0.6rem;
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 999px;
  background: var(--lay-accent, currentColor);
  opacity: 0.7;
}
.blogi-text { display: grid; gap: 0.5rem; min-width: 0; }
.blogi-meta {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.65;
}
.blogi-post-title {
  margin: 0;
  font-family: var(--lay-display, inherit);
  font-size: clamp(1.25rem, 2.4vw, 1.55rem);
  font-weight: 500;
  line-height: 1.22;
}
.blogi-post-title a {
  color: color-mix(in srgb, var(--lay-accent, currentColor) 55%, currentColor);
  text-decoration: none;
}
.blogi-post-title a:hover { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1px; }
.blogi-excerpt { margin: 0; font-size: 0.93rem; line-height: 1.6; opacity: 0.78; }
.blogi-more {
  justify-self: start;
  margin-top: 0.25rem;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lay-accent, currentColor);
  text-decoration: none;
}
.blogi-more:hover { text-decoration: underline; text-underline-offset: 3px; }
.blogi-empty { margin: 0; opacity: 0.7; }
@media (max-width: 560px) {
  .blogi-row { grid-template-columns: 6.5rem minmax(0, 1fr); gap: 1rem; padding: 1.25rem 0; }
  .blogi-thumb-title { font-size: 0.78rem; -webkit-line-clamp: 3; }
  .blogi-thumb-topic { display: none; }
  .blogi-excerpt { display: none; }
}

/* Tamanhos escolhidos em "Página do blog". */
.blogi-hero[data-title-size="menor"] .blogi-title { font-size: clamp(1.8rem, 4vw, 2.5rem); }
.blogi-hero[data-title-size="maior"] .blogi-title { font-size: clamp(2.7rem, 6.6vw, 4.4rem); line-height: 1.04; }
.blogi-hero[data-intro-size="menor"] .blogi-intro { font-size: 0.9rem; }
.blogi-hero[data-intro-size="maior"] .blogi-intro { font-size: clamp(1.1rem, 1.8vw, 1.25rem); line-height: 1.6; }

/* Cards: duas colunas, capa em cima. */
.blogi-list-section[data-layout="grade"] .blogi-col { width: min(100% - 2.5rem, 60rem); }
.blogi-list-section[data-layout="grade"] .blogi-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
  gap: 2.25rem 1.75rem;
}
.blogi-list-section[data-layout="grade"] .blogi-list > li { border: 0; }
.blogi-list-section[data-layout="grade"] .blogi-row,
.blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-row {
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
  padding: 0;
}
.blogi-list-section[data-layout="grade"] .blogi-thumb { aspect-ratio: 16 / 10; }
.blogi-list-section[data-layout="grade"] .blogi-thumb-title { font-size: 1.15rem; }

/* Destaque: o mais recente grande, os outros em lista. */
.blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child {
  border-top: 0;
  padding-bottom: 2rem;
}
.blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-thumb { aspect-ratio: 16 / 9; }
.blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-thumb-title {
  font-size: clamp(1.3rem, 3vw, 1.9rem);
  padding-right: 2rem;
}
.blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-post-title {
  font-size: clamp(1.6rem, 3.4vw, 2.2rem);
}
@media (max-width: 560px) {
  .blogi-list-section[data-layout="grade"] .blogi-row,
  .blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-row { padding: 0; }
  .blogi-list-section[data-layout="grade"] .blogi-excerpt,
  .blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-excerpt { display: block; }
  .blogi-list-section[data-layout="grade"] .blogi-thumb-topic,
  .blogi-list-section[data-layout="destaque"] .blogi-list > li:first-child .blogi-thumb-topic { display: inline; }
}
`;
