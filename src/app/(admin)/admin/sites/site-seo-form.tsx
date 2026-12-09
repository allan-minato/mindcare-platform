"use client";

import { useActionState, useRef, useState, type ReactNode } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type SeoActionState } from "@/app/(admin)/admin/sites/seo-actions";
import { IconAlertCircle, IconCheck } from "@/components/portal/icons";
import { SegmentedControl, SegmentedTabs } from "@/components/portal/segmented-tabs";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";
import {
  resolveServiceScope,
  type SeoServiceScope,
  type SiteSeoFields,
} from "@/lib/sites/seo";
import { checkSearchTerms } from "@/lib/sites/seo-terms";

type SiteSeoFormProps = {
  action: (
    state: SeoActionState,
    formData: FormData,
  ) => Promise<SeoActionState>;
  initial: SiteSeoFields;
  fallbackTitle: string;
  fallbackDescription: string;
  /** Arte automática (prévia do rascunho) usada quando não há imagem própria. */
  fallbackImageUrl?: string | null;
  siteId: string;
  siteHostLabel?: string;
  attendanceModes?: string[] | null;
  /** Cidade e estado do perfil, para avisar quando o SEO diz outra coisa. */
  profileCity?: string | null;
  profileRegion?: string | null;
  /** Termos que pacientes digitam no Google (montados no servidor). */
  searchTerms?: string[];
  /** Conteúdo extra da aba Avançado (atalhos de verificação no Google). */
  advanced?: ReactNode;
};

const initialState: SeoActionState = {};

const inputClass = "portal-input";

/** Limites recomendados (o que o Google costuma mostrar sem cortar). */
const TITLE_IDEAL = 60;
const DESCRIPTION_IDEAL = 155;
/** No celular o Google corta a descrição mais cedo. */
const MOBILE_DESCRIPTION = 120;

function sameCity(a: string, b: string) {
  const clean = (value: string) =>
    value
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .trim()
      .toLowerCase();
  return clean(a) === clean(b);
}

