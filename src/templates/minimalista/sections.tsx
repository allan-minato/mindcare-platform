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

import { resolveDocumentTheme } from "@/lib/sites/theme";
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
import {
  attendanceModeLabel,
  attendanceSummary,
  formatCouncil,
  formatPhoneDisplay,
  heroDefaults,
  homeSections,
  sectionHasNavContent,
  whatsappHref,
  type TemplateSectionProps,
} from "@/templates/shared";
import { heroPhotoSettings } from "@/lib/sites/blog-page";

export function renderMinimalistaSection(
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

/** Bloco padrão: rótulo numerado à esquerda, conteúdo à direita. */
function Block({
  id,
  label,
  title,
  alt = false,
  children,
}: {
  id: string;
  label: string;
  title?: string;
  alt?: boolean;
  children?: ReactNode;
}) {
  return (
    <section id={id} className={`mn-sec${alt ? " mn-sec-alt" : ""}`}>
      <div className="mn-wrap mn-sec-grid">
        <div>
          <p className="mn-sec-label">{label}</p>
        </div>
        <div>
          {title ? <h2 className="minimalista-title">{title}</h2> : null}
          {children}
        </div>
      </div>
    </section>
  );
}

function Rows({
  items,
  layout = null,
}: {
  items: Array<{ title: string; body?: string }>;
  layout?: string | null;
}) {
  return (
    <ol className="mn-rows site-lay" {...layAttrs(layout)}>
      {items.map((item, index) => (
        <li key={`${item.title}-${index}`}>
          <span className="mn-row-num">{String(index + 1).padStart(2, "0")}</span>
          <p className="mn-row-title">{item.title}</p>
          {item.body ? <p className="mn-row-body">{item.body}</p> : <span />}
        </li>
      ))}
    </ol>
  );
}

function HeroSection({ section, document }: TemplateSectionProps) {
  const content = heroContentSchema.parse(section.content ?? {});
  const hero = heroDefaults(document, content.headline, content.support);
  const layout = sectionLayout(section.settings, HERO_LAYOUTS, "lado");
  const image = layout === "centro" ? "" : content.image_url || hero.photoUrl;
  const specialty = document.professional.specialty?.trim();
  const council = formatCouncil(document.professional);
  const attendance = attendanceSummary(document.professional);
  const meta = [specialty, council, attendance].filter(Boolean) as string[];
  const about = homeSections(document).find(
    (item) => item.module === "about" && sectionHasNavContent(item),
  );

  return (
    <section id={section.key} className="mn-hero" data-layout={layout}>
      <div className="mn-wrap mn-hero-grid" data-has-image={image ? "true" : undefined}>
        <div>
          {meta.length > 0 ? (
            <p className="mn-hero-meta">
              {meta.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </p>
          ) : null}
          <h1 className="mn-hero-title">{hero.headline}</h1>
          <p className="minimalista-lead">{hero.support}</p>
          <div className="mn-actions">
            {hero.whatsapp ? (
              <a href={hero.whatsapp} className="mn-btn" target="_blank" rel="noreferrer">
                Agendar consulta
              </a>
            ) : null}
            {about ? (
              <a href={`#${about.key}`} className="mn-link">
                Conhecer o trabalho →
              </a>
            ) : null}
          </div>
          {content.badges.length > 0 ? (
            <ul className="mn-hero-badges">
              {content.badges.map((badge) => (
                <li key={badge}>{badge}</li>
              ))}
            </ul>
          ) : null}
        </div>
        {image ? (
          <figure className="mn-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={hero.name} style={photoFocusStyle(heroPhotoSettings(section.settings, Boolean(content.image_url), document))} />
            <figcaption>{hero.name}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  );
}

function RecognitionSection({ section }: TemplateSectionProps) {
  const content = recognitionContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <Block id={section.key} label="Diferenciais" title={content.title}>
      <Rows
        items={content.items.map((item) => ({ title: item.title, body: item.detail }))}
        layout={chosenLayout(section.settings, ITEMS_LAYOUTS)}
      />
    </Block>
  );
}

function AboutSection({ section }: TemplateSectionProps) {
  const content = aboutContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && !content.image_url) return null;
  const layout = sectionLayout(section.settings, ABOUT_LAYOUTS, "foto-direita");
  const imageUrl = layout === "texto" ? "" : content.image_url;
  // Texto, foto larga e o resto do texto.
  if (layout === "texto-foto-texto" && imageUrl) {
    const [before, after] = splitAroundPhoto(content.body);
    return (
      <Block id={section.key} label="Sobre" title={content.title} alt>
        <div className="mn-about" data-layout={layout} data-has-image="true">
          {before ? <p className="minimalista-body">{before}</p> : null}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={content.title?.trim() || "Sobre o profissional"}
            className="mn-about-media"
            style={photoFocusStyle(section.settings)}
          />
          <div>
            {after ? <p className="minimalista-body">{after}</p> : null}
            {content.credential ? (
              <p className="minimalista-muted mn-credential">{content.credential}</p>
            ) : null}
          </div>
        </div>
      </Block>
    );
  }
  return (
    <Block id={section.key} label="Sobre" title={content.title} alt>
      <div className="mn-about" data-layout={layout} data-has-image={imageUrl ? "true" : undefined}>
        <div>
          {content.body ? <p className="minimalista-body">{content.body}</p> : null}
          {content.credential ? (
            <p className="minimalista-muted mn-credential">{content.credential}</p>
          ) : null}
        </div>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={content.title?.trim() || "Sobre o profissional"}
            className="mn-about-media"
            style={photoFocusStyle(section.settings)}
          />
        ) : null}
      </div>
    </Block>
  );
}

