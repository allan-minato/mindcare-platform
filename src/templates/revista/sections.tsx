import type { ReactNode } from "react";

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
  photoFocusStyle,
  sectionLayout,
} from "@/modules/layouts";
import type { ModuleKey } from "@/modules/registry";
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
import { REVISTA_CHAPTERS, REVISTA_INDEX_MODULES, REVISTA_READING_ID } from "@/templates/revista/labels";
import {
  attendanceSummary,
  formatCouncil,
  formatPhoneDisplay,
  heroDefaults,
  homeSections,
  officeLocationLabel,
  professionalDisplayName,
  sectionHasNavContent,
  whatsappHref,
  type TemplateSectionProps,
} from "@/templates/shared";
import { heroPhotoSettings } from "@/lib/sites/blog-page";

export function renderRevistaSection(
  section: TemplateSectionProps["section"],
  document: TemplateSectionProps["document"],
) {
  const Component = sectionComponents[section.module as ModuleKey];
  if (!Component) return null;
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

/** Parágrafos separados por linha em branco (o texto vem do editor). */
function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/** Cabeçalho de seção: rótulo da editoria, fio fino e o título. */
function SectionHead({
  module,
  title,
  aside,
}: {
  module: ModuleKey;
  title?: string;
  aside?: ReactNode;
}) {
  return (
    <header className="rv-head">
      <p className="rv-kicker">
        <span className="rv-kicker-bar" aria-hidden="true" />
        {REVISTA_CHAPTERS[module]}
      </p>
      <div className="rv-head-row">
        {title ? <h2 className="rv-title">{title}</h2> : null}
        {aside ? <div className="rv-head-aside">{aside}</div> : null}
      </div>
    </header>
  );
}

/** Índice "Nesta página": as seções preenchidas, como o sumário de uma revista. */
function PageIndex({ document }: { document: TemplateSectionProps["document"] }) {
  const sections = homeSections(document);
  const items = REVISTA_INDEX_MODULES.flatMap((module) => {
    const section = sections.find(
      (item) =>
        item.module === module &&
        (module === "contact" ? true : sectionHasNavContent(item)),
    );
    return section ? [{ href: `#${section.key}`, label: REVISTA_CHAPTERS[module] ?? "" }] : [];
  });
  const hasReading = document.blog.enabled && document.blog.posts.length > 0;
  if (hasReading) {
    const faqIndex = items.findIndex((item) => item.label === REVISTA_CHAPTERS.faq);
    const reading = { href: `#${REVISTA_READING_ID}`, label: "Leituras" };
    if (faqIndex >= 0) items.splice(faqIndex, 0, reading);
    else items.push(reading);
  }
  if (items.length < 3) return null;
  return (
    <nav className="rv-index" aria-label="Nesta página" data-rv-nav>
      <span className="rv-index-label">Nesta página</span>
      <ol>
        {items.map((item, index) => (
          <li key={item.href}>
            <a href={item.href}>
              <span className="rv-index-num">{String(index + 1).padStart(2, "0")}</span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* --------------------------------------------------------------------- */
/* Abertura: capa de revista                                              */
/* --------------------------------------------------------------------- */

function HeroSection({ section, document }: TemplateSectionProps) {
  const content = heroContentSchema.parse(section.content ?? {});
  const hero = heroDefaults(document, content.headline, content.support);
  const layout = sectionLayout(section.settings, HERO_LAYOUTS, "lado");
  const image = layout === "centro" ? "" : content.image_url || hero.photoUrl;
  const specialty = document.professional.specialty?.trim();
  const council = formatCouncil(document.professional);
  const attendance = attendanceSummary(document.professional);
  const about = homeSections(document).find(
    (item) => item.module === "about" && sectionHasNavContent(item),
  );

  return (
    <section id={section.key} className="rv-hero" data-layout={layout} data-rv-hero>
      <div className="rv-wrap rv-hero-grid" data-has-image={image ? "true" : undefined}>
        <div className="rv-hero-head">
          <p className="rv-hero-eyebrow">
            <span>{hero.name}</span>
            {specialty ? <span>{specialty}</span> : null}
          </p>
          <h1 className="rv-hero-title">{hero.headline}</h1>
        </div>

        {image ? (
          <figure className="rv-hero-figure">
            <div className="rv-hero-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={hero.name}
                fetchPriority="high"
                decoding="async"
                style={photoFocusStyle(heroPhotoSettings(section.settings, Boolean(content.image_url), document))}
              />
            </div>
            {council || attendance ? (
              <figcaption className="rv-hero-caption">
                {council ? <span>{council}</span> : null}
                {attendance ? <span>{attendance}</span> : null}
              </figcaption>
            ) : null}
          </figure>
        ) : null}

        <div className="rv-hero-body">
          <p className="rv-hero-lead">{hero.support}</p>
          <div className="rv-hero-actions">
            {hero.whatsapp ? (
              <a href={hero.whatsapp} className="rv-btn" target="_blank" rel="noreferrer">
                Agendar uma conversa <span className="rv-btn-arrow" aria-hidden="true">→</span>
              </a>
            ) : null}
            {about ? (
              <a href={`#${about.key}`} className="rv-link">
                Conhecer o trabalho <span aria-hidden="true">↓</span>
              </a>
            ) : null}
          </div>
          {content.badges.length > 0 ? (
            <ul className="rv-hero-facts">
              {content.badges.map((badge) => (
                <li key={badge}>{badge}</li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <div className="rv-wrap">
        <PageIndex document={document} />
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Diferenciais: manchetes em duas colunas desencontradas                 */
/* --------------------------------------------------------------------- */

function RecognitionSection({ section }: TemplateSectionProps) {
  const content = recognitionContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="rv-section">
      <div className="rv-wrap">
        <SectionHead module="recognition" title={content.title} />
        <ol className="rv-headlines site-lay" {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}>
          {content.items.map((item, index) => (
            <li key={`${item.title}-${index}`}>
              <h3 className="rv-item-title">{item.title}</h3>
              {item.detail ? <p className="rv-item-body">{item.detail}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Perfil: matéria sobre o profissional, com ficha técnica                */
/* --------------------------------------------------------------------- */

function AboutSection({ section, document }: TemplateSectionProps) {
  const content = aboutContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && !content.image_url) return null;
  const layout = sectionLayout(section.settings, ABOUT_LAYOUTS, "foto-esquerda");
  const imageUrl = layout === "texto" ? "" : content.image_url;
  const name = professionalDisplayName(document.professional);
  const council = formatCouncil(document.professional);
  const specialty = document.professional.specialty?.trim();
  const attendance = attendanceSummary(document.professional);
  const [lede, ...rest] = paragraphs(content.body);
  const facts = [
    specialty ? { label: "Especialidade", value: specialty } : null,
    council ? { label: "Registro", value: council } : null,
    content.credential && content.credential !== council
      ? { label: "Credencial", value: content.credential }
      : null,
    attendance ? { label: "Atendimento", value: attendance } : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  const factList =
    facts.length > 0 ? (
      <dl className="rv-facts">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>
    ) : null;

  // Texto, foto larga (com legenda, como numa matéria) e o resto do texto.
  if (layout === "texto-foto-texto" && imageUrl) {
    const [before, after] = splitAroundPhoto(content.body);
    const [beforeLede, ...beforeRest] = paragraphs(before);
    return (
      <section id={section.key} className="rv-section rv-about">
        <div className="rv-wrap rv-about-grid" data-layout={layout} data-has-image="true">
          <div className="rv-about-text">
            <SectionHead module="about" title={content.title} />
            {beforeLede ? <p className="rv-lede">{beforeLede}</p> : null}
            {beforeRest.map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="rv-body">
                {paragraph}
              </p>
            ))}
          </div>
          <figure className="rv-about-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={content.title?.trim() || `Foto de ${name}`}
              loading="lazy"
              decoding="async"
              style={photoFocusStyle(section.settings)}
            />
            <figcaption>{name}</figcaption>
          </figure>
          <div className="rv-about-text rv-about-after">
            {paragraphs(after).map((paragraph) => (
              <p key={paragraph.slice(0, 40)} className="rv-body">
                {paragraph}
              </p>
            ))}
            {factList}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id={section.key} className="rv-section rv-about">
      <div className="rv-wrap rv-about-grid" data-layout={layout} data-has-image={imageUrl ? "true" : undefined}>
        {imageUrl ? (
          <figure className="rv-about-figure">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt={content.title?.trim() || `Foto de ${name}`}
              loading="lazy"
              decoding="async"
              style={photoFocusStyle(section.settings)}
            />
            <figcaption>{name}</figcaption>
          </figure>
        ) : null}
        <div className="rv-about-text">
          <SectionHead module="about" title={content.title} />
          {lede ? <p className="rv-lede">{lede}</p> : null}
          {rest.map((paragraph) => (
            <p key={paragraph.slice(0, 40)} className="rv-body">
              {paragraph}
            </p>
          ))}
          {factList}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Abordagem: faixa escura, título fixo à esquerda e princípios à direita  */
/* --------------------------------------------------------------------- */

function ApproachSection({ section }: TemplateSectionProps) {
  const content = approachContentSchema.parse(section.content ?? {});
  if (!content.title && content.pillars.length === 0) return null;
  return (
    <section id={section.key} className="rv-section rv-deep">
      <div className="rv-wrap rv-approach-grid">
        <div className="rv-approach-head">
          <SectionHead module="approach" title={content.title} />
        </div>
        <ol className="rv-principles site-lay" {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}>
          {content.pillars.map((item, index) => (
            <li key={`${item.title}-${index}`}>
              <h3 className="rv-principle-title">{item.title}</h3>
              {item.body ? <p className="rv-item-body">{item.body}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Atendimentos: índice em linhas, como o sumário de uma edição            */
/* --------------------------------------------------------------------- */

function ServicesSection({ section }: TemplateSectionProps) {
  const content = servicesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="rv-section rv-alt">
      <div className="rv-wrap">
        <SectionHead module="services" title={content.title} />
        <ul className="rv-index-list site-lay" {...layAttrs(chosenLayout(section.settings, SERVICES_LAYOUTS))}>
          {content.items.map((item, index) => (
            <li key={`${item.title}-${index}`}>
              <h3 className="rv-index-title">{item.title}</h3>
              {item.body ? <p className="rv-item-body">{item.body}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Áreas de atuação: parede tipográfica                                    */
/* --------------------------------------------------------------------- */

function SpecialtiesSection({ section }: TemplateSectionProps) {
  const content = specialtiesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="rv-section">
      <div className="rv-wrap">
        <SectionHead module="specialties" title={content.title} />
        <ul className="rv-wall">
          {content.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Primeiros passos: trilho horizontal (vertical no celular)               */
/* --------------------------------------------------------------------- */

function HowItWorksSection({ section }: TemplateSectionProps) {
  const content = howItWorksContentSchema.parse(section.content ?? {});
  if (!content.title && content.steps.length === 0) return null;
  return (
    <section id={section.key} className="rv-section">
      <div className="rv-wrap">
        <SectionHead module="how_it_works" title={content.title} />
        <ol className="rv-journey site-lay" {...layAttrs(chosenLayout(section.settings, STEPS_LAYOUTS))}>
          {content.steps.map((step, index) => (
            <li key={`${step.title}-${index}`}>
              <span className="rv-journey-mark" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="rv-item-title">{step.title}</h3>
              {step.body ? <p className="rv-item-body">{step.body}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Modalidades: díptico presencial / online                                */
/* --------------------------------------------------------------------- */

function LocationSection({ section, document }: TemplateSectionProps) {
  const content = locationContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && content.modes.length === 0) return null;
  const city = officeLocationLabel(document.professional);
  const modes = content.modes.length > 0 ? content.modes : [];
  return (
    <section id={section.key} className="rv-section rv-alt">
      <div className="rv-wrap">
        <SectionHead
          module="location"
          title={content.title}
          aside={content.body ? <p className="rv-body">{content.body}</p> : null}
        />
        {modes.length > 0 ? (
          <div className="rv-modes" data-count={modes.length}>
            {modes.includes("in_person") ? (
              <article className="rv-mode rv-mode-place">
                <p className="rv-mode-label">Presencial</p>
                <p className="rv-mode-title">{city ? `Consultório em ${city}` : "No consultório"}</p>
                <p className="rv-mode-body">Sessões no consultório, com horário marcado.</p>
              </article>
            ) : null}
            {modes.includes("online") ? (
              <article className="rv-mode rv-mode-online">
                <p className="rv-mode-label">Online</p>
                <p className="rv-mode-title">De onde você estiver</p>
                <p className="rv-mode-body">Sessões por videochamada, com o mesmo cuidado do consultório.</p>
              </article>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Para quem: citação em destaque                                          */
/* --------------------------------------------------------------------- */

function AudienceSection({ section }: TemplateSectionProps) {
  const content = audienceContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body) return null;
  return (
    <section id={section.key} className="rv-section rv-quote-section">
      <div className="rv-wrap rv-quote">
        <span className="rv-quote-mark" aria-hidden="true">
          “
        </span>
        <p className="rv-kicker">
          <span className="rv-kicker-bar" aria-hidden="true" />
          {REVISTA_CHAPTERS.audience}
        </p>
        {content.title ? <h2 className="rv-quote-title">{content.title}</h2> : null}
        {content.body ? <p className="rv-quote-body">{content.body}</p> : null}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Contato: fechamento forte, em faixa escura                              */
/* --------------------------------------------------------------------- */

function ContactSection({ section, document }: TemplateSectionProps) {
  const content = contactContentSchema.parse(section.content ?? {});
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const phone = formatPhoneDisplay(document.professional.whatsapp);
  const email = document.professional.email?.trim();
  const council = formatCouncil(document.professional);
  const city = content.city || officeLocationLabel(document.professional);
  const facts = [
    phone && whatsapp ? { label: "WhatsApp", value: phone, href: whatsapp, external: true } : null,
    email ? { label: "E-mail", value: email, href: `mailto:${email}`, external: false } : null,
    city ? { label: "Cidade", value: city, href: "", external: false } : null,
    council ? { label: "Registro", value: council, href: "", external: false } : null,
  ].filter((item): item is { label: string; value: string; href: string; external: boolean } => Boolean(item));

  return (
    <section id={section.key} className="rv-section rv-deep rv-contact" data-rv-end>
      <div className="rv-wrap rv-contact-grid">
        <div className="rv-contact-main">
          <p className="rv-kicker">
            <span className="rv-kicker-bar" aria-hidden="true" />
            {REVISTA_CHAPTERS.contact}
          </p>
          <h2 className="rv-contact-title">{content.title.trim() || "Vamos conversar?"}</h2>
          {content.note ? <p className="rv-contact-note">{content.note}</p> : null}
          {whatsapp ? (
            <a href={whatsapp} className="rv-btn rv-contact-cta" target="_blank" rel="noreferrer">
              Enviar uma mensagem <span className="rv-btn-arrow" aria-hidden="true">→</span>
            </a>
          ) : null}
        </div>
        {facts.length > 0 ? (
          <dl className="rv-contact-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <dt>{fact.label}</dt>
                <dd>
                  {fact.href ? (
                    <a
                      href={fact.href}
                      target={fact.external ? "_blank" : undefined}
                      rel={fact.external ? "noreferrer" : undefined}
                    >
                      {fact.value}
                    </a>
                  ) : (
                    fact.value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Formação                                                                */
/* --------------------------------------------------------------------- */

function EducationSection({ section }: TemplateSectionProps) {
  const content = educationContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="rv-section">
      <div className="rv-wrap">
        <SectionHead module="education" title={content.title} />
        <ul className="rv-education">
          {content.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------- */
/* Dúvidas: título fixo à esquerda e respostas que abrem à direita         */
/* --------------------------------------------------------------------- */

function FaqSection({ section, document }: TemplateSectionProps) {
  const content = faqContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  const open = sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta";
  const whatsapp = whatsappHref(document.professional.whatsapp);
  return (
    <section id={section.key} className="rv-section">
      <div className="rv-wrap rv-faq-grid">
        <div className="rv-faq-head">
          <SectionHead module="faq" title={content.title} />
          {whatsapp ? (
            <p className="rv-faq-help">
              Não encontrou sua dúvida?{" "}
              <a href={whatsapp} className="rv-link" target="_blank" rel="noreferrer">
                Pergunte por mensagem <span aria-hidden="true">→</span>
              </a>
            </p>
          ) : null}
        </div>
        <div className={`rv-faq${open ? " site-faq-open" : ""}`}>
          {content.items.map((item) => (
            <details key={item.question} className="rv-faq-item" open={open || undefined}>
              <summary>
                <span>{item.question}</span>
                <span className="rv-faq-icon" aria-hidden="true" />
              </summary>
              <div className="rv-faq-answer">
                <p>{item.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export const revistaSectionsCss = `
/* Seções */
.rv-section { position: relative; padding: clamp(4.5rem, 11cqi, 8.5rem) 0; }
.rv-alt { background: var(--rv-surface); }
.rv-deep {
  background: var(--rv-deep);
  color: var(--rv-on-deep);
  --rv-muted: var(--rv-deep-muted);
  --rv-line: var(--rv-deep-line);
  --rv-line-strong: rgba(243, 241, 234, 0.4);
  --lay-accent: var(--rv-accent-on-dark);
  --lay-on-accent: var(--rv-deep);
}
.rv-deep .rv-kicker { color: var(--rv-accent-on-dark); }
.rv-head { margin-bottom: clamp(2.5rem, 6cqi, 4.5rem); }
.rv-kicker {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0 0 1.4rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--rv-accent);
}
.rv-kicker-bar { width: 2.25rem; height: 1px; background: currentColor; }
.rv-head-row { display: grid; gap: 1.5rem; align-items: end; }
.rv-head-aside { max-width: 46ch; }
.rv-head-aside .rv-body { margin: 0; }
.rv-title {
  margin: 0;
  max-width: 18ch;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 400;
  font-size: clamp(2.1rem, 5.4cqi, 4.1rem);
  line-height: 1.02;
  letter-spacing: -0.03em;
  text-wrap: balance;
}
.rv-lede {
  margin: 0 0 1.5rem;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.25rem, 2.3cqi, 1.6rem);
  line-height: 1.45;
  letter-spacing: -0.01em;
}
.rv-body { margin: 0 0 1.1rem; max-width: 62ch; color: var(--rv-muted); line-height: 1.75; }
.rv-item-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 400;
  font-size: clamp(1.3rem, 2.2cqi, 1.6rem);
  line-height: 1.2;
  letter-spacing: -0.015em;
}
.rv-item-body { margin: 0.6rem 0 0; color: var(--rv-muted); line-height: 1.7; }

/* Abertura */
.rv-hero { position: relative; padding: clamp(2rem, 6cqi, 4.5rem) 0 0; overflow: hidden; }
.rv-hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas: "head" "figure" "body";
  column-gap: clamp(1.5rem, 4cqi, 4rem);
  row-gap: 2rem;
}
.rv-hero-head { grid-area: head; }
.rv-hero-figure { grid-area: figure; }
.rv-hero-body { grid-area: body; }
.rv-hero-eyebrow {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.1rem;
  margin: 0 0 1.5rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--rv-muted);
}
.rv-hero-eyebrow span:first-child { color: var(--rv-accent); }
.rv-hero-eyebrow span + span::before { content: "—"; margin-right: 1.1rem; color: var(--rv-line-strong); }
.rv-hero-title {
  margin: 0;
  max-width: 14ch;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 350;
  font-size: clamp(2.7rem, 8.4cqi, 6.6rem);
  line-height: 0.96;
  letter-spacing: -0.045em;
  text-wrap: balance;
  animation: rv-rise 1.1s var(--rv-ease) both;
}
.rv-hero-figure { position: relative; margin: 0; }
.rv-hero-figure::before {
  content: "";
  position: absolute;
  z-index: 0;
  top: 14%;
  bottom: -1.5rem;
  left: 18%;
  right: calc(-1 * var(--rv-gutter));
  background: var(--rv-deep);
  transform-origin: right;
  animation: rv-block 1.2s var(--rv-ease) 0.15s both;
}
.rv-hero-photo {
  position: relative;
  z-index: 1;
  width: 86%;
  overflow: hidden;
  border-radius: var(--rv-radius-card);
  background: var(--rv-surface);
}
.rv-hero-photo img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  animation: rv-unveil 1.4s var(--rv-ease) 0.2s both;
}
.rv-hero-caption {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 0.15rem;
  margin: 1rem 0 0 auto;
  width: fit-content;
  max-width: 60%;
  padding-right: 0.25rem;
  text-align: right;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rv-on-deep);
}
.rv-hero-caption span + span { color: var(--rv-deep-muted); }
.rv-hero-lead {
  margin: 0;
  max-width: 46ch;
  font-size: clamp(1.05rem, 1.7cqi, 1.2rem);
  line-height: 1.7;
  color: var(--rv-muted);
  animation: rv-rise 1.1s var(--rv-ease) 0.12s both;
}
.rv-hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.1rem 1.75rem;
  margin-top: 2rem;
  animation: rv-rise 1.1s var(--rv-ease) 0.2s both;
}
.rv-hero-facts {
  display: flex;
  flex-wrap: wrap;
  margin: 2.5rem 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--rv-line);
}
.rv-hero-facts { gap: 0 1.5rem; }
.rv-hero-facts li {
  padding-top: 0.9rem;
  font-size: 0.86rem;
  color: var(--rv-muted);
}

/* Índice da abertura */
.rv-index {
  display: grid;
  gap: 0.9rem;
  margin-top: clamp(3rem, 7cqi, 5rem);
  padding: 1.2rem 0 1.4rem;
  border-top: 1px solid var(--rv-ink);
  border-bottom: 1px solid var(--rv-line);
}
.rv-index-label {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--rv-muted);
}
.rv-index ol {
  display: flex;
  gap: 0.5rem 2rem;
  margin: 0;
  padding: 0 0 0.25rem;
  list-style: none;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent);
  mask-image: linear-gradient(90deg, #000 85%, transparent);
}
.rv-index ol::-webkit-scrollbar { display: none; }
.rv-index a {
  display: inline-flex;
  align-items: baseline;
  gap: 0.5rem;
  white-space: nowrap;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: 1.15rem;
  text-decoration: none;
  transition: color 0.2s ease;
}
.rv-index a:hover, .rv-index a[aria-current="true"] { color: var(--rv-accent); }
.rv-index-num {
  font-family: var(--font-revista-body), sans-serif;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--rv-muted);
}

/* Abertura: foto de fundo */
.rv-hero[data-layout="fundo"] { padding: 0; color: var(--rv-on-deep); background: var(--rv-deep); }
.rv-hero[data-layout="fundo"] .rv-hero-grid {
  position: relative;
  grid-template-areas: "head" "body";
  align-content: end;
  min-height: min(92vh, 52rem);
  padding: 7rem 0 3rem;
}
.rv-hero[data-layout="fundo"] .rv-hero-figure {
  position: absolute;
  inset: 0 calc(50% - 50cqi);
  z-index: 0;
}
.rv-hero[data-layout="fundo"] .rv-hero-figure::before,
.rv-hero[data-layout="fundo"] .rv-hero-caption { display: none; }
.rv-hero[data-layout="fundo"] .rv-hero-photo { width: 100%; height: 100%; border-radius: 0; }
.rv-hero[data-layout="fundo"] .rv-hero-photo img { height: 100%; aspect-ratio: auto; }
.rv-hero[data-layout="fundo"] .rv-hero-photo::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(10, 18, 17, 0.72) 0%, rgba(10, 18, 17, 0.25) 60%, transparent 100%),
    linear-gradient(180deg, rgba(10, 18, 17, 0.2) 0%, rgba(10, 18, 17, 0.3) 45%, rgba(10, 18, 17, 0.88) 100%);
}
.rv-hero[data-layout="fundo"] .rv-hero-head,
.rv-hero[data-layout="fundo"] .rv-hero-body { position: relative; z-index: 1; }
.rv-hero[data-layout="fundo"] .rv-hero-eyebrow,
.rv-hero[data-layout="fundo"] .rv-hero-lead,
.rv-hero[data-layout="fundo"] .rv-hero-facts li { color: rgba(243, 241, 234, 0.82); }
.rv-hero[data-layout="fundo"] .rv-hero-eyebrow span:first-child { color: var(--rv-on-deep); }
.rv-hero[data-layout="fundo"] .rv-hero-facts,
.rv-hero[data-layout="fundo"] .rv-hero-facts li + li { border-color: rgba(243, 241, 234, 0.25); }
.rv-hero[data-layout="fundo"] .rv-link { border-color: rgba(243, 241, 234, 0.5); }
.rv-hero[data-layout="fundo"] .rv-index {
  border-top-color: rgba(243, 241, 234, 0.5);
  border-bottom: 0;
  margin-top: 0;
  --rv-muted: rgba(243, 241, 234, 0.65);
}

/* Abertura: foto em círculo */
/* Abertura: título, foto larga no meio e o resto do texto (em qualquer largura) */
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-grid[data-has-image] {
  grid-template-columns: minmax(0, 1fr) !important;
  grid-template-areas: "head" "figure" "body" !important;
  max-width: 62rem;
  margin-inline: auto;
}
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-grid[data-has-image] > * { grid-column: auto !important; grid-row: auto !important; }
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-head { grid-area: head; }
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-figure { grid-area: figure; }
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-body { grid-area: body; padding-top: 2.5rem !important; }
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-photo { width: 100%; }
.rv-hero[data-layout="texto-foto-texto"] .rv-hero-photo img { aspect-ratio: 16 / 9; }

.rv-hero[data-layout="circulo"] .rv-hero-grid { grid-template-areas: "figure" "head" "body"; }
.rv-hero[data-layout="circulo"] .rv-hero-figure::before,
.rv-hero[data-layout="circulo"] .rv-hero-caption { display: none; }
.rv-hero[data-layout="circulo"] .rv-hero-photo {
  width: clamp(7.5rem, 16cqi, 11rem);
  border-radius: 999px;
  box-shadow: 0 0 0 1px var(--rv-line), 0 0 0 0.6rem var(--rv-bg), 0 0 0 calc(0.6rem + 1px) var(--rv-line-strong);
}
.rv-hero[data-layout="circulo"] .rv-hero-photo img { aspect-ratio: 1; }

/* Abertura: centralizada (só texto) */
.rv-hero[data-layout="centro"] .rv-hero-title { max-width: 17ch; }

/* Diferenciais */
.rv-headlines {
  display: grid;
  gap: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: rv-headline;
}
.rv-headlines > li {
  position: relative;
  padding: 1.75rem 0 1.75rem 3rem;
  border-top: 1px solid var(--rv-line);
  counter-increment: rv-headline;
}
.rv-headlines > li::before {
  content: counter(rv-headline, lower-alpha) ".";
  position: absolute;
  left: 0;
  top: 1.85rem;
  font-family: var(--font-revista-display), Georgia, serif;
  font-style: italic;
  font-size: 1.35rem;
  line-height: 1;
  color: var(--rv-accent);
}

/* Perfil */
.rv-about-grid { display: grid; gap: clamp(2.5rem, 6cqi, 5.5rem); align-items: start; }
.rv-about-figure { margin: 0; }
.rv-about-figure img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--rv-radius-card);
}
.rv-about-figure figcaption {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 0.85rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--rv-line);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rv-muted);
}
.rv-about-text .rv-head { margin-bottom: 2rem; }
.rv-facts {
  display: grid;
  gap: 0;
  margin: 2.5rem 0 0;
  border-top: 1px solid var(--rv-ink);
}
.rv-facts > div {
  display: grid;
  grid-template-columns: minmax(7rem, 0.4fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 0.95rem 0;
  border-bottom: 1px solid var(--rv-line);
}
.rv-facts dt {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--rv-muted);
  padding-top: 0.2rem;
}
.rv-facts dd { margin: 0; font-size: 0.98rem; }
.rv-about-grid[data-layout="foto-larga"] .rv-about-figure img { aspect-ratio: 21 / 9; }
.rv-about-grid[data-layout="texto-foto-texto"] .rv-about-figure img { aspect-ratio: 16 / 9; }

/* Abordagem */
.rv-approach-grid { display: grid; gap: 2rem; }
.rv-principles { display: grid; margin: 0; padding: 0; list-style: none; }
.rv-principles > li {
  padding: 2rem 0;
  border-top: 1px solid var(--rv-deep-line);
}
.rv-principles > li:last-child { border-bottom: 1px solid var(--rv-deep-line); }
.rv-principle-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-style: italic;
  font-weight: 350;
  font-size: clamp(1.55rem, 3cqi, 2.2rem);
  line-height: 1.12;
  letter-spacing: -0.02em;
}
.rv-principles .rv-item-body { max-width: 56ch; }

/* Atendimentos: índice */
.rv-index-list { display: grid; margin: 0; padding: 0; list-style: none; border-bottom: 1px solid var(--rv-line); }
.rv-index-list > li {
  position: relative;
  display: grid;
  gap: 0.5rem;
  padding: 1.75rem 0;
  border-top: 1px solid var(--rv-line);
  transition: padding 0.45s var(--rv-ease);
}
.rv-index-list > li::before {
  content: "→";
  position: absolute;
  left: 0;
  top: 1.85rem;
  color: var(--rv-accent);
  font-size: 1.2rem;
  opacity: 0;
  transform: translateX(-0.6rem);
  transition: opacity 0.3s ease, transform 0.45s var(--rv-ease);
}
.rv-index-title {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 400;
  font-size: clamp(1.45rem, 3cqi, 2.1rem);
  line-height: 1.1;
  letter-spacing: -0.02em;
}
.rv-index-list .rv-item-body { margin: 0; max-width: 56ch; }

/* Áreas de atuação: parede tipográfica */
.rv-wall {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.3rem 0;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.6rem, 4.4cqi, 3.3rem);
  line-height: 1.15;
  letter-spacing: -0.025em;
}
.rv-wall li:nth-child(even) { font-style: italic; color: var(--rv-accent); }
.rv-wall li:not(:last-child)::after {
  content: "/";
  margin: 0 0.45em;
  font-style: normal;
  font-weight: 300;
  color: var(--rv-line-strong);
}

/* Primeiros passos */
.rv-journey { position: relative; display: grid; gap: 0; margin: 0; padding: 0; list-style: none; }
.rv-journey > li { position: relative; padding: 0 0 2.4rem 4rem; }
.rv-journey > li::before {
  content: "";
  position: absolute;
  left: 1.35rem;
  top: 2.9rem;
  bottom: 0.3rem;
  width: 1px;
  background: var(--rv-line-strong);
}
.rv-journey > li:last-child { padding-bottom: 0; }
.rv-journey > li:last-child::before { display: none; }
.rv-journey-mark {
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid var(--rv-ink);
  border-radius: 999px;
  background: var(--rv-bg);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  transition: background 0.3s ease, color 0.3s ease;
}
.rv-journey > li:hover .rv-journey-mark { background: var(--rv-ink); color: var(--rv-bg); }
.rv-journey .rv-item-title { padding-top: 0.45rem; }

/* Modalidades */
.rv-modes { display: grid; gap: 1px; background: var(--rv-line); border: 1px solid var(--rv-line); }
.rv-mode {
  display: grid;
  align-content: start;
  gap: 0.9rem;
  min-height: 15rem;
  padding: clamp(1.75rem, 4cqi, 3rem);
  background: var(--rv-bg);
}
.rv-mode-place { background: var(--rv-deep); color: var(--rv-on-deep); }
.rv-mode-label {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--rv-accent);
}
.rv-mode-place .rv-mode-label { color: var(--rv-accent-on-dark); }
.rv-mode-title {
  margin: auto 0 0;
  padding-top: 3rem;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.7rem, 3.6cqi, 2.6rem);
  line-height: 1.05;
  letter-spacing: -0.025em;
}
.rv-mode-body { margin: 0; color: var(--rv-muted); line-height: 1.65; }
.rv-mode-place .rv-mode-body { color: var(--rv-deep-muted); }

/* Para quem: citação */
.rv-quote-section { border-top: 1px solid var(--rv-line); }
.rv-quote { position: relative; }
.rv-quote-mark {
  display: block;
  height: 0.55em;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(6rem, 16cqi, 11rem);
  line-height: 1;
  color: var(--rv-accent);
}
.rv-quote-title {
  margin: 0;
  max-width: 24ch;
  font-family: var(--font-revista-display), Georgia, serif;
  font-style: italic;
  font-weight: 350;
  font-size: clamp(1.9rem, 4.8cqi, 3.6rem);
  line-height: 1.1;
  letter-spacing: -0.025em;
  text-wrap: balance;
}
.rv-quote-body { margin: 1.75rem 0 0; max-width: 58ch; color: var(--rv-muted); line-height: 1.8; font-size: 1.05rem; }

/* Contato */
.rv-contact { padding-bottom: clamp(4rem, 9cqi, 6.5rem); }
.rv-contact-grid { display: grid; gap: 3rem; }
.rv-contact-title {
  margin: 0;
  max-width: 12ch;
  font-family: var(--font-revista-display), Georgia, serif;
  font-weight: 350;
  font-size: clamp(2.8rem, 8cqi, 6.2rem);
  line-height: 0.98;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.rv-contact-note { margin: 1.75rem 0 0; max-width: 48ch; color: var(--rv-deep-muted); line-height: 1.75; }
.rv-contact-cta { margin-top: 2.25rem; }
.rv-deep .rv-btn { background: var(--rv-accent-on-dark); border-color: var(--rv-accent-on-dark); color: var(--rv-deep) !important; }
.rv-contact-facts { display: grid; align-content: end; margin: 0; border-top: 1px solid var(--rv-line-strong); }
.rv-contact-facts > div {
  display: grid;
  gap: 0.25rem;
  padding: 1.1rem 0;
  border-bottom: 1px solid var(--rv-deep-line);
}
.rv-contact-facts dt {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--rv-deep-muted);
}
.rv-contact-facts dd {
  margin: 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.2rem, 2.4cqi, 1.55rem);
  overflow-wrap: anywhere;
}
.rv-contact-facts a { text-decoration: none; transition: color 0.2s ease; }
.rv-contact-facts a:hover { color: var(--rv-accent-on-dark); }

/* Formação */
.rv-education { display: grid; margin: 0; padding: 0; list-style: none; border-top: 1px solid var(--rv-ink); }
.rv-education li {
  padding: 1.1rem 0;
  border-bottom: 1px solid var(--rv-line);
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.1rem, 2cqi, 1.35rem);
  line-height: 1.35;
}

/* Dúvidas */
.rv-faq-grid { display: grid; gap: 1rem; }
.rv-faq-help { margin: -1.5rem 0 2.5rem; color: var(--rv-muted); font-size: 0.95rem; line-height: 1.9; }
.rv-faq { border-top: 1px solid var(--rv-ink); }
.rv-faq-item { border-bottom: 1px solid var(--rv-line); }
.rv-faq-item summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.5rem 0;
  cursor: pointer;
  list-style: none;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: clamp(1.15rem, 2.1cqi, 1.4rem);
  line-height: 1.3;
  letter-spacing: -0.01em;
  transition: color 0.2s ease;
}
.rv-faq-item summary::-webkit-details-marker { display: none; }
.rv-faq-item summary:hover { color: var(--rv-accent); }
.rv-faq-icon {
  position: relative;
  flex: none;
  width: 2.2rem;
  height: 2.2rem;
  border: 1px solid var(--rv-line-strong);
  border-radius: 999px;
  transition: background 0.3s ease, border-color 0.3s ease, transform 0.45s var(--rv-ease);
}
.rv-faq-icon::before, .rv-faq-icon::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 0.8rem;
  height: 1px;
  background: currentColor;
  transform: translate(-50%, -50%);
}
.rv-faq-icon::after { transform: translate(-50%, -50%) rotate(90deg); transition: transform 0.45s var(--rv-ease); }
.rv-faq-item[open] .rv-faq-icon { background: var(--rv-ink); border-color: var(--rv-ink); color: var(--rv-bg); }
.rv-faq-item[open] .rv-faq-icon::after { transform: translate(-50%, -50%) rotate(0deg); }
.rv-faq-answer p { margin: 0; padding: 0 3.5rem 1.75rem 0; max-width: 64ch; color: var(--rv-muted); line-height: 1.8; }
.rv-faq-item[open] .rv-faq-answer { animation: rv-rise 0.5s var(--rv-ease) both; }

/* Animações */
@keyframes rv-rise { from { opacity: 0; transform: translateY(1.4rem); } to { opacity: 1; transform: none; } }
@keyframes rv-unveil { from { clip-path: inset(100% 0 0 0); transform: scale(1.08); } to { clip-path: inset(0 0 0 0); transform: none; } }
@keyframes rv-block { from { transform: scaleX(0); } to { transform: scaleX(1); } }

/* Tablet */
@container site (min-width: 640px) {
  .rv-headlines:not([data-lay]) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 3rem; }
  .rv-modes[data-count="2"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .rv-education { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 2.5rem; }
  .rv-hero[data-layout="circulo"] .rv-hero-grid { grid-template-areas: "figure head" "body body"; grid-template-columns: auto minmax(0, 1fr); align-items: end; }
}

/* Só tablet */
@container site (min-width: 640px) and (max-width: 959px) {
  .rv-hero:not([data-layout="fundo"]):not([data-layout="circulo"]) .rv-hero-grid[data-has-image] {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas: "head head" "body figure";
    align-items: start;
  }
  .rv-hero-grid[data-has-image] .rv-hero-photo { width: 88%; }
  .rv-about-grid[data-layout="foto-esquerda"] .rv-about-figure img,
  .rv-about-grid[data-layout="foto-direita"] .rv-about-figure img { aspect-ratio: 3 / 2; }
}

/* Desktop */
@container site (min-width: 960px) {
  .rv-head-row:has(.rv-head-aside) { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); }
  .rv-hero-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    grid-template-areas: none;
    row-gap: 0;
  }
  .rv-hero-head { grid-column: 1 / 9; grid-row: 1; align-self: end; position: relative; z-index: 2; padding-top: 2rem; }
  .rv-hero-body { grid-column: 1 / 7; grid-row: 2; padding-top: 2.5rem; }
  .rv-hero-figure { grid-column: 8 / 13; grid-row: 1 / 3; align-self: start; }
  .rv-hero-grid:not([data-has-image]) .rv-hero-head { grid-column: 1 / 12; }
  .rv-hero-grid:not([data-has-image]) .rv-hero-body { grid-column: 1 / 8; }
  .rv-hero[data-layout="lado"] .rv-hero-title { margin-right: -12%; }
  .rv-hero[data-layout="fundo"] .rv-hero-grid { grid-template-areas: none; }
  .rv-hero[data-layout="fundo"] .rv-hero-head { grid-column: 1 / 10; grid-row: 1; }
  .rv-hero[data-layout="fundo"] .rv-hero-body { grid-column: 1 / 7; grid-row: 2; }
  .rv-hero[data-layout="fundo"] .rv-hero-figure { grid-column: auto; grid-row: auto; }
  .rv-hero[data-layout="circulo"] .rv-hero-grid { grid-template-areas: none; grid-template-columns: repeat(12, minmax(0, 1fr)); }
  .rv-hero[data-layout="circulo"] .rv-hero-figure { grid-column: 10 / 13; grid-row: 1; align-self: end; justify-self: end; }
  .rv-hero[data-layout="circulo"] .rv-hero-head { grid-column: 1 / 10; }

  .rv-index ol { flex-wrap: wrap; overflow: visible; -webkit-mask-image: none; mask-image: none; }
  .rv-hero-facts { gap: 0; }
  .rv-hero-facts li { padding: 0.9rem 1.2rem 0 0; margin-right: 1.2rem; }
  .rv-hero-facts li + li { padding-left: 1.2rem; border-left: 1px solid var(--rv-line); }
  .rv-headlines:not([data-lay]) > li:nth-child(even) { transform: translateY(3.5rem); }
  .rv-headlines:not([data-lay]) { padding-bottom: 3.5rem; column-gap: 5rem; }

  .rv-about-grid { grid-template-columns: repeat(12, minmax(0, 1fr)); }
  .rv-about-grid[data-has-image][data-layout="foto-esquerda"] .rv-about-figure { grid-column: 1 / 6; position: sticky; top: 7rem; }
  .rv-about-grid[data-has-image][data-layout="foto-esquerda"] .rv-about-text { grid-column: 7 / 13; }
  .rv-about-grid[data-has-image][data-layout="foto-direita"] .rv-about-figure { grid-column: 8 / 13; grid-row: 1; position: sticky; top: 7rem; }
  .rv-about-grid[data-has-image][data-layout="foto-direita"] .rv-about-text { grid-column: 1 / 7; grid-row: 1; }
  .rv-about-grid[data-layout="foto-larga"] .rv-about-figure { grid-column: 1 / 13; }
  .rv-about-grid[data-layout="foto-larga"] .rv-about-text { grid-column: 3 / 11; }
  .rv-about-grid[data-layout="texto-foto-texto"] .rv-about-text { grid-column: 3 / 11; }
  .rv-about-grid[data-layout="texto-foto-texto"] .rv-about-figure { grid-column: 2 / 12; }
  .rv-about-grid:not([data-has-image]) .rv-about-text { grid-column: 2 / 10; }

  .rv-approach-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: 5rem; }
  .rv-approach-head { position: sticky; top: 8rem; align-self: start; }

  .rv-index-list:not([data-lay]) > li { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); column-gap: 4rem; align-items: baseline; }
  .rv-index-list:not([data-lay]) > li:hover { padding-left: 2.25rem; }
  .rv-index-list:not([data-lay]) > li:hover::before { opacity: 1; transform: none; }

  .rv-journey:not([data-lay]) { grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr)); column-gap: 2.5rem; }
  .rv-journey:not([data-lay]) > li { padding: 4.25rem 0 0; }
  .rv-journey:not([data-lay]) > li::before { left: 3.75rem; right: -2.5rem; top: 1.375rem; bottom: auto; width: auto; height: 1px; }
  .rv-journey:not([data-lay]) > li:last-child::before { display: block; right: 0; }

  .rv-quote { padding-left: 16%; }
  .rv-quote-mark { position: absolute; left: 0; top: 0.1em; }

  .rv-contact-grid { grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); column-gap: 5rem; }

  .rv-faq-grid { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); column-gap: 5rem; }
  .rv-faq-head { position: sticky; top: 8rem; align-self: start; }
}

@media (prefers-reduced-motion: reduce) {
  .rv-hero-title, .rv-hero-lead, .rv-hero-actions, .rv-hero-photo img, .rv-hero-figure::before { animation: none !important; }
}
`;
