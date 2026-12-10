import {
  ABOUT_LAYOUTS,
  splitAroundPhoto,
  FAQ_LAYOUTS,
  HERO_LAYOUTS,
  ITEMS_LAYOUTS,
  SERVICES_LAYOUTS,
  STEPS_LAYOUTS,
  chosenLayout,
  layAttrs,
  sectionLayout,
  photoFocusStyle,
} from "@/modules/layouts";
import type { ReactNode } from "react";

import {
  aboutContentSchema,
  approachContentSchema,
  audienceContentSchema,
  contactContentSchema,
  educationContentSchema,
  faqContentSchema,
  heroContentSchema,
  howItWorksContentSchema,
  locationContentSchema,
  recognitionContentSchema,
  servicesContentSchema,
  specialtiesContentSchema,
} from "@/modules/schemas";
import type { ModuleKey } from "@/modules/registry";
import { BrandMark, BrandWatermark } from "@/templates/assinatura/brand";
import {
  attendanceModeLabel,
  formatCouncil,
  formatPhoneDisplay,
  heroDefaults,
  homeSections,
  sectionHasNavContent,
  whatsappHref,
  type TemplateSectionProps,
} from "@/templates/shared";
import { heroPhotoSettings } from "@/lib/sites/blog-page";

export function renderAssinaturaSection(
  section: TemplateSectionProps["section"],
  document: TemplateSectionProps["document"],
) {
  const Component = sectionComponents[section.module as ModuleKey];
  if (!Component) {
    return null;
  }
  return <Component key={section.key} section={section} document={document} />;
}

const sectionComponents: Record<ModuleKey, (props: TemplateSectionProps) => ReactNode> = {
  hero: HeroSection,
  recognition: RecognitionSection,
  about: AboutSection,
  approach: ApproachSection,
  services: ServicesSection,
  specialties: SpecialtiesSection,
  how_it_works: HowItWorksSection,
  location: LocationSection,
  audience: AudienceSection,
  contact: ContactSection,
  education: EducationSection,
  faq: FaqSection,
};

/** Abertura: a marca como selo, logo acima do título. */
function HeroSection({ section, document }: TemplateSectionProps) {
  const content = heroContentSchema.parse(section.content ?? {});
  const hero = heroDefaults(document, content.headline, content.support);
  const layout = sectionLayout(section.settings, HERO_LAYOUTS, "lado");
  const image = layout === "centro" ? "" : content.image_url || hero.photoUrl;
  const specialty = document.professional.specialty?.trim();
  const council = formatCouncil(document.professional);
  const about = homeSections(document).find(
    (item) => item.module === "about" && sectionHasNavContent(item),
  );

  return (
    <section id={section.key} className="as-hero" data-layout={layout}>
      <div className="as-wrap as-hero-grid" data-has-image={image ? "true" : undefined}>
        <div className="as-hero-copy">
          <div className="as-hero-seal">
            <BrandMark document={document} size="lg" />
          </div>
          {specialty || council ? (
            <p className="as-kicker">{[specialty, council].filter(Boolean).join(" · ")}</p>
          ) : null}
          <h1 className="as-hero-title">{hero.headline}</h1>
          <p className="as-lead">{hero.support}</p>
          {content.badges.length > 0 ? (
            <div className="as-pills as-hero-badges">
              {content.badges.map((badge) => (
                <span key={badge} className="as-pill">
                  {badge}
                </span>
              ))}
            </div>
          ) : null}
          <div className="as-hero-actions">
            {hero.whatsapp ? (
              <a href={hero.whatsapp} className="as-btn" target="_blank" rel="noreferrer">
                Agendar uma conversa
              </a>
            ) : null}
            {about ? (
              <a href={`#${about.key}`} className="as-btn as-btn-ghost">
                Conhecer meu trabalho
              </a>
            ) : null}
          </div>
        </div>
        {image ? (
          <figure className="as-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={hero.name} style={photoFocusStyle(heroPhotoSettings(section.settings, Boolean(content.image_url), document))} />
            <span className="as-hero-media-badge" aria-hidden="true">
              <BrandMark document={document} size="sm" decorative />
            </span>
          </figure>
        ) : null}
      </div>
    </section>
  );
}

