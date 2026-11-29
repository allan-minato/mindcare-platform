import Link from "next/link";
import type { ComponentType } from "react";

import { PresentationShowcase } from "@/app/apresentacao/presentation-showcase";
import {
  IconArrowRight,
  IconBookOpen,
  IconBuilding,
  IconCalendar,
  IconCheckCircle,
  IconClipboard,
  IconGlobe,
  IconKanban,
  IconLayout,
  IconMessageCircle,
  IconShield,
  IconSparkles,
  IconUsers,
  IconWallet,
  type IconProps,
} from "@/components/portal/icons";
import {
  BETA_MODULES,
  DELIVERED_FEATURES,
  type BetaModuleSlug,
} from "@/lib/roadmap/beta-modules";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "3 PDFs estratégicos + IA ética",
    desc: "Dossiê de Marca, Identidade Profissional e Paciente Ideal alimentam a geração inicial — preservando a voz e os dados factuais do profissional.",
  },
  {
    step: "02",
    title: "Editor ao vivo com controle total",
    desc: "Rascunho isolado do site no ar, prévia desktop e mobile em tempo real, blog, SEO e domínio próprio publicados com segurança.",
  },
  {
    step: "03",
    title: "Escala natural para gestão clínica",
    desc: "A mesma plataforma evolui com o consultório: Contatos, CRM, Agendamento, WhatsApp, Financeiro, Clínicas e Prontuário.",
  },
];

const FLOW_STEPS = [
  { step: "01", label: "Site + IA + SEO", desc: "Posicionamento e atração qualificada", status: "No ar" },
  { step: "02", label: "Contatos", desc: "Captura e opt-in LGPD", status: "BETA" },
  { step: "03", label: "CRM", desc: "Funil visual até a 1ª sessão", status: "BETA" },
  { step: "04", label: "Agenda & WhatsApp", desc: "Confirmação e lembretes", status: "BETA" },
  { step: "05", label: "Financeiro", desc: "Pacotes, Pix e recibos", status: "BETA" },
  { step: "06", label: "Clínicas & Prontuário", desc: "Equipe, salas e sigilo CFP", status: "BETA" },
];

const FEATURE_ICONS: Record<string, ComponentType<IconProps>> = {
  "sites-multitenant": IconGlobe,
  "ia-3-pdfs": IconSparkles,
  "blog-seo-midia": IconBookOpen,
  "portais-acesso": IconLayout,
};

const BETA_ICONS: Record<BetaModuleSlug, ComponentType<IconProps>> = {
  contatos: IconUsers,
  crm: IconKanban,
  agendamento: IconCalendar,
  whatsapp: IconMessageCircle,
  financeiro: IconWallet,
  clinicas: IconBuilding,
  prontuario: IconClipboard,
};

