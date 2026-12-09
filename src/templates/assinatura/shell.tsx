import { siteLayoutCss } from "@/templates/layouts-css";
import { DM_Sans, DM_Serif_Display } from "next/font/google";

import { resolveDocumentTheme } from "@/lib/sites/theme";
import { BrandMark } from "@/templates/assinatura/brand";
import { CurrentYear } from "@/templates/current-year";
import { scrollRevealCss } from "@/templates/scroll-reveal-css";
import {
  footerBrandBlurb,
  footerNavItems,
  formatCouncil,
  instagramHref,
  instagramLabel,
  previewBannerCss,
  professionalDisplayName,
  siteHref,
  siteNavItems,
  splitPrimaryNavItems,
  whatsappHref,
  type TemplateShellProps,
} from "@/templates/shared";
import { SiteMobileNav } from "@/templates/site-mobile-nav";
import { siteMobileNavCss } from "@/templates/site-mobile-nav-css";
import { SmoothAnchors } from "@/templates/smooth-anchors";
import { siteThemeCss } from "@/templates/theme-css";

const display = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-assinatura-display",
});

const body = DM_Sans({
  subsets: ["latin"],
  variable: "--font-assinatura-body",
});

/**
 * Modelo Assinatura: a marca do profissional como assinatura do site.
 * O logo (ou o monograma) aparece no menu, na abertura, nos divisores,
 * como marca d'água, no fechamento e no rodapé.
 */
