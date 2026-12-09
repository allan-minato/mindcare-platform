"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";

import {
  IconArrowLeft,
  IconArrowRight,
  IconBookOpen,
  IconCalendar,
  IconCheckCircle,
  IconClipboard,
  IconGlobe,
  IconMessageCircle,
  IconSearch,
  IconSmartphone,
  IconUsers,
  IconWallet,
  type IconProps,
} from "@/components/portal/icons";
import { TEAM_EMAIL, TEAM_WHATSAPP_LABEL, teamEmailHref, teamWhatsappHref } from "@/lib/team/contact";
import "@/components/marketing/landing.css";

const LOGIN_PRO = "/login?as=profissional";
const LOGIN_TEAM = "/login?as=equipe";

const PANELS = ["Início", "Como funciona", "Modelos", "Recursos", "A seguir", "Entrar"] as const;

type TemplateStyle = "acolhedor" | "minimalista" | "premium" | "assinatura" | "revista";

const TEMPLATES: Array<{ key: TemplateStyle; name: string; text: string }> = [
  { key: "acolhedor", name: "Acolhedor", text: "Tons quentes e linguagem próxima." },
  { key: "minimalista", name: "Minimalista", text: "Limpo, direto e com muito respiro." },
  { key: "premium", name: "Premium", text: "Contraste escuro com detalhes dourados." },
  { key: "assinatura", name: "Assinatura", text: "A marca pessoal em primeiro plano." },
  { key: "revista", name: "Revista", text: "Editorial, para quem gosta de escrever." },
];

const STEPS = [
  { title: "Envie seus materiais", text: "Os documentos da mentoria (PDF ou Word): Dossiê de Marca, Mapa de Identidade e Paciente Ideal." },
  { title: "Receba o rascunho", text: "A IA organiza tudo em seções do site. Nada vai ao ar sem você ver." },
  { title: "Ajuste com prévia", text: "Textos, modelo, cores e fotos, vendo o site no computador e no celular." },
  { title: "A equipe publica", text: "Você envia para publicação e o site entra no ar em até 2 dias úteis." },
];

const FEATURES: Array<{ icon: ComponentType<IconProps>; title: string; text: string }> = [
  { icon: IconSearch, title: "Aparece no Google", text: "Título, descrição e região prontos para quem busca na sua cidade." },
  { icon: IconMessageCircle, title: "Link bonito no WhatsApp", text: "Foto e título aparecem quando alguém compartilha o seu site." },
  { icon: IconBookOpen, title: "Blog", text: "Artigos para orientar pacientes e mostrar como você trabalha." },
  { icon: IconSmartphone, title: "Feito para o celular", text: "A maioria dos pacientes chega pelo celular. O site foi pensado para isso." },
  { icon: IconGlobe, title: "Endereço próprio", text: "Passo a passo guiado para usar seunome.com.br, no seu nome." },
  { icon: IconCheckCircle, title: "Publicação acompanhada", text: "A equipe MindCare confere cada site antes de ir ao ar." },
];

const NEXT_MODULES: Array<{ icon: ComponentType<IconProps>; title: string; text: string }> = [
  { icon: IconCalendar, title: "Agenda", text: "Horários e lembretes automáticos pelo WhatsApp." },
  { icon: IconUsers, title: "Pacientes", text: "Contatos e histórico de cada pessoa em um só lugar." },
  { icon: IconWallet, title: "Financeiro", text: "Sessões pagas, pendências e recibos em poucos cliques." },
  { icon: IconClipboard, title: "Prontuário", text: "Registros de atendimento organizados e protegidos." },
];

const ACCESS_MESSAGE = "Olá! Faço parte da mentoria e quero meu acesso ao portal MindCare.";