export default function ApresentacaoPage() {
  return (
    <div className="deck">
      <header className="deck-nav">
        <div className="deck-container deck-nav-inner">
          <Link href="/apresentacao" className="deck-brand">
            <span className="portal-brand-mark">
              Mind<em>Care</em>
            </span>
            <span className="deck-brand-pill">Apresentação</span>
          </Link>

          <nav className="deck-links" aria-label="Seções da apresentação">
            <a href="#produto">Produto</a>
            <a href="#entregue">Disponível hoje</a>
            <a href="#roadmap">Roadmap BETA</a>
            <a href="#jornada">Jornada integrada</a>
          </nav>

          <div className="deck-nav-cta">
            <Link href="/admin" className="portal-btn portal-btn-ghost portal-btn-sm">
              Painel Admin
            </Link>
            <Link href="/app" className="portal-btn portal-btn-primary portal-btn-sm">
              Portal do Profissional
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section id="produto" className="deck-hero">
          <div className="deck-container">
            <div className="deck-hero-center">
              <div className="deck-pill">
                <span className="deck-pill-dot" aria-hidden="true" />
                <span>
                  Disponível hoje: Fase 1 em produção · +7 módulos BETA navegáveis
                </span>
              </div>

              <h1 className="deck-h1">
                Da presença digital de alto nível à{" "}
                <em>gestão completa</em> do consultório.
              </h1>

              <p className="deck-lead">
                A MindCare capacita psicólogos, psiquiatras e clínicas a
                lançarem sites editoriais com Inteligência Artificial em minutos
                — sobre uma arquitetura pronta para crescer até o prontuário.
              </p>

              <div className="deck-hero-actions">
                <Link href="/admin" className="portal-btn portal-btn-primary">
                  <span>Abrir Painel Admin</span>
                  <IconArrowRight size={15} />
                </Link>
                <Link href="/app" className="portal-btn portal-btn-ghost">
                  Portal do Profissional
                </Link>
                <Link href="/admin/beta" className="portal-btn portal-btn-soft">
                  Explorar módulos BETA
                </Link>
              </div>
            </div>

            {/* INTERACTIVE PRODUCT SHOWCASE */}
            <PresentationShowcase />

            {/* VALUE METRICS STRIP */}
            <div className="deck-proof-strip">
              <div>
                <strong>{DELIVERED_FEATURES.length} pilares</strong>
                <span>em produção hoje (Fase 1)</span>
              </div>
              <div>
                <strong>3 PDFs → 1 site</strong>
                <span>geração assistida com aprovação explícita</span>
              </div>
              <div>
                <strong>{BETA_MODULES.length} módulos BETA</strong>
                <span>demonstrações navegáveis do roadmap</span>
              </div>
              <div>
                <strong>2 painéis</strong>
                <span>Operação da agência + Portal do profissional</span>
              </div>
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}
        <section id="fluxo" className="deck-section deck-section-tinted">
          <div className="deck-container">
            <div className="deck-section-head">
              <span className="deck-kicker">Proposta de valor</span>
              <h2 className="deck-h2">
                Tecnologia pensada para a rotina real da saúde mental
              </h2>
              <p className="deck-sub">
                Sem interfaces frias ou engessadas: estética acolhedora, rigor
                técnico e controle editorial que respeita a ética profissional.
              </p>
            </div>

            <div className="deck-steps">
              {HOW_IT_WORKS.map((item) => (
                <article key={item.step} className="deck-step">
                  <span className="deck-step-num">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* BENTO GRID — DISPONÍVEL HOJE */}
        <section id="entregue" className="deck-section">
          <div className="deck-container">
            <div className="deck-section-head deck-section-head-row">
              <div>
                <span className="deck-kicker">Disponível hoje · Fase 1</span>
                <h2 className="deck-h2">
                  O que já está construído e operando
                </h2>
                <p className="deck-sub">
                  Funcionalidades reais em produção para onboarding ágil,
                  publicação com domínio próprio e autonomia do profissional.
                </p>
              </div>
              <span className="portal-chip portal-chip-published">
                <IconCheckCircle size={13} />
                <span>Em produção</span>
              </span>
            </div>

            <div className="deck-bento">
              {DELIVERED_FEATURES.map((feature, index) => {
                const Icon = FEATURE_ICONS[feature.id] ?? IconSparkles;
                return (
                  <article
                    key={feature.id}
                    className={`deck-bento-card ${
                      index === 0 || index === 3 ? "deck-bento-wide" : ""
                    }`}
                  >
                    <div className="deck-bento-top">
                      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--portal-muted)]">
                        <span className="inline-grid h-7 w-7 place-items-center rounded-lg bg-[var(--portal-sage-soft)] text-[var(--portal-sage)]">
                          <Icon size={15} />
                        </span>
                        <span>{feature.category}</span>
                      </span>
                      <span className="portal-chip portal-chip-published">
                        Disponível hoje
                      </span>
                    </div>
                    <h3>{feature.title}</h3>
                    <p>{feature.summary}</p>
                    <ul>
                      {feature.highlights.map((h) => (
                        <li key={h}>{h}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* DARK EDITORIAL BAND — ROADMAP BETA */}
        <section id="roadmap" className="deck-dark-band">
          <div className="deck-container">
            <div className="deck-section-head deck-section-head-row">
              <div>
                <span className="deck-kicker deck-kicker-dark">
                  Roadmap BETA · Demonstrações conceituais
                </span>
                <h2 className="deck-h2 deck-h2-dark">
                  O ecossistema futuro em <em>7 módulos</em>
                </h2>
                <p className="deck-sub deck-sub-dark">
                  Cada módulo abaixo é uma demonstração interativa com dados
                  fictícios para validar e apresentar a visão de produto — sem
                  prometer funcionalidade em produção antes do lançamento.
                </p>
              </div>
              <Link href="/admin/beta" className="deck-btn-light">
                <span>Abrir Central BETA</span>
                <IconArrowRight size={15} />
              </Link>
            </div>

            <div className="deck-dark-grid">
              {BETA_MODULES.map((mod) => {
                const Icon = BETA_ICONS[mod.slug];
                return (
                  <article key={mod.slug} className="deck-dark-card">
                    <div className="deck-bento-top">
                      <span className="inline-flex items-center gap-2">
                        <span className="inline-grid h-8 w-8 place-items-center rounded-lg bg-white/10 text-[#e5c99b]">
                          <Icon size={16} />
                        </span>
                        <span className="deck-phase-dark">{mod.phase}</span>
                      </span>
                      <span className="deck-beta-dark">
                        {mod.badge} · Conceito
                      </span>
                    </div>
                    <h3>{mod.title}</h3>
                    <p>{mod.summary}</p>
                    <ul>
                      {mod.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <div className="deck-dark-footer">
                      <Link
                        href={`/admin/beta/${mod.slug}`}
                        className="deck-link-dark"
                      >
                        <span>Explorar tela demonstrativa</span>
                        <IconArrowRight size={14} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* JORNADA INTEGRADA */}
        <section id="jornada" className="deck-section">
          <div className="deck-container">
            <div className="deck-section-head">
              <span className="deck-kicker">Arquitetura de crescimento</span>
              <h2 className="deck-h2">
                Uma jornada contínua, do primeiro clique à sessão clínica
              </h2>
              <p className="deck-sub">
                Enquanto o site atrai e educa o paciente hoje, cada próxima fase
                se encaixa na mesma base para eliminar planilhas e ferramentas
                fragmentadas.
              </p>
            </div>

            <ol className="deck-journey">
              {FLOW_STEPS.map((item) => (
                <li
                  key={item.step}
                  className={`deck-journey-step ${
                    item.status === "No ar" ? "deck-journey-live" : ""
                  }`}
                >
                  <div className="deck-journey-top">
                    <span className="deck-step-num">{item.step}</span>
                    <span
                      className={
                        item.status === "BETA"
                          ? "beta-badge beta-badge-sm"
                          : "portal-chip portal-chip-published"
                      }
                    >
                      {item.status === "No ar" ? "Disponível hoje" : "Roadmap BETA"}
                    </span>
                  </div>
                  <strong>{item.label}</strong>
                  <span>{item.desc}</span>
                </li>
              ))}
            </ol>

            {/* FINAL CTA */}
            <div className="deck-final-cta">
              <div>
                <span className="deck-kicker">Demonstração ao vivo</span>
                <h2 className="deck-h2">
                  Veja o MindCare funcionando na prática
                </h2>
                <p className="deck-sub">
                  Acesse o painel administrativo da operação, o portal de
                  autonomia do profissional ou navegue pelas 7 prévias BETA.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Link href="/admin" className="portal-btn portal-btn-primary">
                  <span>Painel Admin</span>
                  <IconArrowRight size={15} />
                </Link>
                <Link href="/app" className="portal-btn portal-btn-ghost">
                  Portal do Profissional
                </Link>
                <Link href="/admin/beta" className="portal-btn portal-btn-soft">
                  Central BETA
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="deck-footer">
        <div className="deck-container deck-footer-inner">
          <div className="flex items-center gap-3">
            <span className="portal-brand-mark">
              Mind<em>Care</em>
            </span>
            <span className="text-xs text-[var(--portal-muted)]">
              Plataforma de presença digital e evolução clínica
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[var(--portal-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <IconShield size={13} />
              <span>Fase 1 em produção · Módulos BETA são conceituais</span>
            </span>
            <Link href="/" className="hover:text-[var(--portal-ink)]">
              Início
            </Link>
            <Link href="/login" className="hover:text-[var(--portal-ink)]">
              Entrar
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