function ApproachSection({ section }: TemplateSectionProps) {
  const content = approachContentSchema.parse(section.content ?? {});
  if (!content.title && content.pillars.length === 0) return null;
  return (
    <Block id={section.key} label="Abordagem" title={content.title}>
      <Rows items={content.pillars} layout={chosenLayout(section.settings, ITEMS_LAYOUTS)} />
    </Block>
  );
}

function ServicesSection({ section }: TemplateSectionProps) {
  const content = servicesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <Block id={section.key} label="Serviços" title={content.title} alt>
      <ul
        className="mn-cards site-lay"
        data-layout={sectionLayout(section.settings, SERVICES_LAYOUTS, "cartoes")}
        {...layAttrs(chosenLayout(section.settings, SERVICES_LAYOUTS) === "numerada" ? "numerada" : null)}
      >
        {content.items.map((item) => (
          <li key={`${item.title}-${item.body}`}>
            <p className="mn-row-title">{item.title}</p>
            {item.body ? <p className="mn-row-body">{item.body}</p> : null}
          </li>
        ))}
      </ul>
    </Block>
  );
}

function SpecialtiesSection({ section }: TemplateSectionProps) {
  const content = specialtiesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <Block id={section.key} label="Áreas de atuação" title={content.title}>
      <div className="minimalista-tags">
        {content.items.map((item) => (
          <span key={item} className="minimalista-tag">
            {item}
          </span>
        ))}
      </div>
    </Block>
  );
}

function HowItWorksSection({ section }: TemplateSectionProps) {
  const content = howItWorksContentSchema.parse(section.content ?? {});
  if (!content.title && content.steps.length === 0) return null;
  return (
    <Block id={section.key} label="Como funciona" title={content.title} alt>
      <ol className="mn-steps site-lay" {...layAttrs(chosenLayout(section.settings, STEPS_LAYOUTS))}>
        {content.steps.map((step, index) => (
          <li key={`${step.title}-${index}`}>
            <span className="mn-step-num">{index + 1}</span>
            <p className="mn-row-title">{step.title}</p>
            {step.body ? <p className="mn-row-body">{step.body}</p> : null}
          </li>
        ))}
      </ol>
    </Block>
  );
}

function LocationSection({ section }: TemplateSectionProps) {
  const content = locationContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && content.modes.length === 0) return null;
  return (
    <Block id={section.key} label="Atendimento" title={content.title}>
      {content.body ? <p className="minimalista-body">{content.body}</p> : null}
      {content.modes.length > 0 ? (
        <div className="minimalista-tags">
          {content.modes.map((mode) => (
            <span key={mode} className="minimalista-tag">
              {attendanceModeLabel(mode)}
            </span>
          ))}
        </div>
      ) : null}
    </Block>
  );
}

/** Para quem: o texto vira uma frase de destaque grande. */
function AudienceSection({ section }: TemplateSectionProps) {
  const content = audienceContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body) return null;
  return (
    <Block id={section.key} label={content.title || "Para quem"}>
      {content.body ? (
        <p className={`mn-statement${content.body.length > 220 ? " mn-statement-long" : ""}`}>
          {content.body}
        </p>
      ) : null}
    </Block>
  );
}

/** Contato: fechamento forte, em fundo escuro. */
function ContactSection({ section, document }: TemplateSectionProps) {
  const content = contactContentSchema.parse(section.content ?? {});
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const phone = formatPhoneDisplay(document.professional.whatsapp);
  const email = document.professional.email?.trim();
  const logoUrl = resolveDocumentTheme(document).logoUrl;
  return (
    <section id={section.key} className="mn-contact">
      <div className="mn-wrap mn-sec-grid">
        <div>
          <p className="mn-sec-label">Contato</p>
        </div>
        <div>
          <div className="minimalista-contact-head">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="" aria-hidden="true" className="minimalista-logo-mono" />
            ) : null}
          </div>
          <h2 className="mn-contact-title">{content.title.trim() || "Vamos conversar"}</h2>
          {content.city ? <p className="minimalista-muted mn-contact-city">{content.city}</p> : null}
          {content.note ? <p className="minimalista-body">{content.note}</p> : null}
          <div className="mn-actions">
            {whatsapp ? (
              <a href={whatsapp} className="mn-btn" target="_blank" rel="noreferrer">
                WhatsApp{phone ? ` · ${phone}` : ""}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="mn-link">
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
    <Block id={section.key} label="Formação" title={content.title}>
      <Rows items={content.items.map((item) => ({ title: item }))} />
    </Block>
  );
}

function FaqSection({ section }: TemplateSectionProps) {
  const content = faqContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <Block id={section.key} label="Perguntas frequentes" title={content.title}>
      <div
        className={`mn-faq${sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta" ? " site-faq-open" : ""}`}
      >
        {content.items.map((item) => (
          <details
            key={item.question}
            open={sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta" || undefined}
          >
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </Block>
  );
}

export const minimalistaSectionsCss = `
.mn-about {
  display: grid;
  gap: 2.5rem;
  align-items: start;
}
.mn-about-media {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--mn-radius-card, 0);
}
.mn-credential {
  margin: 1.5rem 0 0;
  padding-top: 1rem;
  border-top: 1px solid var(--mn-line);
  font-size: 0.88rem;
}
.mn-contact-city {
  margin: 1.25rem 0 0;
  font-size: 1.05rem;
}
@container site (min-width: 768px) {
  .mn-about[data-has-image="true"] { grid-template-columns: minmax(0, 1.3fr) minmax(0, 0.7fr); }
}
`;