/** Diferenciais: cartões com a cor da marca em cima. */
function RecognitionSection({ section }: TemplateSectionProps) {
  const content = recognitionContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-wrap">
        <p className="as-kicker">Diferenciais</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <ul className="as-grid as-grid-3 site-lay" {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}>
          {content.items.map((item) => (
            <li key={`${item.title}-${item.detail}`} className="as-card as-card-accent">
              <p className="as-card-title">{item.title}</p>
              {item.detail ? <p className="as-card-body">{item.detail}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Sobre: texto e foto, com a marca d'água ao fundo. */
function AboutSection({ section, document }: TemplateSectionProps) {
  const content = aboutContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && !content.image_url) return null;
  const layout = sectionLayout(section.settings, ABOUT_LAYOUTS, "foto-esquerda");
  const imageUrl = layout === "texto" ? "" : content.image_url;
  // Texto, foto larga e o resto do texto.
  if (layout === "texto-foto-texto" && imageUrl) {
    const [before, after] = splitAroundPhoto(content.body);
    return (
      <section id={section.key} className="as-section as-section-alt">
        <BrandWatermark document={document} />
        <div className="as-wrap as-split" data-layout={layout} data-has-image="true">
          <div>
            <p className="as-kicker">Sobre</p>
            {content.title ? <h2 className="as-title">{content.title}</h2> : null}
            {before ? <p className="as-body">{before}</p> : null}
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={content.title?.trim() || "Sobre o profissional"}
            className="as-about-media"
            style={photoFocusStyle(section.settings)}
          />
          <div>
            {after ? <p className="as-body">{after}</p> : null}
            {content.credential ? <p className="as-pill as-credential">{content.credential}</p> : null}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section id={section.key} className="as-section as-section-alt">
      <BrandWatermark document={document} />
      <div
        className="as-wrap as-split"
        data-layout={layout}
        data-has-image={imageUrl ? "true" : undefined}
      >
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={content.title?.trim() || "Sobre o profissional"}
            className="as-about-media"
            style={photoFocusStyle(section.settings)}
          />
        ) : null}
        <div>
          <p className="as-kicker">Sobre</p>
          {content.title ? <h2 className="as-title">{content.title}</h2> : null}
          {content.body ? <p className="as-body">{content.body}</p> : null}
          {content.credential ? (
            <p className="as-pill as-credential">{content.credential}</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** Abordagem: pilares numerados. */
function ApproachSection({ section }: TemplateSectionProps) {
  const content = approachContentSchema.parse(section.content ?? {});
  if (!content.title && content.pillars.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-wrap">
        <p className="as-kicker">Abordagem</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <ol
          className="as-grid as-grid-2 as-numbered site-lay"
          {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}
        >
          {content.pillars.map((item, index) => (
            <li key={`${item.title}-${index}`} className="as-card">
              <span className="as-number">{String(index + 1).padStart(2, "0")}</span>
              <p className="as-card-title">{item.title}</p>
              {item.body ? <p className="as-card-body">{item.body}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Serviços: cartões com fundo na cor da marca. */
function ServicesSection({ section }: TemplateSectionProps) {
  const content = servicesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="as-section as-section-alt">
      <div className="as-wrap">
        <p className="as-kicker">Serviços</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <ul
          className="as-grid as-grid-3 as-services site-lay"
          data-layout={sectionLayout(section.settings, SERVICES_LAYOUTS, "cartoes")}
          {...layAttrs(chosenLayout(section.settings, SERVICES_LAYOUTS) === "numerada" ? "numerada" : null)}
        >
          {content.items.map((item) => (
            <li key={`${item.title}-${item.body}`} className="as-card as-card-tinted">
              <p className="as-card-title">{item.title}</p>
              {item.body ? <p className="as-card-body">{item.body}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function SpecialtiesSection({ section }: TemplateSectionProps) {
  const content = specialtiesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-wrap">
        <p className="as-kicker">Áreas de atuação</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <div className="as-pills as-pills-spaced">
          {content.items.map((item) => (
            <span key={item} className="as-pill">
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Como funciona: linha do tempo com números na cor da marca. */
function HowItWorksSection({ section }: TemplateSectionProps) {
  const content = howItWorksContentSchema.parse(section.content ?? {});
  if (!content.title && content.steps.length === 0) return null;
  return (
    <section id={section.key} className="as-section as-section-alt">
      <div className="as-wrap">
        <p className="as-kicker">Como funciona</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <ol className="as-steps site-lay" {...layAttrs(chosenLayout(section.settings, STEPS_LAYOUTS))}>
          {content.steps.map((step, index) => (
            <li key={`${step.title}-${index}`}>
              <span className="as-step-dot">{index + 1}</span>
              <div>
                <p className="as-card-title">{step.title}</p>
                {step.body ? <p className="as-card-body">{step.body}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function LocationSection({ section }: TemplateSectionProps) {
  const content = locationContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && content.modes.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-narrow as-center">
        <p className="as-kicker">Atendimento</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        {content.body ? <p className="as-body">{content.body}</p> : null}
        {content.modes.length > 0 ? (
          <div className="as-pills as-pills-spaced">
            {content.modes.map((mode) => (
              <span key={mode} className="as-pill">
                {attendanceModeLabel(mode)}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Para quem: bloco de destaque com aspas grandes. */
function AudienceSection({ section }: TemplateSectionProps) {
  const content = audienceContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-wrap">
        <div className="as-quote">
          <span className="as-quote-mark" aria-hidden="true">
            “
          </span>
          {content.title ? <h2 className="as-title">{content.title}</h2> : null}
          {content.body ? <p className="as-body">{content.body}</p> : null}
        </div>
      </div>
    </section>
  );
}

/** Contato: cartão com a marca e os canais. */
function ContactSection({ section, document }: TemplateSectionProps) {
  const content = contactContentSchema.parse(section.content ?? {});
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const phone = formatPhoneDisplay(document.professional.whatsapp);
  const email = document.professional.email?.trim();
  return (
    <section id={section.key} className="as-section as-section-alt">
      <BrandWatermark document={document} />
      <div className="as-narrow">
        <div className="as-card as-contact">
          <BrandMark document={document} size="md" decorative />
          <h2 className="as-title">{content.title.trim() || "Contato"}</h2>
          {content.city ? <p className="as-lead">{content.city}</p> : null}
          {content.note ? <p className="as-body">{content.note}</p> : null}
          <div className="as-contact-actions">
            {whatsapp ? (
              <a href={whatsapp} className="as-btn" target="_blank" rel="noreferrer">
                WhatsApp{phone ? ` · ${phone}` : ""}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="as-btn as-btn-ghost">
                {email}
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function EducationSection({ section }: TemplateSectionProps) {
  const content = educationContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-narrow">
        <p className="as-kicker">Formação</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <ul className="as-list">
          {content.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Perguntas frequentes: abre e fecha. */
function FaqSection({ section }: TemplateSectionProps) {
  const content = faqContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="as-section">
      <div className="as-narrow">
        <p className="as-kicker">Dúvidas</p>
        {content.title ? <h2 className="as-title">{content.title}</h2> : null}
        <div
          className={`as-faq${sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta" ? " site-faq-open" : ""}`}
        >
          {content.items.map((item) => (
            <details
              key={item.question}
              className="as-faq-item"
              open={sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta" || undefined}
            >
              <summary>
                <span>{item.question}</span>
                <span className="as-faq-icon" aria-hidden="true" />
              </summary>
              <p className="as-card-body">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export const assinaturaSectionsCss = `
.as-hero[data-layout="circulo"] .as-hero-grid { grid-template-columns: minmax(0, 1fr) !important; justify-items: center; }
.as-hero[data-layout="circulo"] .as-hero-media { order: -1; width: 11rem; }
.as-hero[data-layout="circulo"] .as-hero-media img { aspect-ratio: 1; border-radius: 999px; }
.as-hero[data-layout="circulo"] .as-hero-media-badge { left: auto; right: -0.5rem; bottom: 0; }
.as-hero[data-layout="circulo"] .as-hero-seal { display: none; }
.as-hero[data-layout="circulo"] .as-hero-copy { justify-items: center; text-align: center; }
.as-hero[data-layout="circulo"] .as-hero-title,
.as-hero[data-layout="circulo"] .as-lead { margin-inline: auto; }
.as-hero[data-layout="circulo"] .as-pills,
.as-hero[data-layout="circulo"] .as-hero-actions { justify-content: center; }
/* Abertura: texto, foto larga no meio e o resto do texto */
.as-hero[data-layout="texto-foto-texto"] .as-hero-grid { grid-template-columns: minmax(0, 1fr) !important; max-width: 60rem; margin-inline: auto; row-gap: 0; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-copy { display: contents; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-copy > * { order: 2; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-copy > :is(.as-hero-seal, .as-kicker, .as-hero-title) { order: 0; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-media { order: 1; width: 100%; margin: 1.8rem 0 2rem; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-media img { aspect-ratio: 16 / 9; height: auto; max-height: none; }
.as-hero[data-layout="texto-foto-texto"] .as-hero-media-badge { display: none; }

.as-split[data-layout="foto-larga"] { grid-template-columns: minmax(0, 1fr) !important; }
.as-split[data-layout="foto-larga"] > img { aspect-ratio: 21 / 9; }
.as-split[data-layout="texto-foto-texto"] { grid-template-columns: minmax(0, 1fr) !important; max-width: 54rem; gap: 2rem; align-items: start; }
.as-split[data-layout="texto-foto-texto"] > img { aspect-ratio: 16 / 9; }

/* Formatos de seção escolhidos no editor */
.as-hero[data-layout="fundo"] { color: #fff; }
.as-hero[data-layout="fundo"] .as-hero-grid { grid-template-columns: minmax(0, 1fr) !important; min-height: min(78vh, 46rem); align-items: end; position: static; }
.as-hero[data-layout="fundo"] .as-hero-copy { position: relative; z-index: 2; max-width: 42rem; }
.as-hero[data-layout="fundo"] .as-hero-media { position: absolute; inset: 0; z-index: 1; }
.as-hero[data-layout="fundo"] .as-hero-media img { height: 100%; aspect-ratio: auto; border-radius: 0; box-shadow: none; }
.as-hero[data-layout="fundo"] .as-hero-media::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(10, 10, 12, 0.8) 0%, rgba(10, 10, 12, 0.45) 60%, rgba(10, 10, 12, 0.15) 100%);
}
.as-hero[data-layout="fundo"] .as-hero-media-badge { display: none; }
.as-hero[data-layout="fundo"] .as-lead { color: rgba(255, 255, 255, 0.85); }
.as-hero[data-layout="fundo"] .as-kicker { color: #fff; }
.as-hero[data-layout="fundo"] .as-kicker::before { background: #fff; }
.as-hero[data-layout="fundo"] .as-pill { background: rgba(255, 255, 255, 0.16); color: #fff; }
.as-hero[data-layout="fundo"] .as-btn-ghost { color: #fff !important; box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, 0.5); }
.as-hero[data-layout="centro"] .as-hero-grid { grid-template-columns: minmax(0, 1fr) !important; }
.as-hero[data-layout="centro"] .as-hero-copy { justify-items: center; text-align: center; }
.as-hero[data-layout="centro"] .as-hero-title,
.as-hero[data-layout="centro"] .as-lead { margin-inline: auto; }
.as-hero[data-layout="centro"] .as-pills,
.as-hero[data-layout="centro"] .as-hero-actions { justify-content: center; }

.as-split[data-layout="texto"] { width: min(760px, calc(100% - 2.5rem)); }
.as-split[data-layout="foto-direita"] > img { order: 2; }

.as-services[data-layout="lista"] { grid-template-columns: minmax(0, 1fr) !important; gap: 0; }
.as-services[data-layout="lista"] > li { padding: 1.4rem 0; border: 0; border-bottom: 1px solid var(--as-line); border-radius: 0; background: transparent !important; box-shadow: none; }
.as-services[data-layout="colunas"] > li { padding: 1.2rem 0 0; border: 0; border-top: 3px solid var(--as-accent); border-radius: 0; background: transparent !important; box-shadow: none; }
.as-services[data-lay="numerada"] > li { background: transparent !important; }
@container site (min-width: 768px) {
  .as-split[data-layout="foto-direita"][data-has-image="true"] { grid-template-columns: 1.2fr 0.8fr; }
}

.as-hero {
  position: relative;
  padding: 4.5rem 0 5rem;
  overflow: hidden;
  background:
    radial-gradient(60% 70% at 90% 10%, rgb(var(--as-accent-rgb) / 0.1), transparent 70%),
    var(--as-bg);
}
.as-hero-grid {
  display: grid;
  gap: 3rem;
  align-items: center;
}
.as-hero-copy {
  display: grid;
  justify-items: start;
}
.as-hero-seal {
  margin-bottom: 1.6rem;
  padding: 0.9rem;
  border-radius: 28px;
  background: #ffffff;
  border: 1px solid var(--as-line);
  box-shadow: 0 18px 40px -26px rgb(var(--as-accent-rgb) / 0.8);
}
.as-hero-seal .as-mark-lg.as-mark-logo { height: 4.2rem; max-width: 13rem; }
.as-hero-title {
  margin: 0;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: clamp(2.5rem, 6cqi, 4.2rem);
  line-height: 1.05;
  font-weight: 400;
  letter-spacing: -0.015em;
  max-width: 18ch;
}
.as-hero-badges { margin-top: 1.5rem; }
.as-hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}
.as-hero-media {
  position: relative;
  margin: 0;
}
.as-hero-media img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--as-radius-card);
  box-shadow: 0 30px 60px -36px rgba(24, 24, 27, 0.55);
}
.as-hero-media-badge {
  position: absolute;
  left: -1rem;
  bottom: 1.5rem;
  display: grid;
  place-items: center;
  padding: 0.7rem;
  border-radius: 18px;
  background: #ffffff;
  box-shadow: 0 14px 30px -16px rgba(24, 24, 27, 0.45);
}

.as-grid {
  display: grid;
  gap: 1rem;
  margin: 2.5rem 0 0;
  padding: 0;
  list-style: none;
}
.as-card-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 700;
  line-height: 1.35;
}
.as-card-body {
  margin: 0.55rem 0 0;
  font-size: 0.97rem;
  line-height: 1.7;
  color: var(--as-muted);
}
.as-card-accent { border-top: 3px solid var(--as-accent); }
.as-card-tinted {
  background: rgb(var(--as-accent-rgb) / 0.06) !important;
  border-color: rgb(var(--as-accent-rgb) / 0.14);
  box-shadow: none;
}
.as-number {
  display: block;
  margin-bottom: 0.8rem;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: 1.9rem;
  line-height: 1;
  color: var(--as-accent);
}

.as-split {
  display: grid;
  gap: 2.5rem;
  align-items: center;
}
.as-about-media {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--as-radius-card);
}
.as-credential {
  margin-top: 1.5rem;
}
.as-pills-spaced { margin-top: 2rem; }

.as-steps {
  display: grid;
  gap: 1.4rem;
  margin: 2.5rem 0 0;
  padding: 0;
  list-style: none;
  max-width: 46rem;
}
.as-steps li {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 1rem;
  align-items: start;
}
.as-step-dot {
  display: inline-grid;
  place-items: center;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 999px;
  background: var(--as-accent);
  color: var(--as-on-accent);
  font-weight: 700;
}

.as-center { text-align: center; }
.as-center .as-kicker { justify-content: center; }
.as-center .as-title { margin-inline: auto; }
.as-center .as-pills { justify-content: center; }

.as-quote {
  position: relative;
  max-width: 52rem;
  padding: 3rem 2.5rem;
  border-radius: var(--as-radius-card);
  background: var(--as-surface);
  border-left: 4px solid var(--as-accent);
}
.as-quote-mark {
  position: absolute;
  top: -1.2rem;
  left: 1.6rem;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: 6rem;
  line-height: 1;
  color: var(--as-accent);
  opacity: 0.35;
}

.as-contact {
  display: grid;
  justify-items: center;
  text-align: center;
  gap: 0.4rem;
  padding: 2.5rem 2rem;
}
.as-contact .as-title { margin-inline: auto; }
.as-contact-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-top: 1.6rem;
}

.as-list {
  display: grid;
  gap: 0.6rem;
  margin: 2rem 0 0;
  padding: 0;
  list-style: none;
}
.as-list li {
  position: relative;
  padding-left: 1.4rem;
  line-height: 1.6;
  color: var(--as-muted);
}
.as-list li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.6em;
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: var(--as-accent);
}

.as-faq {
  display: grid;
  gap: 0.6rem;
  margin-top: 2rem;
}
.as-faq-item {
  border-radius: calc(var(--as-radius-card) * 0.6);
  background: #ffffff;
  border: 1px solid var(--as-line);
  padding: 0 1.25rem;
}
.as-faq-item > summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.1rem 0;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}
.as-faq-item > summary::-webkit-details-marker { display: none; }
.as-faq-item[open] > summary { color: var(--as-accent); }
.as-faq-item > .as-card-body { margin: 0 0 1.2rem; }
.as-faq-icon {
  position: relative;
  flex: none;
  width: 1.1rem;
  height: 1.1rem;
}
.as-faq-icon::before,
.as-faq-icon::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 0;
  width: 100%;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition: transform 0.2s ease;
}
.as-faq-icon::after { transform: rotate(90deg); }
.as-faq-item[open] .as-faq-icon::after { transform: rotate(0deg); }

@container site (min-width: 768px) {
  .as-hero { padding: 6rem 0 6.5rem; }
  .as-hero-grid[data-has-image="true"] { grid-template-columns: 1.15fr 0.85fr; }
  .as-grid-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .as-grid-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .as-split[data-has-image="true"] { grid-template-columns: 0.8fr 1.2fr; }
}
@container site (max-width: 767px) {
  .as-hero-media-badge { left: 0.75rem; }
  .as-quote { padding: 2.5rem 1.5rem; }
}
`;
