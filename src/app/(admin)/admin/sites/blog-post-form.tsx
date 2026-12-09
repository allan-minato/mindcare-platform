"use client";

import { useActionState, useMemo, useRef, useState, type ReactNode } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { IconAlertCircle } from "@/components/portal/icons";
import { MarkdownEditor } from "@/components/portal/markdown-editor";
import { SegmentedTab } from "@/components/portal/segmented-tab";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";
import { buildLiveBlogPost } from "@/components/site-editor/build-live-blog-post";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import { sensitivePhrases } from "@/lib/ai-content/identity-check";
import { BLOG_TEMPLATES, readingStats } from "@/lib/sites/blog-helpers";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { suggestPostSlug, type SitePost } from "@/lib/sites/posts";

type MobileTab = "edit" | "preview";

type BlogPostFormProps = {
  action: (
    state: BlogActionState,
    formData: FormData,
  ) => Promise<BlogActionState>;
  post?: SitePost | null;
  /** Título já escolhido (ex.: vindo de uma ideia de artigo). */
  initialTitle?: string;
  deleteAction?: () => Promise<BlogActionState>;
  cancelHref: string;
  previewDocument: SiteDocument;
  previewBasePath: string;
  fullPreviewHref?: string;
  /** Endereço público até /blog/, para mostrar o link do artigo. */
  blogUrlPrefix: string;
  siteId: string;
  header?: ReactNode;
};

const initialState: BlogActionState = {};

/** Tema do artigo para os modelos: a parte do título antes de ":" ou "?". */
function topicFromTitle(title: string): string {
  const topic = title.split(/[:?]/)[0]?.trim();
  return topic || "o tema";
}
const SEO_TITLE_IDEAL = 60;
const SEO_DESCRIPTION_IDEAL = 155;

