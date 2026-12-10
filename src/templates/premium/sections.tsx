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
  formatCouncil,
  formatPhoneDisplay,
  heroDefaults,
  homeSections,
  sectionHasNavContent,
  whatsappHref,
  type TemplateSectionProps,
} from "@/templates/shared";
import { heroPhotoSettings } from "@/lib/sites/blog-page";

export function renderPremiumSection(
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

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const featureIcons = [
  "M12 3l7 3v5c0 4.4-2.9 8.4-7 9.9C7.9 19.4 5 15.4 5 11V6l7-3z",
  "M5 4h10a2 2 0 012 2v13l-6-2-6 2V6a2 2 0 012-2zm0 0V3",
  "M12 21s7-5.2 7-11a7 7 0 10-14 0c0 5.8 7 11 7 11zm0-8.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z",
  "M4 7h10a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V9a2 2 0 012-2zm14 2l4-2v10l-4-2V9z",
];

/** Cabeçalho de seção: losango dourado, rótulo e título centralizados. */
function SectionHead({
  kicker,
  title,
  align = "center",
}: {
  kicker: string;
  title?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`pr-head pr-head-${align}`}>
      <span className="pr-ornament" aria-hidden="true">
        <i />
        <b />
        <i />
      </span>
      <p className="premium-kicker">{kicker}</p>
      {title ? <h2 className="premium-title">{title}</h2> : null}
    </div>
  );
}

