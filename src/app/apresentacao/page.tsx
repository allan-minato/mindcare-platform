import Link from "next/link";
import type { ComponentType } from "react";

import { PresentationShowcase } from "@/app/apresentacao/presentation-showcase";
import {
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconCheckCircle,
  IconClipboard,
  IconClock,
  IconGlobe,
  IconKanban,
  IconLayers,
  IconLayout,
  IconLink,
  IconMessageCircle,
  IconShield,
  IconSmartphone,
  IconSparkles,
  IconUsers,
  IconWallet,
  type IconProps,
} from "@/components/portal/icons";
import {
  BETA_MODULES,
  getBetaStatusLabel,
  DELIVERED_FEATURES,
  type BetaModuleSlug,
} from "@/lib/roadmap/beta-modules";

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Nada se perde",
    desc: "Quem escreve pelo seu site entra na sua lista de pacientes e é acompanhado até a primeira sessão. Ninguém fica sem resposta e nada é digitado duas vezes.",
  },
  {
    step: "02",
    title: "A semana se organiza sozinha",
    desc: "Lembretes, confirmações, link da sala online e cobranças saem automaticamente. Você abre o MindCare e vê só o que precisa de você hoje.",
  },
  {
    step: "03",
    title: "Sua marca em tudo",
    desc: "O site nasce do seu posicionamento, com a sua voz. A página de agendamento, os lembretes, os recibos e o portal do paciente também levam a sua identidade.",
  },
];

const MENTOR_POINTS = [
  {
    step: "01",
    title: "Do documento ao site no ar",
    desc: "Dossiê de Marca, Mapa de Identidade e Ficha do Paciente Ideal geram o site de cada mentorado, com a voz dele e revisão antes de publicar.",
  },
  {
    step: "02",
    title: "A turma toda de uma vez",
    desc: "Dezenas de profissionais entram juntos, já configurados. Ninguém precisa montar site do zero nem contratar agência.",
  },
  {
    step: "03",
    title: "Resultado visível",
    desc: "A mentoria deixa de terminar no PDF: cada mentorado sai com presença publicada e, nas próximas etapas, com o consultório organizado.",
  },
];

const FLOW_STEPS = [
  { step: "01", label: "Site com a sua marca", desc: "Criado com IA a partir do seu posicionamento", status: "No ar" },
  { step: "02", label: "Pacientes e funil", desc: "Do primeiro contato à primeira sessão", status: "BETA" },
  { step: "03", label: "Agenda e WhatsApp", desc: "Link para marcar, confirmação e lembretes", status: "BETA" },
  { step: "04", label: "Meu dia e portal", desc: "Pendências do dia e paciente com autonomia", status: "BETA" },
  { step: "05", label: "Financeiro", desc: "Pix, recibos para o Receita Saúde e notas", status: "BETA" },
  { step: "06", label: "Prontuário", desc: "Evoluções com sigilo e trilha de acesso", status: "BETA" },
];

// Chaves iguais aos ids de DELIVERED_FEATURES (src/lib/roadmap/beta-modules.ts).
const FEATURE_ICONS: Record<string, ComponentType<IconProps>> = {
  "ia-documentos": IconSparkles,
  modelos: IconLayers,
  "editor-modulos": IconLayout,
  publicacao: IconClock,
  dominios: IconLink,
  "paineis-acesso": IconUsers,
};

// Esta página é aberta pelo painel admin, pelo site público e pelo portal do
// profissional (Central BETA, com ?de=app). Quem vem do portal não tem acesso
// ao /admin, então os links acompanham o painel de origem.
export const instant = false;

type PageProps = {
  searchParams: Promise<{ de?: string | string[] }>;
};

const BETA_ICONS: Record<BetaModuleSlug, ComponentType<IconProps>> = {
  "meu-dia": IconClock,
  "portal-paciente": IconSmartphone,
  contatos: IconUsers,
  crm: IconKanban,
  agendamento: IconCalendar,
  whatsapp: IconMessageCircle,
  financeiro: IconWallet,
  clinicas: IconBuilding,
  prontuario: IconClipboard,
};