export function BlogPostForm({
  action,
  post,
  initialTitle,
  deleteAction,
  cancelHref,
  previewDocument,
  previewBasePath,
  fullPreviewHref,
  blogUrlPrefix,
  siteId,
  header,
}: BlogPostFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useActionToast(pending, state, "Artigo salvo");

  const startTitle = post?.title ?? initialTitle ?? "";
  const saved = {
    title: startTitle,
    slug: post?.slug ?? (initialTitle ? suggestPostSlug(initialTitle) : ""),
    excerpt: post?.excerpt ?? "",
    cover: post?.cover_image_url ?? "",
    body: post?.body_markdown ?? "",
    ready: post?.status === "published",
    seoTitle: typeof post?.seo.title === "string" ? post.seo.title : "",
    seoDescription: typeof post?.seo.description === "string" ? post.seo.description : "",
  };

  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [title, setTitle] = useState(saved.title);
  const [slug, setSlug] = useState(saved.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [editingSlug, setEditingSlug] = useState(false);
  const [excerpt, setExcerpt] = useState(saved.excerpt);
  const [coverImageUrl, setCoverImageUrl] = useState(saved.cover);
  const [body, setBody] = useState(saved.body);
  const [ready, setReady] = useState(saved.ready);
  const [seoTitle, setSeoTitle] = useState(saved.seoTitle);
  const [seoDescription, setSeoDescription] = useState(saved.seoDescription);
  const [deleteState, setDeleteState] = useState<BlogActionState>({});
  const [deleting, setDeleting] = useState(false);

  const isDirty =
    title !== saved.title ||
    slug !== saved.slug ||
    excerpt !== saved.excerpt ||
    coverImageUrl !== saved.cover ||
    body !== saved.body ||
    ready !== saved.ready ||
    seoTitle !== saved.seoTitle ||
    seoDescription !== saved.seoDescription;

  function discardChanges() {
    setTitle(saved.title);
    setSlug(saved.slug);
    setExcerpt(saved.excerpt);
    setCoverImageUrl(saved.cover);
    setBody(saved.body);
    setReady(saved.ready);
    setSeoTitle(saved.seoTitle);
    setSeoDescription(saved.seoDescription);
  }

  const formRef = useRef<HTMLFormElement>(null);
  const { shortcutLabel, shortcutTitle } = useUnsavedChanges(isDirty, pending, formRef);

  const stats = readingStats(body);
  const ethics = useMemo(
    () => sensitivePhrases(`${title}\n${excerpt}\n${body}`),
    [title, excerpt, body],
  );

  const basePost = useMemo<SiteDocumentBlogPost | null>(() => {
    if (!post) return null;
    return {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      body_markdown: post.body_markdown,
      cover_image_url: post.cover_image_url,
      published_at: post.published_at,
      seo: post.seo,
    };
  }, [post]);

  const livePost = useMemo(
    () =>
      buildLiveBlogPost(
        {
          title,
          slug,
          excerpt,
          body_markdown: body,
          cover_image_url: coverImageUrl,
          seo_title: seoTitle,
          seo_description: seoDescription,
        },
        basePost,
      ),
    [title, slug, excerpt, body, coverImageUrl, seoTitle, seoDescription, basePost],
  );

  const googleTitle = seoTitle.trim() || title.trim() || "Título do artigo";
  const googleDescription =
    seoDescription.trim() || excerpt.trim() || "O resumo do artigo aparece aqui.";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--portal-line)] bg-[var(--mc-card)] px-5 py-2 lg:hidden">
        <SegmentedTab active={mobileTab === "edit"} onClick={() => setMobileTab("edit")}>
          Escrever
        </SegmentedTab>
        <SegmentedTab active={mobileTab === "preview"} onClick={() => setMobileTab("preview")}>
          Prévia
        </SegmentedTab>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,30rem)_minmax(0,1fr)] xl:grid-cols-[minmax(25rem,34rem)_minmax(0,1fr)]">
        <div
          className={`min-h-0 px-5 pb-8 pt-5 sm:px-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
            {header}

            <form ref={formRef} action={formAction} className="blog-editor">
              {state.error ? (
                <p role="alert" className="portal-error">
                  {state.error}
                </p>
              ) : null}

              <input type="hidden" name="status" value={ready ? "published" : "draft"} />
              <input type="hidden" name="cover_image_url" value={coverImageUrl} />

              <section className="blog-editor-card">
                <label htmlFor="title" className="sr-only">
                  Título do artigo
                </label>
                <textarea
                  id="title"
                  name="title"
                  required
                  rows={2}
                  value={title}
                  placeholder="Título do artigo"
                  onChange={(event) => {
                    const next = event.target.value.replace(/\n/g, " ");
                    setTitle(next);
                    if (!slugTouched) setSlug(suggestPostSlug(next));
                  }}
                  className="blog-title-input"
                />
                {state.fieldErrors?.title?.[0] ? (
                  <p className="portal-error">{state.fieldErrors.title[0]}</p>
                ) : null}

                <div className="blog-address">
                  <span className="blog-address-label">Endereço</span>
                  {editingSlug ? (
                    <input
                      id="slug"
                      name="slug"
                      required
                      value={slug}
                      autoFocus
                      onChange={(event) => {
                        setSlugTouched(true);
                        setSlug(event.target.value);
                      }}
                      onBlur={() => setEditingSlug(false)}
                      className="portal-input blog-address-input"
                    />
                  ) : (
                    <>
                      <input type="hidden" name="slug" value={slug} />
                      <span className="blog-address-url">
                        {blogUrlPrefix}
                        <strong>{slug || "titulo-do-artigo"}</strong>
                      </span>
                      <button type="button" className="blog-link-button" onClick={() => setEditingSlug(true)}>
                        Mudar
                      </button>
                    </>
                  )}
                </div>
                {state.fieldErrors?.slug?.[0] ? (
                  <p className="portal-error">{state.fieldErrors.slug[0]}</p>
                ) : null}
              </section>

              <section className="blog-editor-card">
                <ImageUploadField
                  label="Imagem de capa"
                  value={coverImageUrl}
                  onChange={setCoverImageUrl}
                  target={{ kind: "site", siteId }}
                />
                {state.fieldErrors?.cover_image_url?.[0] ? (
                  <p className="portal-error">{state.fieldErrors.cover_image_url[0]}</p>
                ) : (
                  <p className="portal-hint">Aparece na lista do blog, no topo do artigo e ao compartilhar.</p>
                )}

                <div className="portal-label mt-3">
                  <label htmlFor="excerpt">Resumo</label>
                  <textarea
                    id="excerpt"
                    name="excerpt"
                    rows={2}
                    value={excerpt}
                    onChange={(event) => setExcerpt(event.target.value)}
                    placeholder="Uma ou duas frases sobre o que a pessoa vai encontrar no artigo."
                    className="portal-input"
                  />
                  <p className="portal-hint">Aparece na lista do blog e no Google.</p>
                </div>
              </section>

              <section className="blog-editor-card">
                <div className="blog-body-head">
                  <span className="blog-body-label">Texto</span>
                  <span className="blog-body-stats">
                    {stats.words} palavras · {stats.minutes} min de leitura
                  </span>
                </div>

                {!body.trim() ? (
                  <div className="blog-templates">
                    <span className="blog-templates-title">Começar com um modelo</span>
                    <div className="blog-templates-list">
                      {BLOG_TEMPLATES.map((template) => (
                        <button
                          key={template.key}
                          type="button"
                          className="blog-template"
                          onClick={() => setBody(template.body(topicFromTitle(title)))}
                        >
                          <strong>{template.label}</strong>
                          <span>{template.description}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                <input type="hidden" name="body_markdown" value={body} />
                <MarkdownEditor
                  id="body_markdown"
                  value={body}
                  onChange={setBody}
                  placeholder="Escreva aqui. Selecione um trecho para deixar em negrito, virar título, lista ou link."
                />
                {state.fieldErrors?.body_markdown?.[0] ? (
                  <p className="portal-error">{state.fieldErrors.body_markdown[0]}</p>
                ) : null}

                {ethics.length > 0 ? (
                  <div className="blog-ethics" role="status">
                    <IconAlertCircle size={16} />
                    <div>
                      <strong>Revise antes de publicar (ética profissional)</strong>
                      <ul>
                        {ethics.map((item) => (
                          <li key={`${item.reason}-${item.excerpt}`}>
                            <span>{item.reason}:</span> “{item.excerpt}”
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : null}
              </section>

              <section className="blog-editor-card blog-ready">
                <div>
                  <span className="blog-ready-title">Pronto para o site</span>
                  <span className="blog-ready-hint">
                    {ready
                      ? "Entra no site na próxima publicação da equipe MindCare."
                      : "Fica como rascunho: só você vê."}
                  </span>
                  {ready && ethics.length > 0 ? (
                    <span className="blog-ready-warn">Há pontos de ética para revisar no texto.</span>
                  ) : null}
                </div>
                <label className="mc-switch blog-ready-switch">
                  <input type="checkbox" checked={ready} onChange={(event) => setReady(event.target.checked)} />
                  <span className="mc-switch-track" aria-hidden="true" />
                  <span className="sr-only">Pronto para o site</span>
                </label>
              </section>

              <details className="blog-editor-card blog-seo">
                <summary>
                  <span>Como aparece no Google</span>
                  <span className="blog-seo-optional">Opcional</span>
                </summary>
                <div className="blog-serp">
                  <p className="seo-serp-title">{googleTitle}</p>
                  <p className="seo-serp-desc">{googleDescription}</p>
                </div>
                <div className="portal-label">
                  <div className="seo-label-row">
                    <label htmlFor="seo_title">Título para o Google</label>
                    <span className={`seo-counter${seoTitle.length > SEO_TITLE_IDEAL ? " seo-counter-warn" : ""}`}>
                      {seoTitle.length}/{SEO_TITLE_IDEAL}
                    </span>
                  </div>
                  <input
                    id="seo_title"
                    name="seo_title"
                    value={seoTitle}
                    onChange={(event) => setSeoTitle(event.target.value)}
                    placeholder={title || "Vazio: usamos o título do artigo"}
                    className="portal-input"
                  />
                </div>
                <div className="portal-label">
                  <div className="seo-label-row">
                    <label htmlFor="seo_description">Descrição para o Google</label>
                    <span
                      className={`seo-counter${seoDescription.length > SEO_DESCRIPTION_IDEAL ? " seo-counter-warn" : ""}`}
                    >
                      {seoDescription.length}/{SEO_DESCRIPTION_IDEAL}
                    </span>
                  </div>
                  <textarea
                    id="seo_description"
                    name="seo_description"
                    rows={2}
                    value={seoDescription}
                    onChange={(event) => setSeoDescription(event.target.value)}
                    placeholder="Vazio: usamos o resumo do artigo"
                    className="portal-input"
                  />
                </div>
              </details>

              <div className="mc-editor-savebar theme-savebar" data-dirty={isDirty && !pending ? "true" : undefined}>
                <div className="mc-editor-savebar-status">
                  <span
                    className={`mc-editor-savebar-dot${isDirty ? " mc-editor-savebar-dot-dirty" : ""}`}
                    aria-hidden="true"
                  />
                  <span>
                    {pending ? "Salvando…" : isDirty ? "Alterações não salvas" : "Artigo salvo"}
                  </span>
                </div>
                <div className="theme-savebar-actions">
                  {isDirty && !pending && post ? (
                    <button type="button" onClick={discardChanges} className="theme-savebar-discard">
                      Descartar
                    </button>
                  ) : null}
                  <button
                    type="submit"
                    disabled={pending || (!isDirty && Boolean(post))}
                    className="portal-btn portal-btn-primary portal-btn-sm"
                    title={`Salvar artigo (${shortcutTitle})`}
                  >
                    {pending ? "Salvando…" : post ? "Salvar" : "Criar artigo"}
                    {pending ? null : <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>}
                  </button>
                </div>
              </div>
            </form>

            <div className="blog-footer-actions">
              <a href={cancelHref} className="blog-link-button">
                Voltar ao blog
              </a>
              {deleteAction ? (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={async () => {
                    if (!window.confirm("Excluir este artigo? Essa ação não pode ser desfeita.")) {
                      return;
                    }
                    setDeleting(true);
                    const result = await deleteAction();
                    setDeleteState(result);
                    setDeleting(false);
                  }}
                  className="blog-link-button blog-delete"
                >
                  {deleting ? "Excluindo…" : "Excluir artigo"}
                </button>
              ) : null}
            </div>
            {deleteState.error ? <p className="portal-error">{deleteState.error}</p> : null}
          </div>
        </div>

        <div
          className={`min-h-[70vh] border-t border-[var(--portal-line)] bg-[var(--portal-paper-subtle)] px-3 pb-3 pt-1 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:max-h-[calc(100dvh-58px)] lg:border-t-0 lg:border-l ${
            mobileTab === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <LiveSitePreview
            document={previewDocument}
            post={livePost}
            previewBasePath={previewBasePath}
            fullPreviewHref={fullPreviewHref}
            badge="Prévia do artigo"
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