export function AssinaturaShell({
  document,
  banner,
  basePath = "",
  children,
}: TemplateShellProps) {
  const name = professionalDisplayName(document.professional);
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const council = formatCouncil(document.professional);
  const specialty = document.professional.specialty?.trim();
  const navItems = siteNavItems(document, basePath);
  const { blog: blogItem, menuItems } = splitPrimaryNavItems(navItems);
  const footerNav = footerNavItems(document, basePath);
  const theme = resolveDocumentTheme(document);
  const logoOnly = Boolean(theme.logoUrl) && theme.logoDisplay === "logo";
  const instagram = instagramHref(document.professional.social_links);
  const instagramText = instagramLabel(document.professional.social_links);
  const email = document.professional.email?.trim();
  const role = [specialty, council].filter(Boolean).join(" · ");

  return (
    <div className={`${display.variable} ${body.variable} assinatura-root min-h-full`}>
      <style>{`${previewBannerCss}${scrollRevealCss}${siteMobileNavCss}${assinaturaCss}${siteLayoutCss}${siteThemeCss(document)}`}</style>
      <SmoothAnchors />
      {banner}

      <div className="as-top">
        <header className="as-header">
          <div className="as-wrap as-header-inner">
            <a href={siteHref("/", basePath)} className="as-brand">
              <BrandMark document={document} size="sm" decorative={!logoOnly} />
              {logoOnly ? null : (
                <span className="as-brand-text">
                  <span className="as-brand-name">{name}</span>
                  {role ? <span className="as-brand-role">{role}</span> : null}
                </span>
              )}
            </a>
            {navItems.length > 0 ? (
              <nav className="as-nav" aria-label="Seções">
                {navItems.map((item) => (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
            ) : null}
            <div className="as-header-actions">
              {whatsapp ? (
                <a href={whatsapp} className="as-btn as-btn-sm" target="_blank" rel="noreferrer">
                  Agendar
                </a>
              ) : null}
              <SiteMobileNav items={menuItems} />
            </div>
          </div>
        </header>
        {blogItem || whatsapp ? (
          <div className="as-mobile-bar" aria-label="Ações rápidas">
            <div className="as-wrap as-mobile-bar-inner">
              {blogItem ? (
                <a href={blogItem.href} className="as-mobile-bar-link">
                  Blog
                </a>
              ) : (
                <span />
              )}
              {whatsapp ? (
                <a href={whatsapp} className="as-btn as-btn-sm" target="_blank" rel="noreferrer">
                  Agendar
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <main>{children}</main>

      {/* Fechamento: a marca assina a página, como no fim de uma carta. */}
      <section className="as-signature" aria-label="Agendamento">
        <div className="as-wrap as-signature-inner">
          <BrandMark document={document} size="lg" decorative />
          <p className="as-signature-kicker">Vamos conversar?</p>
          <p className="as-signature-title">
            O primeiro passo pode ser uma mensagem.
          </p>
          <p className="as-signature-name">
            {name}
            {role ? <span> · {role}</span> : null}
          </p>
          {whatsapp ? (
            <a href={whatsapp} className="as-btn as-btn-light" target="_blank" rel="noreferrer">
              Agendar pelo WhatsApp
            </a>
          ) : null}
        </div>
      </section>

      <footer className="as-footer">
        <div className="as-wrap as-footer-grid">
          <div className="as-footer-brand">
            <BrandMark document={document} size="md" decorative={!logoOnly} />
            {logoOnly ? null : <p className="as-footer-name">{name}</p>}
            <p className="as-footer-blurb">{footerBrandBlurb(document.professional)}</p>
          </div>
          {footerNav.length > 0 ? (
            <nav className="as-footer-nav" aria-label="Rodapé">
              {footerNav.map((item) => (
                <a key={`${item.label}-${item.href}`} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          ) : null}
          <div className="as-footer-contact">
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            ) : null}
            {instagram && instagramText ? (
              <a href={instagram} target="_blank" rel="noreferrer">
                {instagramText}
              </a>
            ) : null}
            {email ? <a href={`mailto:${email}`}>{email}</a> : null}
          </div>
        </div>
        <div className="as-wrap as-footer-bottom">
          <span>
            © <CurrentYear /> {name}
            {council ? ` · ${council}` : ""}
          </span>
        </div>
      </footer>
    </div>
  );
}

const assinaturaCss = `
.assinatura-root {
  container-type: inline-size;
  container-name: site;
  --as-bg: #fbfaf8;
  --as-bg-rgb: 251 250 248;
  --as-surface: #f2efe9;
  --as-ink: #18181b;
  --as-muted: #5b5b63;
  --as-line: rgba(24, 24, 27, 0.1);
  --as-accent: #2f6b55;
  --as-accent-rgb: 47 107 85;
  --as-on-accent: #ffffff;
  --as-radius-btn: 999px;
  --as-radius-card: 24px;
  --as-radius-pill: 999px;
  --site-nav-bg: var(--as-bg);
  --site-nav-ink: var(--as-ink);
  --site-nav-muted: var(--as-muted);
  --site-nav-line: var(--as-line);
  --site-nav-accent: var(--as-accent);
  --site-nav-soft: rgb(var(--as-accent-rgb) / 0.08);
  background: var(--as-bg);
  color: var(--as-ink);
  font-family: var(--font-assinatura-body), "Segoe UI", sans-serif;
}
.assinatura-root a { color: inherit; }
.as-wrap {
  width: min(1120px, calc(100% - 2.5rem));
  margin-inline: auto;
}
.as-narrow {
  width: min(760px, calc(100% - 2.5rem));
  margin-inline: auto;
}

/* Marca: logo ou monograma */
.as-mark {
  display: block;
  flex: none;
}
.as-mark-logo {
  width: auto;
  object-fit: contain;
}
.as-mark-sm.as-mark-logo { height: 2.4rem; max-width: 8.5rem; }
.as-mark-md.as-mark-logo { height: 3.4rem; max-width: 11rem; }
.as-mark-lg.as-mark-logo { height: 5rem; max-width: 14rem; }
.as-mark-xl.as-mark-logo { height: 24rem; max-width: 24rem; }
.as-mark-monogram {
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  background: var(--as-accent);
  color: var(--as-on-accent);
  font-family: var(--font-assinatura-display), Georgia, serif;
  letter-spacing: 0.02em;
  line-height: 1;
}
.as-mark-sm.as-mark-monogram { width: 2.4rem; height: 2.4rem; font-size: 1rem; }
.as-mark-md.as-mark-monogram { width: 3.4rem; height: 3.4rem; font-size: 1.35rem; }
.as-mark-lg.as-mark-monogram { width: 5rem; height: 5rem; font-size: 2rem; }
.as-mark-xl.as-mark-monogram { width: 24rem; height: 24rem; font-size: 10rem; }

/* Topo */
.as-top {
  position: sticky;
  top: 0;
  z-index: 20;
}
.as-header {
  background: rgb(var(--as-bg-rgb) / 0.92);
  backdrop-filter: saturate(160%) blur(14px);
  -webkit-backdrop-filter: saturate(160%) blur(14px);
  border-bottom: 1px solid var(--as-line);
  padding-top: var(--site-safe-top, env(safe-area-inset-top, 0px));
}
.as-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 4.6rem;
}
.as-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  min-width: 0;
}
.as-brand-text {
  display: grid;
  gap: 0.05rem;
  min-width: 0;
}
.as-brand-name {
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: 1.2rem;
  line-height: 1.1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.as-brand-role {
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  color: var(--as-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.as-nav {
  display: none;
  gap: 1.6rem;
}
.as-nav a {
  text-decoration: none;
  font-size: 0.92rem;
  color: var(--as-muted);
  transition: color 0.2s ease;
}
.as-nav a:hover { color: var(--as-accent); }
.as-header-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.as-header-actions > .as-btn { display: none; }
.as-mobile-bar {
  background: rgb(var(--as-bg-rgb) / 0.97);
  border-bottom: 1px solid var(--as-line);
}
.as-mobile-bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3rem;
}
.as-mobile-bar-link {
  text-decoration: none;
  font-weight: 600;
  font-size: 0.92rem;
}

/* Botões */
.as-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.85rem 1.5rem;
  border-radius: var(--as-radius-btn);
  background: var(--as-accent);
  color: var(--as-on-accent) !important;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.95rem;
  box-shadow: 0 10px 24px -14px rgb(var(--as-accent-rgb) / 0.9);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.as-btn:hover { transform: translateY(-2px); }
.as-btn-sm { padding: 0.5rem 1rem; font-size: 0.85rem; }
.as-btn-ghost {
  background: transparent;
  color: var(--as-ink) !important;
  box-shadow: inset 0 0 0 1.5px var(--as-line);
}
.as-btn-light {
  background: #ffffff;
  color: var(--as-accent) !important;
  box-shadow: none;
}

/* Divisor com a marca */
.as-divider {
  display: flex;
  align-items: center;
  gap: 1.1rem;
  width: min(520px, calc(100% - 2.5rem));
  margin: 0 auto;
  padding: 1rem 0;
  opacity: 0.85;
}
.as-divider-line {
  flex: 1;
  height: 1px;
  background: var(--as-line);
}
.as-divider .as-mark-sm.as-mark-logo { height: 1.8rem; opacity: 0.8; }
.as-divider .as-mark-sm.as-mark-monogram {
  width: 1.9rem;
  height: 1.9rem;
  font-size: 0.78rem;
  background: transparent;
  color: var(--as-accent);
  box-shadow: inset 0 0 0 1.5px rgb(var(--as-accent-rgb) / 0.5);
}

/* Marca d'água */
.as-watermark {
  position: absolute;
  right: -6rem;
  top: 50%;
  z-index: 0;
  transform: translateY(-50%) rotate(-8deg);
  opacity: 0.05;
  pointer-events: none;
  filter: grayscale(0.2);
}
.as-watermark .as-mark-monogram {
  background: transparent;
  color: var(--as-accent);
  box-shadow: inset 0 0 0 0.6rem var(--as-accent);
}

/* Seções */
.as-section {
  position: relative;
  padding: 5.5rem 0;
  overflow: hidden;
}
.as-section-alt { background: var(--as-surface); }
.as-section > * { position: relative; z-index: 1; }
.as-section > .as-watermark { position: absolute; z-index: 0; }
.as-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin: 0 0 1rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--as-accent);
}
.as-kicker::before {
  content: "";
  width: 1.6rem;
  height: 2px;
  border-radius: 2px;
  background: var(--as-accent);
}
.as-title {
  margin: 0;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: clamp(2rem, 4.2cqi, 3rem);
  line-height: 1.12;
  font-weight: 400;
  letter-spacing: -0.01em;
  max-width: 22ch;
}
.as-lead {
  margin: 1.25rem 0 0;
  font-size: 1.12rem;
  line-height: 1.7;
  color: var(--as-muted);
  max-width: 38rem;
}
.as-body {
  margin: 1.25rem 0 0;
  font-size: 1.04rem;
  line-height: 1.85;
  color: var(--as-muted);
  white-space: pre-wrap;
}
.as-card {
  position: relative;
  padding: 1.6rem;
  border-radius: var(--as-radius-card);
  background: #ffffff;
  border: 1px solid var(--as-line);
  box-shadow: 0 1px 2px rgba(24, 24, 27, 0.03), 0 16px 32px -24px rgba(24, 24, 27, 0.25);
}
.as-section-alt .as-card { background: var(--as-bg); }
.as-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.55rem;
}
.as-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.95rem;
  border-radius: var(--as-radius-pill);
  background: rgb(var(--as-accent-rgb) / 0.08);
  color: var(--as-ink);
  font-size: 0.9rem;
  font-weight: 500;
}

/* Fechamento com a marca */
.as-signature {
  position: relative;
  padding: 5rem 0;
  background: var(--as-accent);
  color: var(--as-on-accent);
  overflow: hidden;
}
.as-signature-inner {
  display: grid;
  justify-items: center;
  gap: 0.9rem;
  text-align: center;
}
.as-signature .as-mark-logo {
  padding: 0.9rem 1.2rem;
  border-radius: 20px;
  background: #ffffff;
  box-sizing: content-box;
}
.as-signature .as-mark-monogram {
  background: #ffffff;
  color: var(--as-accent);
}
.as-signature-kicker {
  margin: 0.4rem 0 0;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  opacity: 0.8;
}
.as-signature-title {
  margin: 0;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: clamp(1.9rem, 4cqi, 2.8rem);
  line-height: 1.15;
  max-width: 20ch;
}
.as-signature-name {
  margin: 0 0 0.6rem;
  font-size: 0.95rem;
  opacity: 0.85;
}

/* Rodapé */
.as-footer {
  padding: 3.5rem 0 1.5rem;
  background: var(--as-bg);
  border-top: 1px solid var(--as-line);
}
.as-footer-grid {
  display: grid;
  gap: 2rem;
}
.as-footer-brand {
  display: grid;
  gap: 0.6rem;
  justify-items: start;
  max-width: 24rem;
}
.as-footer-name {
  margin: 0;
  font-family: var(--font-assinatura-display), Georgia, serif;
  font-size: 1.3rem;
}
.as-footer-blurb {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--as-muted);
}
.as-footer-nav,
.as-footer-contact {
  display: grid;
  gap: 0.55rem;
  align-content: start;
}
.as-footer-nav a,
.as-footer-contact a {
  text-decoration: none;
  font-size: 0.92rem;
  color: var(--as-muted);
}
.as-footer-nav a:hover,
.as-footer-contact a:hover { color: var(--as-accent); }
.as-footer-bottom {
  margin-top: 2.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--as-line);
  font-size: 0.82rem;
  color: var(--as-muted);
}

@container site (min-width: 768px) {
  .as-nav { display: flex; }
  .as-header-actions > .as-btn { display: inline-flex; }
  .as-mobile-bar { display: none; }
  .site-mobile-nav { display: none; }
  .as-footer-grid { grid-template-columns: 1.4fr 1fr 1fr; }
}
@container site (max-width: 767px) {
  .as-section { padding: 4rem 0; }
  .as-mark-xl.as-mark-logo { height: 15rem; max-width: 15rem; }
  .as-mark-xl.as-mark-monogram { width: 15rem; height: 15rem; font-size: 6rem; }
  .as-watermark { right: -5rem; }
}

/* Tokens dos formatos de lista */
.assinatura-root { --lay-display: var(--font-assinatura-display), Georgia, serif; --lay-accent: var(--as-accent); --lay-on-accent: var(--as-on-accent); --lay-radius: var(--as-radius-card); }
`;