export default async function ApresentacaoPage({ searchParams }: PageProps) {
  const { de } = await searchParams;
  const fromApp = de === "app";
  const betaRoot = fromApp ? "/app/beta" : "/admin/beta";
  const selfHref = fromApp ? "/apresentacao?de=app" : "/apresentacao";

  return (
    <div className="deck">
      <header className="deck-nav">
        <div className="deck-container deck-nav-inner">
          <Link href={selfHref} className="deck-brand">
            <span className="portal-brand-mark">
              Mind<em>Care</em>
            </span>
            <span className="deck-brand-pill">Apresentação</span>
          </Link>

          <nav className="deck-links" aria-label="Seções da apresentação">
            <a href="#produto">Produto</a>
            <a href="#entregue">Pronto hoje</a>
            <a href="#roadmap">A seguir</a>
            <a href="#mentorias">Para mentorias</a>
            <a href="#jornada">Jornada integrada</a>
          </nav>

          <div className="deck-nav-cta">
            {fromApp ? (
              <>
                <Link href={betaRoot} className="portal-btn portal-btn-ghost portal-btn-sm">
                  Central BETA
                </Link>
                <Link href="/app" className="portal-btn portal-btn-primary portal-btn-sm">
                  Voltar ao portal
                </Link>
              </>
            ) : (
              <>
                <Link href="/admin" className="portal-btn portal-btn-ghost portal-btn-sm">
                  Painel Admin
                </Link>
                <Link href="/app" className="portal-btn portal-btn-primary portal-btn-sm">
                  Portal do Profissional
                </Link>
              </>
            )}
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
                  Pronto hoje: site com IA e domínio próprio · A seguir: a
                  gestão do consultório
                </span>
              </div>

              <h1 className="deck-h1">
                Menos tempo organizando, <em>mais tempo atendendo</em>.
              </h1>

              <p className="deck-lead">
                Hoje o profissional ganha um site criado com IA a partir da
                própria marca, publicado no próprio domínio em até 2 dias úteis.
                Amanhã, o mesmo painel organiza o consultório inteiro, do
                primeiro contato do paciente no site até o recibo.
              </p>

              <div className="deck-hero-actions">
                {fromApp ? (
                  <>
                    <Link href={betaRoot} className="portal-btn portal-btn-primary">
                      <span>Explorar módulos BETA</span>
                      <IconArrowRight size={15} />
                    </Link>
                    <Link href="/app" className="portal-btn portal-btn-ghost">
                      Voltar ao portal
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/admin" className="portal-btn portal-btn-primary">
                      <span>Abrir Painel Admin</span>
                      <IconArrowRight size={15} />
                    </Link>
                    <Link href="/app" className="portal-btn portal-btn-ghost">
                      Portal do Profissional
                    </Link>
                    <Link href={betaRoot} className="portal-btn portal-btn-soft">
                      Explorar módulos BETA
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* INTERACTIVE PRODUCT SHOWCASE */}
            <PresentationShowcase betaRoot={betaRoot} />

            {/* VALUE METRICS STRIP */}
            <div className="deck-proof-strip">
              <div>
                <strong>3 PDFs → 1 site</strong>
                <span>com a voz do profissional e revisão antes de publicar</span>
              </div>
              <div>
                <strong>5 modelos</strong>
                <span>e nenhum site sai igual ao outro</span>
              </div>
              <div>
                <strong>Até 2 dias úteis</strong>
                <span>para o site estar no ar, no domínio próprio</span>
              </div>
              <div>
                <strong>{BETA_MODULES.length} módulos</strong>
                <span>da gestão do consultório já desenhados</span>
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
                Feito para a rotina real de quem atende em saúde mental
              </h2>
              <p className="deck-sub">
                Uma ferramenta só para o que hoje fica espalhado entre WhatsApp,
                planilha, agenda do celular e bloco de notas, com estética
                acolhedora e respeito à ética profissional.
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
                <span className="deck-kicker">Pronto hoje</span>
                <h2 className="deck-h2">
                  Do zero ao site no ar, com a marca do profissional
                </h2>
                <p className="deck-sub">
                  Tudo o que a turma da mentoria precisa para sair com presença
                  profissional publicada, no próprio domínio.
                </p>
              </div>
              <span className="portal-chip portal-chip-published">
                <IconCheckCircle size={13} />
                <span>Pronto</span>
              </span>
            </div>

            <div className="deck-bento">
              {DELIVERED_FEATURES.map((feature, index) => {
                const Icon = FEATURE_ICONS[feature.id] ?? IconSparkles;
                return (
                  <article
                    key={feature.id}
                    className={`deck-bento-card ${
                      index === 0 || index === 3 || index === 5 ? "deck-bento-wide" : ""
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
                        Pronto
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
                  Em construção · Demonstrações interativas
                </span>
                <h2 className="deck-h2 deck-h2-dark">
                  A gestão do consultório, <em>etapa por etapa</em>
                </h2>
                <p className="deck-sub deck-sub-dark">
                  Cada etapa abaixo é uma demonstração com dados fictícios e
                  tour guiado, para mostrar como a sua rotina vai ficar. Elas
                  ainda não estão em produção.
                </p>
              </div>
              <Link href={betaRoot} className="deck-btn-light">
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
                        <span className="deck-phase-dark">{getBetaStatusLabel(mod)}</span>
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
                        href={`${betaRoot}/${mod.slug}`}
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

        {/* PARA MENTORIAS */}
        <section id="mentorias" className="deck-section deck-section-tinted">
          <div className="deck-container">
            <div className="deck-section-head">
              <span className="deck-kicker">Para mentorias</span>
              <h2 className="deck-h2">
                Sua mentoria vira consultório no ar para cada mentorado
              </h2>
              <p className="deck-sub">
                Os documentos de posicionamento que você já produz na mentoria
                viram, para cada mentorado, um site com a marca dele e, em
                seguida, um consultório organizado.
              </p>
            </div>

            <div className="deck-steps">
              {MENTOR_POINTS.map((item) => (
                <article key={item.step} className="deck-step">
                  <span className="deck-step-num">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* JORNADA INTEGRADA */}
        <section id="jornada" className="deck-section">
          <div className="deck-container">
            <div className="deck-section-head">
              <span className="deck-kicker">Como o MindCare cresce com você</span>
              <h2 className="deck-h2">
                Do primeiro contato ao recibo, numa base só
              </h2>
              <p className="deck-sub">
                O site já está no ar e trazendo pessoas até você. Cada próxima
                etapa usa os mesmos dados, para você largar as planilhas e as
                ferramentas soltas.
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
                      {item.status === "No ar" ? "Disponível hoje" : "Em construção"}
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
                  {fromApp
                    ? `Volte ao seu portal ou explore as ${BETA_MODULES.length} prévias BETA, cada uma com tour guiado e balões explicando cada parte.`
                    : `Acesse o painel administrativo da operação, o portal de autonomia do profissional ou navegue pelas ${BETA_MODULES.length} prévias BETA.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {fromApp ? (
                  <>
                    <Link href={betaRoot} className="portal-btn portal-btn-primary">
                      <span>Central BETA</span>
                      <IconArrowRight size={15} />
                    </Link>
                    <Link href="/app" className="portal-btn portal-btn-ghost">
                      Voltar ao portal
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/admin" className="portal-btn portal-btn-primary">
                      <span>Painel Admin</span>
                      <IconArrowRight size={15} />
                    </Link>
                    <Link href="/app" className="portal-btn portal-btn-ghost">
                      Portal do Profissional
                    </Link>
                    <Link href={betaRoot} className="portal-btn portal-btn-soft">
                      Central BETA
                    </Link>
                  </>
                )}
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
              Uma plataforma só, com a marca do profissional
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[var(--portal-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <IconShield size={13} />
              <span>Site profissional pronto · Gestão do consultório em demonstração</span>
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