function cut(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function SiteSeoForm({
  action,
  initial,
  fallbackTitle,
  fallbackDescription,
  fallbackImageUrl,
  siteId,
  siteHostLabel = "seusite.com.br",
  attendanceModes,
  profileCity,
  profileRegion,
  searchTerms = [],
  advanced,
}: SiteSeoFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const saved = {
    title: initial.title ?? "",
    description: initial.description ?? "",
    ogImage: initial.og_image_url ?? "",
    shareMode: (initial.og_image_url ? "custom" : "auto") as "auto" | "custom",
    locality: initial.locality ?? "",
    region: initial.region ?? "",
    serviceScope: resolveServiceScope(initial.service_scope, attendanceModes),
    gmb: initial.google_business_url ?? "",
    gsc: initial.google_site_verification ?? "",
  };

  const [title, setTitle] = useState(saved.title);
  const [description, setDescription] = useState(saved.description);
  const [ogImage, setOgImage] = useState(saved.ogImage);
  const [shareMode, setShareMode] = useState(saved.shareMode);
  const [locality, setLocality] = useState(saved.locality);
  const [region, setRegion] = useState(saved.region);
  const [serviceScope, setServiceScope] = useState<SeoServiceScope>(saved.serviceScope);
  const [gmb, setGmb] = useState(saved.gmb);
  const [gsc, setGsc] = useState(saved.gsc);
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");

  const effectiveOg = shareMode === "custom" ? ogImage.trim() : "";
  const isDirty =
    title !== saved.title ||
    description !== saved.description ||
    effectiveOg !== (saved.shareMode === "custom" ? saved.ogImage.trim() : "") ||
    locality !== saved.locality ||
    region !== saved.region ||
    serviceScope !== saved.serviceScope ||
    gmb !== saved.gmb ||
    gsc !== saved.gsc;

  function discardChanges() {
    setTitle(saved.title);
    setDescription(saved.description);
    setOgImage(saved.ogImage);
    setShareMode(saved.shareMode);
    setLocality(saved.locality);
    setRegion(saved.region);
    setServiceScope(saved.serviceScope);
    setGmb(saved.gmb);
    setGsc(saved.gsc);
  }

  const formRef = useRef<HTMLFormElement>(null);
  // Salva sozinho poucos segundos depois de cada mudança, como nos outros editores.
  const { shortcutLabel, shortcutTitle, autoSubmitted, markManualSave } = useUnsavedChanges(
    isDirty,
    pending,
    formRef,
    {
      changeKey: JSON.stringify([
        title,
        description,
        effectiveOg,
        locality,
        region,
        serviceScope,
        gmb,
        gsc,
      ]),
    },
  );
  useActionToast(pending, state, () => (autoSubmitted.current ? null : "Salvo no rascunho"));

  const previewTitle = title.trim() || fallbackTitle;
  const previewDescription = description.trim() || fallbackDescription;
  const previewImage = effectiveOg || fallbackImageUrl?.trim() || "";
  const locationLabel = [locality.trim(), region.trim()].filter(Boolean).join(" · ");
  const isOnlineScope = serviceScope === "online";
  const isHybridScope = serviceScope === "hybrid";

  const cityMismatch =
    Boolean(locality.trim() && profileCity?.trim()) &&
    !sameCity(locality, profileCity ?? "");
  const terms = checkSearchTerms(searchTerms, `${previewTitle} ${previewDescription}`);
  const coveredTerms = terms.filter((item) => item.covered).length;

  const searchTab = (
    <fieldset className="seo-fieldset" data-tour="busca">
      <legend className="seo-legend">Como aparece na busca</legend>
      <p className="seo-legend-desc">
        O título azul e o texto cinza do Google. Escreva como o paciente fala,
        sem jargão.
      </p>

      <div className="seo-fields">
        <div className="seo-field">
          <div className="seo-label-row">
            <label htmlFor="seo-title" className="text-sm font-medium">
              Título da página
            </label>
            <span className={`seo-counter${title.length > TITLE_IDEAL ? " seo-counter-warn" : ""}`}>
              {title.length}/{TITLE_IDEAL}
            </span>
          </div>
          <input
            id="seo-title"
            name="title"
            maxLength={70}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Ex.: Dra. Ana — Psicologia clínica em Curitiba"
            className={inputClass}
          />
          {state.fieldErrors?.title?.[0] ? (
            <p className="portal-error">{state.fieldErrors.title[0]}</p>
          ) : (
            <p className="portal-hint">
              {title.length > TITLE_IDEAL
                ? `O Google costuma cortar depois de ${TITLE_IDEAL} caracteres. Tente encurtar.`
                : "Seu nome e o que você faz; a cidade, se atende presencial."}
            </p>
          )}
        </div>

        <div className="seo-field">
          <div className="seo-label-row">
            <label htmlFor="seo-description" className="text-sm font-medium">
              Descrição curta
            </label>
            <span
              className={`seo-counter${description.length > DESCRIPTION_IDEAL ? " seo-counter-warn" : ""}`}
            >
              {description.length}/{DESCRIPTION_IDEAL}
            </span>
          </div>
          <textarea
            id="seo-description"
            name="description"
            rows={3}
            maxLength={170}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Ex.: Psicoterapia para adultos com ansiedade e esgotamento. Atendimento online."
            className={inputClass}
          />
          {state.fieldErrors?.description?.[0] ? (
            <p className="portal-error">{state.fieldErrors.description[0]}</p>
          ) : (
            <p className="portal-hint">
              Para quem é o atendimento e como funciona, em 1 ou 2 frases.
            </p>
          )}
        </div>
      </div>

      {terms.length > 0 ? (
        <div className="seo-terms" data-tour="termos">
          <div className="seo-terms-head">
            <span className="seo-terms-title">Como as pessoas procuram você</span>
            <span className="seo-terms-count">
              {coveredTerms} de {terms.length} no título ou na descrição
            </span>
          </div>
          <div className="seo-terms-list">
            {terms.map((item) => (
              <span
                key={item.term}
                className="seo-term"
                data-covered={item.covered ? "true" : "false"}
                title={item.covered ? "Já aparece no seu texto" : "Ainda não aparece"}
              >
                {item.covered ? <IconCheck size={12} /> : <span className="seo-term-dot" />}
                {item.term}
              </span>
            ))}
          </div>
          <p className="seo-terms-hint">
            Montados a partir das suas áreas de atuação, cidade e modalidade. Não
            precisa caber tudo: use os que mais combinam com quem você quer atender.
          </p>
        </div>
      ) : null}
    </fieldset>
  );

  const shareTab = (
    <fieldset className="seo-fieldset">
      <legend className="seo-legend">Ao compartilhar o link</legend>
      <p className="seo-legend-desc">
        A imagem que aparece no WhatsApp, Instagram e LinkedIn quando alguém
        manda o link do site.
      </p>
      <div className="seo-field">
        <input type="hidden" name="og_image_url" value={effectiveOg} />
        <div className="seo-scope-options" role="radiogroup" aria-label="Imagem ao compartilhar">
          {(
            [
              {
                value: "auto" as const,
                label: "Arte automática",
                hint: "Nome, foto e cores do site. Atualiza sozinha.",
              },
              {
                value: "custom" as const,
                label: "Minha imagem",
                hint: "Uma foto ou arte sua, na horizontal.",
              },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`seo-scope-option${shareMode === option.value ? " is-active" : ""}`}
            >
              <input
                type="radio"
                name="share_mode"
                value={option.value}
                checked={shareMode === option.value}
                onChange={() => setShareMode(option.value)}
              />
              <span className="seo-scope-option-label">{option.label}</span>
              <span className="seo-scope-option-hint">{option.hint}</span>
            </label>
          ))}
        </div>
        {shareMode === "custom" ? (
          <ImageUploadField
            label="Imagem de compartilhamento"
            value={ogImage}
            onChange={setOgImage}
            target={{ kind: "site", siteId }}
          />
        ) : null}
        {state.fieldErrors?.og_image_url?.[0] ? (
          <p className="portal-error">{state.fieldErrors.og_image_url[0]}</p>
        ) : shareMode === "custom" ? (
          <p className="portal-hint">
            Melhor na horizontal (~1200×630). Sem imagem enviada, usamos a arte
            automática.
          </p>
        ) : null}
      </div>
    </fieldset>
  );

  const placeTab = (
    <fieldset className="seo-fieldset">
      <legend className="seo-legend">Onde você atende</legend>
      <p className="seo-legend-desc">
        {isOnlineScope
          ? "No online, o Google entende que você atende todo o Brasil. A cidade é só a sua base (opcional)."
          : isHybridScope
            ? "A cidade ajuda quem procura atendimento presencial perto de você; o online cobre o Brasil."
            : "Ajuda quem procura “psicólogo em [cidade]”. Se ficar vazio, usamos a cidade do seu perfil."}
      </p>

      <div className="seo-scope-options" role="radiogroup" aria-label="Modo de atendimento">
        {(
          [
            { value: "local" as const, label: "Presencial", hint: "Consultório ou cidade" },
            { value: "online" as const, label: "Só online", hint: "Teleconsulta · Brasil" },
            { value: "hybrid" as const, label: "Presencial e online", hint: "Os dois" },
          ] as const
        ).map((option) => (
          <label
            key={option.value}
            className={`seo-scope-option${serviceScope === option.value ? " is-active" : ""}`}
          >
            <input
              type="radio"
              name="service_scope"
              value={option.value}
              checked={serviceScope === option.value}
              onChange={() => setServiceScope(option.value)}
            />
            <span className="seo-scope-option-label">{option.label}</span>
            <span className="seo-scope-option-hint">{option.hint}</span>
          </label>
        ))}
      </div>

      {cityMismatch ? (
        <div className="seo-city-warning" role="status">
          <IconAlertCircle size={16} />
          <span>
            Seu perfil diz <strong>{[profileCity, profileRegion].filter(Boolean).join(" · ")}</strong>,
            mas a busca vai usar <strong>{locationLabel}</strong>.
          </span>
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            onClick={() => {
              setLocality(profileCity ?? "");
              setRegion(profileRegion ?? "");
            }}
          >
            Usar a cidade do perfil
          </button>
        </div>
      ) : null}

      <div className="seo-fields seo-fields-2">
        <div className="seo-field">
          <label htmlFor="seo-locality" className="text-sm font-medium">
            {isOnlineScope ? "Cidade-base (opcional)" : "Cidade de atendimento"}
          </label>
          <input
            id="seo-locality"
            name="locality"
            maxLength={80}
            value={locality}
            onChange={(event) => setLocality(event.target.value)}
            placeholder={profileCity ? `Ex.: ${profileCity}` : "Ex.: Curitiba"}
            className={inputClass}
          />
          {state.fieldErrors?.locality?.[0] ? (
            <p className="portal-error">{state.fieldErrors.locality[0]}</p>
          ) : !locality.trim() && profileCity ? (
            <p className="portal-hint">Vazio: usamos {profileCity}, do seu perfil.</p>
          ) : null}
        </div>
        <div className="seo-field">
          <label htmlFor="seo-region" className="text-sm font-medium">
            Estado
          </label>
          <input
            id="seo-region"
            name="region"
            maxLength={40}
            value={region}
            onChange={(event) => setRegion(event.target.value)}
            placeholder="Ex.: SP"
            className={inputClass}
          />
          {state.fieldErrors?.region?.[0] ? (
            <p className="portal-error">{state.fieldErrors.region[0]}</p>
          ) : null}
        </div>
      </div>

      <div className="seo-field">
        <label htmlFor="seo-gmb" className="text-sm font-medium">
          Perfil no Google Meu Negócio (opcional)
        </label>
        <input
          id="seo-gmb"
          name="google_business_url"
          type="url"
          inputMode="url"
          value={gmb}
          onChange={(event) => setGmb(event.target.value)}
          placeholder="https://g.page/… ou https://maps.google.com/…"
          className={inputClass}
        />
        {state.fieldErrors?.google_business_url?.[0] ? (
          <p className="portal-error">{state.fieldErrors.google_business_url[0]}</p>
        ) : (
          <p className="portal-hint">
            Ajuda a aparecer no Google Maps e em recomendações locais. Só registra o
            link; não cria o perfil.
          </p>
        )}
      </div>
    </fieldset>
  );

  const advancedTab = (
    <fieldset className="seo-fieldset">
      <legend className="seo-legend">Avançado</legend>
      <p className="seo-legend-desc">
        Opcional. Serve para acompanhar no Google quantas pessoas encontram o
        site. Não é preciso para o site aparecer na busca.
      </p>
      <div className="seo-field">
        <label htmlFor="seo-gsc" className="text-sm font-medium">
          Código de verificação do Google Search Console
        </label>
        <details className="seo-guide">
          <summary>Como pegar esse código (passo a passo)</summary>
          <ol className="seo-guide-steps">
            <li>
              Abra o{" "}
              <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer">
                Google Search Console
              </a>{" "}
              e faça login.
            </li>
            <li>
              Clique em <strong>Adicionar propriedade</strong> e escolha{" "}
              <strong>Prefixo do URL</strong>.
            </li>
            <li>
              Cole o endereço do site (ex.:{" "}
              <code className="seo-code">https://{siteHostLabel}/</code>).
            </li>
            <li>
              Em verificação, escolha <strong>Tag HTML</strong>.
            </li>
            <li>
              Copie <strong>só o código entre aspas</strong> do{" "}
              <code className="seo-code">content</code>.
            </li>
            <li>
              Cole aqui, salve e peça a publicação. Depois volte ao Google e
              clique em Verificar.
            </li>
          </ol>
          <div className="seo-guide-example" aria-hidden="true">
            <p className="seo-guide-example-label">Exemplo da tag que o Google mostra</p>
            <pre className="seo-guide-example-code">
              <span className="seo-guide-muted">{'<meta name="google-site-verification" content="'}</span>
              <mark className="seo-guide-mark">AbCdEfGhIjKlMnOp123</mark>
              <span className="seo-guide-muted">{'">'}</span>
            </pre>
          </div>
        </details>
        <input
          id="seo-gsc"
          name="google_site_verification"
          value={gsc}
          onChange={(event) => setGsc(event.target.value)}
          placeholder="Ex.: AbCdEfGhIjKlMnOp123"
          className={inputClass}
          autoComplete="off"
          spellCheck={false}
        />
        {state.fieldErrors?.google_site_verification?.[0] ? (
          <p className="portal-error">{state.fieldErrors.google_site_verification[0]}</p>
        ) : (
          <p className="portal-hint">Só o código, sem aspas e sem a tag.</p>
        )}
      </div>
      {advanced}
    </fieldset>
  );

  const mobileDescription = cut(previewDescription, MOBILE_DESCRIPTION);

  return (
    <div className="seo-workspace">
      <div className="seo-workspace-main">
        <form ref={formRef} action={formAction} className="seo-form">
          {state.error ? (
            <p role="alert" className="portal-error">
              {state.error}
            </p>
          ) : null}

          <SegmentedTabs
            label="Partes de Aparecer no Google"
            tourId="abas-google"
            tabs={[
              { key: "busca", label: "Busca", content: searchTab },
              { key: "compartilhar", label: "Compartilhar", content: shareTab },
              { key: "onde", label: "Onde atende", content: placeTab },
              { key: "avancado", label: "Avançado", content: advancedTab },
            ]}
          />

          <div className="mc-editor-savebar theme-savebar" data-tour="salvar" data-dirty={isDirty && !pending ? "true" : undefined} data-saving={pending ? "true" : undefined}>
            <div className="mc-editor-savebar-status">
              <span
                className={`mc-editor-savebar-dot${isDirty ? " mc-editor-savebar-dot-dirty" : ""}`}
                aria-hidden="true"
              />
              <span>
                {pending
                  ? "Salvando no rascunho…"
                  : isDirty
                    ? "Alterações feitas · salvando em instantes"
                    : "Tudo salvo no rascunho"}
              </span>
            </div>
            <div className="theme-savebar-actions">
              {isDirty && !pending ? (
                <button type="button" onClick={discardChanges} className="theme-savebar-discard">
                  Descartar
                </button>
              ) : null}
              <button
                type="submit"
                disabled={pending || !isDirty}
                onClick={markManualSave}
                className="portal-btn portal-btn-primary portal-btn-sm"
                title={`Salvar agora (${shortcutTitle})`}
              >
                {pending ? "Salvando…" : "Salvar"}
                {pending ? null : <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>}
              </button>
            </div>
          </div>
        </form>
      </div>

      <aside className="seo-workspace-aside" aria-label="Prévia ao vivo">
        <div className="seo-preview-block" data-tour="previa-google">
          <div className="seo-preview-head">
            <p className="seo-preview-kicker">Prévia no Google</p>
            <SegmentedControl
              label="Aparelho da prévia"
              size="sm"
              value={device}
              onChange={setDevice}
              options={[
                { value: "mobile", label: "Celular" },
                { value: "desktop", label: "Computador" },
              ]}
            />
          </div>
          <div className="seo-serp" data-device={device}>
            <p className="seo-serp-url">
              https://{siteHostLabel}
              {locationLabel ? ` · ${locationLabel}` : ""}
            </p>
            <p className="seo-serp-title">{previewTitle}</p>
            <p className="seo-serp-desc">
              {device === "mobile" ? mobileDescription : cut(previewDescription, DESCRIPTION_IDEAL + 5)}
            </p>
          </div>
          <p className="seo-preview-note">
            A maioria dos pacientes procura pelo celular, onde o texto aparece mais curto.
          </p>
        </div>

        <div className="seo-preview-block" data-tour="previa-compartilhar">
          <div className="seo-preview-head">
            <p className="seo-preview-kicker">Prévia ao compartilhar</p>
            <p className="seo-preview-note">WhatsApp, LinkedIn…</p>
          </div>
          <div className="seo-share">
            <div className="seo-share-media">
              {previewImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previewImage} alt="" />
              ) : (
                <span>Sem imagem</span>
              )}
            </div>
            <div className="seo-share-body">
              <p className="seo-share-host">{siteHostLabel}</p>
              <p className="seo-share-title">{previewTitle}</p>
              <p className="seo-share-desc">{previewDescription}</p>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