function HeroSection({ section, document }: TemplateSectionProps) {
  const content = heroContentSchema.parse(section.content ?? {});
  const hero = heroDefaults(document, content.headline, content.support);
  const layout = sectionLayout(section.settings, HERO_LAYOUTS, "lado");
  const image = layout === "centro" ? "" : content.image_url || hero.photoUrl;
  const badges = content.badges.slice(0, 3);
  const council = formatCouncil(document.professional);
  const specialty = document.professional.specialty?.trim();
  const about = homeSections(document).find(
    (item) => item.module === "about" && sectionHasNavContent(item),
  );

  return (
    <section
      id={section.key}
      className="premium-hero"
      data-layout={layout}
      data-has-image={image ? "true" : undefined}
    >
      <div className="premium-wrap premium-hero-grid">
        <div className="premium-hero-copy">
          {specialty || council ? (
            <p className="pr-hero-kicker">{[specialty, council].filter(Boolean).join(" · ")}</p>
          ) : null}
          <h1 className="premium-hero-title">{hero.headline}</h1>
          {hero.support ? <p className="premium-lead premium-hero-support">{hero.support}</p> : null}
          <div className="pr-actions">
            {hero.whatsapp ? (
              <a href={hero.whatsapp} className="pr-btn" target="_blank" rel="noreferrer">
                Agendar consulta
              </a>
            ) : null}
            {about ? (
              <a href={`#${about.key}`} className="pr-btn pr-btn-ghost">
                Conheça o trabalho
              </a>
            ) : null}
          </div>
          {badges.length > 0 ? (
            <ul className="premium-hero-features">
              {badges.map((badge, index) => (
                <li key={badge} className="premium-hero-feature">
                  <svg
                    className="premium-hero-feature-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={featureIcons[index % featureIcons.length]} />
                  </svg>
                  <span>{badge}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="premium-hero-signoff">
            <p className="premium-hero-signature">{hero.name}</p>
          </div>
        </div>
        {image ? (
          <div className="premium-hero-media-wrap">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={hero.name} className="premium-hero-media" style={photoFocusStyle(heroPhotoSettings(section.settings, Boolean(content.image_url), document))} />
            {specialty ? (
              <div className="premium-hero-seal" aria-hidden="true">
                {specialty.length > 60 ? `${specialty.slice(0, 57)}…` : specialty}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Diferenciais: numerais romanos dourados. */
function RecognitionSection({ section }: TemplateSectionProps) {
  const content = recognitionContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap">
        <SectionHead kicker="Diferenciais" title={content.title} />
        <ul className="pr-numerals site-lay" {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}>
          {content.items.map((item, index) => (
            <li key={`${item.title}-${item.detail}`}>
              <span className="pr-numeral">{ROMAN[index] ?? index + 1}</span>
              <p className="pr-item-title">{item.title}</p>
              {item.detail ? <p className="pr-item-body">{item.detail}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Sobre: foto com moldura dourada deslocada e letra inicial grande. */
function AboutSection({ section }: TemplateSectionProps) {
  const content = aboutContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body && !content.image_url) return null;
  const layout = sectionLayout(section.settings, ABOUT_LAYOUTS, "foto-esquerda");
  const imageUrl = layout === "texto" ? "" : content.image_url;
  // Texto, foto larga e o resto do texto.
  if (layout === "texto-foto-texto" && imageUrl) {
    const [before, after] = splitAroundPhoto(content.body);
    return (
      <section id={section.key} className="premium-section">
        <div className="premium-wrap pr-about" data-layout={layout} data-has-image="true">
          <div>
            <SectionHead kicker="Sobre" title={content.title} align="left" />
            {before ? <p className="premium-body pr-dropcap">{before}</p> : null}
          </div>
          <figure className="pr-framed">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt={content.title?.trim() || "Sobre o profissional"} style={photoFocusStyle(section.settings)} />
          </figure>
          <div>
            {after ? <p className="premium-body">{after}</p> : null}
            {content.credential ? <p className="pr-credential">{content.credential}</p> : null}
          </div>
        </div>
      </section>
    );
  }
  return (
    <section id={section.key} className="premium-section">
      <div
        className="premium-wrap pr-about"
        data-layout={layout}
        data-has-image={imageUrl ? "true" : undefined}
      >
        {imageUrl ? (
          <figure className="pr-framed">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageUrl} alt={content.title?.trim() || "Sobre o profissional"} style={photoFocusStyle(section.settings)} />
          </figure>
        ) : null}
        <div>
          <SectionHead kicker="Sobre" title={content.title} align="left" />
          {content.body ? <p className="premium-body pr-dropcap">{content.body}</p> : null}
          {content.credential ? <p className="pr-credential">{content.credential}</p> : null}
        </div>
      </div>
    </section>
  );
}

/** Abordagem: colunas separadas por filetes, sem caixas. */
function ApproachSection({ section }: TemplateSectionProps) {
  const content = approachContentSchema.parse(section.content ?? {});
  if (!content.title && content.pillars.length === 0) return null;
  return (
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap">
        <SectionHead kicker="Abordagem" title={content.title} />
        <ol className="pr-columns site-lay" {...layAttrs(chosenLayout(section.settings, ITEMS_LAYOUTS))}>
          {content.pillars.map((item, index) => (
            <li key={`${item.title}-${index}`}>
              <span className="pr-numeral pr-numeral-sm">{ROMAN[index] ?? index + 1}</span>
              <p className="pr-item-title">{item.title}</p>
              {item.body ? <p className="pr-item-body">{item.body}</p> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Serviços: cartões com filete dourado no topo. */
function ServicesSection({ section }: TemplateSectionProps) {
  const content = servicesContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="premium-section">
      <div className="premium-wrap">
        <SectionHead kicker="Serviços" title={content.title} />
        <ul
          className="pr-cards site-lay"
          data-layout={sectionLayout(section.settings, SERVICES_LAYOUTS, "cartoes")}
          {...layAttrs(chosenLayout(section.settings, SERVICES_LAYOUTS) === "numerada" ? "numerada" : null)}
        >
          {content.items.map((item) => (
            <li key={`${item.title}-${item.body}`}>
              <p className="pr-item-title">{item.title}</p>
              {item.body ? <p className="pr-item-body">{item.body}</p> : null}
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
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap">
        <SectionHead kicker="Áreas de atuação" title={content.title} />
        <ul className="pr-diamonds">
          {content.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Como funciona: linha do tempo dourada. */
function HowItWorksSection({ section }: TemplateSectionProps) {
  const content = howItWorksContentSchema.parse(section.content ?? {});
  if (!content.title && content.steps.length === 0) return null;
  return (
    <section id={section.key} className="premium-section">
      <div className="premium-wrap">
        <SectionHead kicker="Como funciona" title={content.title} />
        <ol className="pr-timeline site-lay" {...layAttrs(chosenLayout(section.settings, STEPS_LAYOUTS))}>
          {content.steps.map((step, index) => (
            <li key={`${step.title}-${index}`}>
              <span className="pr-timeline-dot">{index + 1}</span>
              <p className="pr-item-title">{step.title}</p>
              {step.body ? <p className="pr-item-body">{step.body}</p> : null}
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
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap pr-narrow pr-center">
        <SectionHead kicker="Atendimento" title={content.title} />
        {content.body ? <p className="premium-body">{content.body}</p> : null}
        {content.modes.length > 0 ? (
          <div className="premium-tags">
            {content.modes.map((mode) => (
              <span key={mode} className="premium-tag">
                {attendanceModeLabel(mode)}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** Para quem: citação centralizada em itálico. */
function AudienceSection({ section }: TemplateSectionProps) {
  const content = audienceContentSchema.parse(section.content ?? {});
  if (!content.title && !content.body) return null;
  return (
    <section id={section.key} className="premium-section">
      <div className="premium-wrap pr-narrow pr-center">
        <SectionHead kicker={content.title || "Para quem"} />
        {content.body ? (
          <blockquote className={`pr-quote${content.body.length > 260 ? " pr-quote-long" : ""}`}>
            {content.body}
          </blockquote>
        ) : null}
      </div>
    </section>
  );
}

/** Contato: painel com brasão e botão dourado. */
function ContactSection({ section, document }: TemplateSectionProps) {
  const content = contactContentSchema.parse(section.content ?? {});
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const phone = formatPhoneDisplay(document.professional.whatsapp);
  const email = document.professional.email?.trim();
  const logoUrl = resolveDocumentTheme(document).logoUrl;
  return (
    <section id={section.key} className="premium-section pr-contact">
      <div className="premium-wrap">
        <div className="pr-contact-panel">
          {logoUrl ? (
            <div className="premium-crest premium-crest-center" aria-hidden="true">
              <span className="premium-crest-line" />
              <span className="premium-crest-plate">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={logoUrl} alt="" />
              </span>
              <span className="premium-crest-line" />
            </div>
          ) : (
            <span className="pr-ornament" aria-hidden="true">
              <i />
              <b />
              <i />
            </span>
          )}
          <p className="premium-kicker">Agende uma conversa</p>
          <h2 className="premium-title pr-contact-title">{content.title.trim() || "Contato"}</h2>
          {content.city ? <p className="premium-lead">{content.city}</p> : null}
          {content.note ? <p className="premium-body">{content.note}</p> : null}
          <div className="pr-actions pr-actions-center">
            {whatsapp ? (
              <a href={whatsapp} className="pr-btn" target="_blank" rel="noreferrer">
                WhatsApp{phone ? ` · ${phone}` : ""}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="pr-btn pr-btn-ghost">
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
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap pr-narrow">
        <SectionHead kicker="Formação" title={content.title} />
        <ul className="pr-diamonds pr-diamonds-list">
          {content.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function FaqSection({ section }: TemplateSectionProps) {
  const content = faqContentSchema.parse(section.content ?? {});
  if (!content.title && content.items.length === 0) return null;
  return (
    <section id={section.key} className="premium-section pr-alt">
      <div className="premium-wrap pr-narrow">
        <SectionHead kicker="Dúvidas" title={content.title} />
        <div
          className={`pr-faq${sectionLayout(section.settings, FAQ_LAYOUTS, "abre-fecha") === "aberta" ? " site-faq-open" : ""}`}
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
      </div>
    </section>
  );
}
