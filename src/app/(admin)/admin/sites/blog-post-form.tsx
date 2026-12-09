"use client";

import { useActionState, useMemo, useRef, useState, type ReactNode } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { IconAlertCircle } from "@/components/portal/icons";
import { MarkdownEditor } from "@/components/portal/markdown-editor";
import { SegmentedTab } from "@/components/portal/segmented-tab";
import { SegmentedControl } from "@/components/portal/segmented-tabs";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";
import { buildLiveBlogPost } from "@/components/site-editor/build-live-blog-post";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import { sensitivePhrases } from "@/lib/ai-content/identity-check";
import {
  BLOG_TEMPLATES,
  firstParagraphDescription,
  readingStats,
  topicSuggestions,
} from "@/lib/sites/blog-helpers";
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
const SERP_MIN_DESCRIPTION = 70;
/** Faixa indicativa de tamanho para temas de saúde disputados na busca. */
const GOOGLE_WORDS_GOOD = 800;
/** No celular o Google mostra menos texto. */
const SERP_MOBILE_DESCRIPTION = 120;

function cutText(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Minúsculas e sem acentos, para comparar palavras. */
function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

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
    category: typeof post?.seo.category === "string" ? post.seo.category : "",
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
  const [category, setCategory] = useState(saved.category);
  const [serpDevice, setSerpDevice] = useState<"mobile" | "desktop">("mobile");
  /** Bloco do texto em edição: a prévia acompanha esse trecho. */
  const [activeBlock, setActiveBlock] = useState<number | null>(null);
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
    seoDescription !== saved.seoDescription ||
    category !== saved.category;

  function discardChanges() {
    setTitle(saved.title);
    setSlug(saved.slug);
    setExcerpt(saved.excerpt);
    setCoverImageUrl(saved.cover);
    setBody(saved.body);
    setReady(saved.ready);
    setSeoTitle(saved.seoTitle);
    setSeoDescription(saved.seoDescription);
    setCategory(saved.category);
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
          category,
        },
        basePost,
      ),
    [title, slug, excerpt, body, coverImageUrl, seoTitle, seoDescription, category, basePost],
  );

  const topics = useMemo(() => topicSuggestions(previewDocument), [previewDocument]);
  const focusSelector =
    activeBlock !== null && body.trim()
      ? `.site-md > :nth-child(${activeBlock + 1})`
      : null;

  const googleTitle = seoTitle.trim() || title.trim() || "Título do artigo";
  // Mesma ordem do site: descrição própria, resumo, 1º parágrafo do texto.
  const bodyDescription = firstParagraphDescription(body);
  const googleDescriptionRaw = seoDescription.trim() || excerpt.trim() || bodyDescription;
  const descriptionFromBody = !seoDescription.trim() && !excerpt.trim() && Boolean(bodyDescription);
  const googleDescription = googleDescriptionRaw || "O resumo do artigo aparece aqui.";
  // Palavras que contam do assunto ("Transtornos de ansiedade" → transtornos,
  // ansiedade): basta uma delas no título ou na descrição.
  const topicWords = normalizeText(category)
    .split(/\s+/)
    .filter((word) => word.length > 3);
  const searchText = normalizeText(`${googleTitle} ${googleDescriptionRaw}`);
  const topicCovered = topicWords.some((word) => searchText.includes(word));
  const seoChecks = [
    {
      key: "title",
      ok: Boolean(title.trim()) && googleTitle.length <= SEO_TITLE_IDEAL,
      label: !title.trim()
        ? "Dê um título ao artigo."
        : googleTitle.length <= SEO_TITLE_IDEAL
          ? "Título cabe inteiro no Google."
          : `Título com ${googleTitle.length} caracteres: o Google corta depois de ~${SEO_TITLE_IDEAL}.`,
    },
    {
      key: "description",
      ok:
        googleDescriptionRaw.length >= SERP_MIN_DESCRIPTION &&
        googleDescriptionRaw.length <= SEO_DESCRIPTION_IDEAL,
      label: !googleDescriptionRaw
        ? "Escreva o resumo (ou uma descrição): sem ele, o Google escolhe um trecho qualquer."
        : descriptionFromBody &&
            googleDescriptionRaw.length >= SERP_MIN_DESCRIPTION
          ? "Sem resumo, usamos o 1º parágrafo do texto. Um resumo próprio convida mais ao clique."
        : googleDescriptionRaw.length < SERP_MIN_DESCRIPTION
          ? "Descrição curta: use uma ou duas frases completas."
          : googleDescriptionRaw.length > SEO_DESCRIPTION_IDEAL
            ? "Descrição longa: o Google corta o final."
            : "Descrição no tamanho certo.",
    },
    {
      key: "length",
      ok: stats.words >= GOOGLE_WORDS_GOOD,
      label:
        stats.words >= GOOGLE_WORDS_GOOD
          ? `Texto com ${stats.words} palavras: bom tamanho para disputar a busca.`
          : `Texto com ${stats.words} palavras. A partir de ~${GOOGLE_WORDS_GOOD}, o artigo costuma ir melhor no Google.`,
    },
    {
      key: "topic",
      ok: topicCovered,
      label: topicWords.length === 0
        ? "Escolha o assunto do artigo, logo acima."
        : topicCovered
          ? "O assunto aparece no título ou na descrição."
          : `Use “${category.trim()}” no título ou na descrição: é o que as pessoas digitam na busca.`,
    },
  ];
  const seoIssues = seoChecks.filter((check) => !check.ok).length;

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

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div
          className={`min-h-0 px-5 pb-8 pt-5 sm:px-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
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

                <div className="portal-label mt-3">
                  <label htmlFor="category">Assunto</label>
                  <input
                    id="category"
                    name="category"
                    value={category}
                    maxLength={40}
                    onChange={(event) => setCategory(event.target.value)}
                    placeholder="Ex.: Ansiedade"
                    className="portal-input"
                  />
                  {topics.length > 0 ? (
                    <div className="blog-topics" aria-label="Sugestões de assunto">
                      {topics.map((topic) => (
                        <button
                          key={topic}
                          type="button"
                          className="blog-topic"
                          aria-pressed={category === topic}
                          onClick={() => setCategory(category === topic ? "" : topic)}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  ) : null}
                  {state.fieldErrors?.category?.[0] ? (
                    <p className="portal-error">{state.fieldErrors.category[0]}</p>
                  ) : (
                    <p className="portal-hint">
                      O selo acima do título. Sem assunto, aparece “Saúde mental”.
                    </p>
                  )}
                </div>
              </section>

              <section className="blog-editor-card">
                <div className="blog-body-head">
                  <span className="blog-body-label">Texto</span>
                  <span className="blog-body-stats" data-good={stats.words >= GOOGLE_WORDS_GOOD ? "true" : undefined}>
                    {stats.words} palavras · {stats.minutes} min de leitura
                    <span className="blog-body-goal">
                      {stats.words >= GOOGLE_WORDS_GOOD
                        ? " · bom para o Google"
                        : ` · bom para o Google a partir de ~${GOOGLE_WORDS_GOOD}`}
                    </span>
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
                  onActiveBlock={setActiveBlock}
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


              {/* O blog é a porta de entrada pelo Google: o resultado da busca
                  fica sempre à vista, com o que ajustar. */}
              <section className="blog-editor-card blog-google" aria-labelledby="blog-google-title">
                <div className="blog-google-head">
                  <div>
                    <span className="blog-google-eyebrow">A porta de entrada do seu site</span>
                    <h2 id="blog-google-title" className="blog-google-title">
                      Como aparece no Google
                    </h2>
                  </div>
                  <span className="blog-google-status" data-ok={seoIssues === 0 ? "true" : undefined}>
                    {seoIssues === 0
                      ? "Pronto para o Google"
                      : seoIssues === 1
                        ? "1 ajuste"
                        : `${seoIssues} ajustes`}
                  </span>
                </div>
                <p className="blog-google-lead">
                  Quem procura um tema no Google encontra o artigo e, por ele, chega até você.
                  O título e o texto abaixo são o convite para clicar.
                </p>

                <div className="blog-google-device">
                  <SegmentedControl
                    label="Aparelho da prévia"
                    size="sm"
                    value={serpDevice}
                    onChange={setSerpDevice}
                    options={[
                      { value: "mobile", label: "Celular" },
                      { value: "desktop", label: "Computador" },
                    ]}
                  />
                </div>
                <div className="seo-serp blog-google-serp" data-device={serpDevice}>
                  <p className="seo-serp-url">
                    {blogUrlPrefix}
                    {slug || "titulo-do-artigo"}
                  </p>
                  <p className="seo-serp-title">{cutText(googleTitle, SEO_TITLE_IDEAL + 5)}</p>
                  <p className="seo-serp-desc">
                    {cutText(
                      googleDescription,
                      serpDevice === "mobile" ? SERP_MOBILE_DESCRIPTION : SEO_DESCRIPTION_IDEAL + 5,
                    )}
                  </p>
                </div>

                <ul className="blog-google-checks">
                  {seoChecks.map((check) => (
                    <li key={check.key} data-ok={check.ok ? "true" : undefined}>
                      <span className="blog-google-check-mark" aria-hidden="true">
                        {check.ok ? "✓" : "!"}
                      </span>
                      <span>{check.label}</span>
                    </li>
                  ))}
                </ul>

                <div className="portal-label">
                  <div className="seo-label-row">
                    <label htmlFor="seo_title">Título para o Google</label>
                    <span className={`seo-counter${googleTitle.length > SEO_TITLE_IDEAL ? " seo-counter-warn" : ""}`}>
                      {googleTitle.length}/{SEO_TITLE_IDEAL}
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
                  <p className="portal-hint">
                    Vazio: usamos o título do artigo. Escreva outro se ele for longo ou pouco claro fora do site.
                  </p>
                </div>
                <div className="portal-label">
                  <div className="seo-label-row">
                    <label htmlFor="seo_description">Descrição para o Google</label>
                    <span
                      className={`seo-counter${googleDescriptionRaw.length > SEO_DESCRIPTION_IDEAL ? " seo-counter-warn" : ""}`}
                    >
                      {googleDescriptionRaw.length}/{SEO_DESCRIPTION_IDEAL}
                    </span>
                  </div>
                  <textarea
                    id="seo_description"
                    name="seo_description"
                    rows={3}
                    value={seoDescription}
                    onChange={(event) => setSeoDescription(event.target.value)}
                    placeholder={excerpt.trim() || "Vazio: usamos o resumo do artigo"}
                    className="portal-input"
                  />
                  <p className="portal-hint">
                    Vazio: usamos o resumo. Diga em uma ou duas frases o que a pessoa vai entender ao ler.
                  </p>
                </div>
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

              <div className="mc-editor-savebar theme-savebar" data-dirty={isDirty && !pending ? "true" : undefined} data-saving={pending ? "true" : undefined}>
                <div className="mc-editor-savebar-status">
                  <span
                    className={`mc-editor-savebar-dot${isDirty ? " mc-editor-savebar-dot-dirty" : ""}`}
                    aria-hidden="true"
                  />
                  <span>
                    {pending
                      ? "Salvando…"
                      : !post
                        ? "Ainda não criado"
                        : isDirty
                          ? "Alterações não salvas"
                          : "Artigo salvo"}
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
            focusSelector={focusSelector}
            fillHeight
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