/** Miniatura de um modelo, desenhada só com CSS (sem imagens). */
function TemplateMini({ style, size = "card" }: { style: TemplateStyle; size?: "card" | "hero" }) {
  return (
    <div className="lp-mini" data-style={style} data-size={size} aria-hidden="true">
      <div className="lp-mini-top">
        <span className="lp-mini-logo" />
        <span className="lp-mini-links">
          <i />
          <i />
          <i />
        </span>
      </div>
      <div className="lp-mini-hero">
        <div className="lp-mini-copy">
          <span className="lp-mini-kicker" />
          <span className="lp-mini-title" />
          <span className="lp-mini-title lp-mini-title-short" />
          <span className="lp-mini-line" />
          <span className="lp-mini-line lp-mini-line-short" />
          <span className="lp-mini-btn" />
        </div>
        <span className="lp-mini-photo" />
      </div>
      <div className="lp-mini-cards">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

/**
 * Página inicial em painéis horizontais, numa única tela (sem rolagem
 * vertical). Navega por setas, pontos, teclado, roda do mouse e deslize.
 */
export function LandingPage() {
  const trackRef = useRef<HTMLDivElement>(null);
  const lockRef = useRef(0);
  const [active, setActive] = useState(0);
  const [heroTemplate, setHeroTemplate] = useState(0);

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const target = Math.max(0, Math.min(PANELS.length - 1, index));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: target * track.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }, []);

  // Painel ativo a partir da posição da faixa (vale para deslize, setas e teclado).
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => setActive(Math.round(track.scrollLeft / Math.max(track.clientWidth, 1)));
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  // Roda do mouse/trackpad na vertical vira troca de painel.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return; // gesto horizontal: deixa nativo
      // Painel com conteúdo maior que a tela (celular baixo): rola por dentro primeiro.
      const inner = (event.target as HTMLElement).closest<HTMLElement>(".lp-panel-inner");
      if (inner && inner.scrollHeight > inner.clientHeight + 2) {
        const atTop = inner.scrollTop <= 0;
        const atBottom = inner.scrollTop + inner.clientHeight >= inner.scrollHeight - 2;
        if ((event.deltaY > 0 && !atBottom) || (event.deltaY < 0 && !atTop)) return;
      }
      event.preventDefault();
      if (Math.abs(event.deltaY) < 8) return;
      const now = Date.now();
      if (now - lockRef.current < 750) return;
      lockRef.current = now;
      const current = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
      goTo(current + (event.deltaY > 0 ? 1 : -1));
    };
    track.addEventListener("wheel", onWheel, { passive: false });
    return () => track.removeEventListener("wheel", onWheel);
  }, [goTo]);

  // Teclado: setas, Page Up/Down, Home/End.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, select, [contenteditable='true']")) return;
      const next: Record<string, number> = {
        ArrowRight: active + 1,
        PageDown: active + 1,
        ArrowLeft: active - 1,
        PageUp: active - 1,
        Home: 0,
        End: PANELS.length - 1,
      };
      if (event.key in next) {
        event.preventDefault();
        goTo(next[event.key]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, goTo]);

  // Re-encaixa no painel atual quando a janela muda de tamanho.
  useEffect(() => {
    const onResize = () => {
      const track = trackRef.current;
      if (track) track.scrollTo({ left: active * track.clientWidth, behavior: "auto" });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [active]);

  // A ilustração da abertura alterna entre os modelos.
  useEffect(() => {
    if (active !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setHeroTemplate((value) => (value + 1) % TEMPLATES.length), 3200);
    return () => window.clearInterval(timer);
  }, [active]);

  const hero = TEMPLATES[heroTemplate];

  return (
    <div className="lp-root" data-panel={active}>
      <header className="lp-bar">
        <button type="button" className="lp-brand" onClick={() => goTo(0)} aria-label="MindCare, voltar ao início">
          Mind<em>Care</em>
        </button>
        <nav className="lp-tabs" aria-label="Seções">
          {PANELS.map((label, index) => (
            <button
              key={label}
              type="button"
              className="lp-tab"
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              {label}
            </button>
          ))}
        </nav>
        <Link href={LOGIN_PRO} className="lp-btn lp-btn-light lp-bar-cta">
          Entrar no portal
        </Link>
      </header>

      <div className="lp-track" ref={trackRef} tabIndex={-1}>
        {/* 1. Início */}
        <section className="lp-panel" data-active={active === 0 ? "true" : undefined} aria-label="Início">
          <div className="lp-panel-inner lp-hero">
            <div className="lp-hero-copy">
              <p className="lp-eyebrow lp-in">Sites para psicólogos e psiquiatras</p>
              <h1 className="lp-hero-title lp-in lp-d1">
                Seu site profissional, <em>pronto a partir dos seus materiais.</em>
              </h1>
              <p className="lp-lead lp-in lp-d2">
                Você envia seus textos e apresentações. A MindCare monta o rascunho, você ajusta vendo ao vivo
                e a equipe coloca no ar.
              </p>
              <div className="lp-ctas lp-in lp-d3">
                <Link href={LOGIN_PRO} className="lp-btn lp-btn-light">
                  Entrar no portal <IconArrowRight size={16} />
                </Link>
                <button type="button" className="lp-btn lp-btn-ghost" onClick={() => goTo(1)}>
                  Ver como funciona
                </button>
              </div>
            </div>
            <div className="lp-hero-stage lp-in lp-d2">
              <div className="lp-device">
                <div className="lp-device-bar">
                  <span />
                  <span />
                  <span />
                  <em>seunome.com.br</em>
                </div>
                <div className="lp-device-screen" key={hero.key}>
                  <TemplateMini style={hero.key} size="hero" />
                </div>
              </div>
              <p className="lp-device-caption">
                Modelo <strong>{hero.name}</strong>
                <span className="lp-device-dots">
                  {TEMPLATES.map((template, index) => (
                    <i key={template.key} data-on={index === heroTemplate ? "true" : undefined} />
                  ))}
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* 2. Como funciona */}
        <section className="lp-panel" data-active={active === 1 ? "true" : undefined} aria-label="Como funciona">
          <div className="lp-panel-inner lp-stack">
            <p className="lp-eyebrow lp-in">Como funciona</p>
            <h2 className="lp-title lp-in lp-d1">Do seu material ao site no ar, em 4 passos.</h2>
            <ol className="lp-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className={`lp-step lp-in lp-d${index + 2}`}>
                  <span className="lp-step-num">0{index + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3. Modelos */}
        <section className="lp-panel" data-active={active === 2 ? "true" : undefined} aria-label="Modelos">
          <div className="lp-panel-inner lp-stack">
            <p className="lp-eyebrow lp-in">Modelos</p>
            <h2 className="lp-title lp-in lp-d1">Cinco estilos. Nenhum site igual ao outro.</h2>
            <p className="lp-lead lp-in lp-d2">
              Cada modelo se adapta às cores, fontes e fotos do profissional, e o portal avisa quando um texto
              ficou parecido com o de outro site.
            </p>
            <ul className="lp-templates">
              {TEMPLATES.map((template, index) => (
                <li key={template.key} className={`lp-template lp-in lp-d${index + 2}`}>
                  <TemplateMini style={template.key} />
                  <h3>{template.name}</h3>
                  <p>{template.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Recursos */}
        <section className="lp-panel" data-active={active === 3 ? "true" : undefined} aria-label="Recursos">
          <div className="lp-panel-inner lp-stack">
            <p className="lp-eyebrow lp-in">Recursos</p>
            <h2 className="lp-title lp-in lp-d1">Tudo o que o site de um consultório precisa.</h2>
            <ul className="lp-features">
              {FEATURES.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <li key={feature.title} className={`lp-feature lp-in lp-d${Math.min(index + 2, 7)}`}>
                    <span className="lp-feature-icon">
                      <Icon size={18} />
                    </span>
                    <h3>{feature.title}</h3>
                    <p>{feature.text}</p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 5. A seguir */}
        <section className="lp-panel" data-active={active === 4 ? "true" : undefined} aria-label="A seguir">
          <div className="lp-panel-inner lp-stack">
            <p className="lp-eyebrow lp-in">A seguir</p>
            <h2 className="lp-title lp-in lp-d1">
              Hoje, o site. <em className="lp-next-em">Amanhã, o consultório inteiro.</em>
            </h2>
            <p className="lp-lead lp-in lp-d2">
              Psicólogos e psiquiatras dividem a rotina entre várias ferramentas. A MindCare vai juntar tudo em um
              lugar só, com a sua marca.
            </p>
            <ul className="lp-features lp-next">
              {NEXT_MODULES.map((module, index) => {
                const Icon = module.icon;
                return (
                  <li key={module.title} className={`lp-feature lp-in lp-d${index + 3}`}>
                    <span className="lp-feature-icon lp-next-icon">
                      <Icon size={18} />
                    </span>
                    <h3>{module.title}</h3>
                    <p>{module.text}</p>
                    <span className="lp-next-chip">Em desenvolvimento</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
        {/* 6. Entrar */}
        <section className="lp-panel" data-active={active === 5 ? "true" : undefined} aria-label="Entrar">
          <div className="lp-panel-inner lp-close">
            <p className="lp-eyebrow lp-in">Portal do profissional</p>
            <h2 className="lp-title lp-close-title lp-in lp-d1">Já recebeu seu acesso?</h2>
            <p className="lp-lead lp-in lp-d2">
              Entre com o e-mail que recebeu da equipe MindCare e continue de onde parou.
            </p>
            <div className="lp-ctas lp-in lp-d3">
              <Link href={LOGIN_PRO} className="lp-btn lp-btn-light lp-btn-big">
                Entrar no portal <IconArrowRight size={17} />
              </Link>
            </div>
            <div className="lp-access lp-in lp-d4">
              <p className="lp-access-title">Faz parte da mentoria e ainda não tem acesso?</p>
              <p className="lp-access-text">
                O acesso é liberado pela equipe MindCare para cada participante da mentoria. Se o e-mail não chegou, fale com a
                gente:
              </p>
              <div className="lp-access-links">
                <a href={teamWhatsappHref(ACCESS_MESSAGE)} target="_blank" rel="noreferrer" className="lp-btn lp-btn-ghost">
                  <IconMessageCircle size={16} /> WhatsApp {TEAM_WHATSAPP_LABEL}
                </a>
                <a href={teamEmailHref("Acesso ao portal MindCare", ACCESS_MESSAGE)} className="lp-btn lp-btn-ghost">
                  {TEAM_EMAIL}
                </a>
              </div>
            </div>
            <div className="lp-close-links lp-in lp-d5">
              <Link href="/apresentacao">Apresentação</Link>
              <Link href={LOGIN_TEAM}>Acesso da equipe</Link>
            </div>
          </div>
        </section>
      </div>

      <footer className="lp-controls">
        <div className="lp-progress" role="tablist" aria-label="Painéis">
          {PANELS.map((label, index) => (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={index === active}
              aria-label={`${index + 1}. ${label}`}
              data-state={index < active ? "done" : index === active ? "current" : "todo"}
              onClick={() => goTo(index)}
            />
          ))}
          <span className="lp-count">
            {active + 1} / {PANELS.length}
          </span>
        </div>
        <div className="lp-arrows">
          <button
            type="button"
            className="lp-arrow"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Painel anterior"
          >
            <IconArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="lp-arrow lp-arrow-next"
            onClick={() => goTo(active + 1)}
            disabled={active === PANELS.length - 1}
            aria-label="Próximo painel"
          >
            {active === 0 ? <span>Começar</span> : null}
            <IconArrowRight size={18} />
          </button>
        </div>
      </footer>
    </div>
  );
}
