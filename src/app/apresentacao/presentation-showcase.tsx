"use client";

import Link from "next/link";
import { useState } from "react";

import {
  IconArrowRight,
  IconCheck,
  IconFileText,
  IconGlobe,
  IconLayers,
  IconLayout,
  IconLock,
  IconShield,
  IconSparkles,
} from "@/components/portal/icons";
import { BETA_MODULES, getBetaStatusLabel } from "@/lib/roadmap/beta-modules";

type TabId = "editor" | "ai" | "seo" | "beta";

const TABS: Array<{
  id: TabId;
  label: string;
  badge: string;
  badgeTone: "live" | "beta";
  url: string;
}> = [
  {
    id: "editor",
    label: "Editor ao vivo",
    badge: "No ar",
    badgeTone: "live",
    url: "app.mindcare.com.br/app/sites/helena-nogueira",
  },
  {
    id: "ai",
    label: "IA com 3 PDFs",
    badge: "No ar",
    badgeTone: "live",
    url: "app.mindcare.com.br/app/sites/helena-nogueira/ai",
  },
  {
    id: "seo",
    label: "SEO, Blog & Domínio",
    badge: "No ar",
    badgeTone: "live",
    url: "helenanogueira.psc.br",
  },
  {
    id: "beta",
    label: "Gestão do consultório",
    badge: "Roadmap",
    badgeTone: "beta",
    url: "app.mindcare.com.br/beta",
  },
];

export function PresentationShowcase({
  betaRoot = "/admin/beta",
}: {
  betaRoot?: string;
}) {
  const [activeTab, setActiveTab] = useState<TabId>("editor");
  const current = TABS.find((t) => t.id === activeTab) ?? TABS[0]!;

  return (
    <div className="deck-showcase" aria-label="Demonstração interativa do produto MindCare">
      <div className="deck-showcase-tabs" role="tablist" aria-label="Módulos da demonstração">
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className="deck-showcase-tab"
              data-active={isActive ? "true" : "false"}
            >
              <span>{tab.label}</span>
              <span
                className={
                  tab.badgeTone === "live"
                    ? "deck-tab-pill deck-tab-pill-live"
                    : "deck-tab-pill deck-tab-pill-beta"
                }
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      <div className="deck-frame">
        <div className="deck-frame-bar">
          <div className="deck-frame-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span className="deck-frame-url">
            <IconLock size={12} />
            <span>{current.url}</span>
          </span>
          <span className="deck-frame-tag">
            {current.badgeTone === "live"
              ? "Disponível hoje · Fase 1"
              : "Prévia conceitual · BETA"}
          </span>
        </div>

        <div className="deck-stage" role="tabpanel">
          {activeTab === "editor" && <EditorStage />}
          {activeTab === "ai" && <AiStage />}
          {activeTab === "seo" && <SeoStage />}
          {activeTab === "beta" && <BetaStage betaRoot={betaRoot} />}
        </div>
      </div>
    </div>
  );
}

function EditorStage() {
  return (
    <div className="deck-stage-grid">
      <div className="deck-stage-pane">
        <div className="deck-pane-head">
          <span className="deck-micro-label">
            <IconLayout size={13} /> Seções do site
          </span>
          <span className="portal-chip portal-chip-published">Publicado</span>
        </div>
        <div className="deck-mock-stack">
          {[
            { name: "Apresentação (Hero)", note: "Headline + foto + CTA WhatsApp", active: true },
            { name: "Sobre a profissional", note: "Formação, CRP e abordagem clínica", active: false },
            { name: "Especialidades e demandas", note: "4 cards editáveis + modalidade", active: false },
            { name: "Perguntas frequentes", note: "Duração, sigilo e primeira sessão", active: false },
          ].map((sec) => (
            <div
              key={sec.name}
              className={`deck-mini-item ${sec.active ? "deck-mini-active" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <strong>{sec.name}</strong>
                <span className="deck-mini-switch" aria-hidden="true" />
              </div>
              <span>{sec.note}</span>
            </div>
          ))}
        </div>
        <div className="deck-pane-foot">
          <span>Rascunho isolado da versão no ar</span>
          <span className="deck-mini-btn">Salvar rascunho</span>
        </div>
      </div>

      <div className="deck-stage-preview">
        <div className="deck-preview-browser">
          <div className="deck-preview-nav">
            <span className="font-serif text-sm font-medium text-[#161412]">
              Dra. Helena Nogueira
            </span>
            <span className="text-[0.7rem] text-[#6e675e]">
              Sobre · Abordagem · Blog · Contato
            </span>
          </div>
          <div className="deck-preview-hero">
            <div className="grid gap-2.5">
              <span className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#9c7a46]">
                Psicologia Clínica · CRP 06/142890
              </span>
              <h4 className="font-serif text-2xl font-medium leading-[1.15] text-[#161412]">
                Escuta acolhedora e baseada em evidências para o seu momento.
              </h4>
              <p className="text-xs leading-relaxed text-[#6e675e]">
                Atendimento online para todo o Brasil e presencial nos Jardins,
                São Paulo. Um espaço seguro para cuidar da ansiedade e das
                transições de vida.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="rounded-lg bg-[#1f5742] px-3 py-1.5 text-xs font-semibold text-white">
                  Agendar conversa inicial
                </span>
                <span className="rounded-lg border border-black/15 bg-white px-3 py-1.5 text-xs font-medium text-[#161412]">
                  Conhecer abordagem
                </span>
              </div>
            </div>
            <div className="deck-preview-portrait" aria-hidden="true">
              <span>Retrato editorial</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AiStage() {
  return (
    <div className="deck-stage-grid">
      <div className="deck-stage-pane">
        <div className="deck-pane-head">
          <span className="deck-micro-label">
            <IconSparkles size={13} /> Pipeline de 3 PDFs
          </span>
          <span className="portal-chip portal-chip-published">3/3 prontos</span>
        </div>
        <div className="deck-mock-stack">
          {[
            { num: "01", title: "Dossiê de Marca", detail: "Tom de voz, posicionamento e valores" },
            { num: "02", title: "Identidade Profissional", detail: "CRP, especialidades e formação clínica" },
            { num: "03", title: "Paciente Ideal", detail: "Dores, dúvidas frequentes e linguagem" },
          ].map((doc) => (
            <div key={doc.num} className="deck-mini-item deck-mini-active">
              <div className="flex items-center justify-between gap-2">
                <strong className="flex items-center gap-2">
                  <span className="text-xs text-[#9c7a46]">{doc.num}</span>
                  <span>{doc.title}</span>
                </strong>
                <span className="inline-flex items-center gap-1 text-[0.72rem] font-semibold text-[#1f5742]">
                  <IconCheck size={12} /> Extraído
                </span>
              </div>
              <span>{doc.detail}</span>
            </div>
          ))}
        </div>
        <div className="deck-pane-foot">
          <span className="inline-flex items-center gap-1.5">
            <IconShield size={13} /> A IA nunca sobrescreve sem autorização
          </span>
        </div>
      </div>

      <div className="deck-stage-preview">
        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="deck-micro-label">Revisão explícita de módulos</span>
            <span className="text-xs font-semibold text-[#1f5742]">
              6 módulos prontos para aplicar
            </span>
          </div>
          <div className="grid gap-2">
            {[
              { mod: "Hero e proposta de valor", checked: true, note: "Headline + subtítulo + CTA acolhedor" },
              { mod: "Sobre a psicóloga", checked: true, note: "Biografia ética respeitando dados do CRP" },
              { mod: "Serviços e modalidades", checked: true, note: "Online e presencial com clareza" },
              { mod: "Metadados de SEO", checked: true, note: "Título e descrição para busca local" },
              { mod: "Dados factuais do perfil", checked: false, note: "Protegido — desmarcado por padrão" },
            ].map((item) => (
              <div
                key={item.mod}
                className="flex items-center justify-between gap-3 rounded-xl border border-black/10 bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <strong className="block text-xs font-semibold text-[#161412]">
                    {item.mod}
                  </strong>
                  <span className="block text-[0.74rem] text-[#6e675e]">
                    {item.note}
                  </span>
                </div>
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                    item.checked
                      ? "bg-[#1f5742] text-white"
                      : "border border-black/20 bg-transparent text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SeoStage() {
  return (
    <div className="deck-stage-grid">
      <div className="deck-stage-pane">
        <div className="deck-pane-head">
          <span className="deck-micro-label">
            <IconGlobe size={13} /> Domínio e SEO técnico
          </span>
          <span className="portal-chip portal-chip-published">SSL Ativo</span>
        </div>

        <div className="rounded-xl border border-black/10 bg-white p-4 grid gap-1.5">
          <span className="text-[0.72rem] text-[#6e675e]">
            helenanogueira.psc.br › psicologia-clinica
          </span>
          <strong className="text-[0.98rem] font-semibold text-[#1a0dab]">
            Dra. Helena Nogueira · Psicóloga Clínica Online e em São Paulo
          </strong>
          <p className="text-xs leading-relaxed text-[#4d5156]">
            Psicoterapia baseada em evidências para ansiedade, estresse e
            transições de carreira. Atendimento acolhedor online e presencial.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-black/10 bg-white p-3">
            <span className="text-[0.7rem] font-bold uppercase tracking-wider text-[#6e675e]">
              Domínio próprio
            </span>
            <strong className="mt-1 block text-xs text-[#161412]">
              helenanogueira.psc.br
            </strong>
            <span className="text-[0.72rem] text-[#1f5742]">DNS verificado</span>
          </div>
          <div className="rounded-xl border border-black/10 bg-white p-3">
            <span className="text-[0.7rem] font-bold uppercase tracking-wider text-[#6e675e]">
              Velocidade
            </span>
            <strong className="mt-1 block text-xs text-[#161412]">
              Abre rápido no celular
            </strong>
            <span className="text-[0.72rem] text-[#6e675e]">Bom para o Google</span>
          </div>
        </div>
      </div>

      <div className="deck-stage-preview">
        <div className="grid gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="deck-micro-label">
              <IconFileText size={13} /> Blog editorial integrado
            </span>
            <span className="text-xs font-semibold text-[#6e675e]">
              3 artigos publicados
            </span>
          </div>
          <div className="grid gap-2.5">
            {[
              {
                title: "Como diferenciar cansaço de esgotamento emocional",
                meta: "Publicado · 5 min de leitura · SEO otimizado",
              },
              {
                title: "O que esperar da primeira sessão de psicoterapia",
                meta: "Publicado · 4 min de leitura · Alta conversão",
              },
              {
                title: "Limites saudáveis no trabalho remoto",
                meta: "Rascunho em revisão no portal",
              },
            ].map((post) => (
              <div
                key={post.title}
                className="rounded-xl border border-black/10 bg-white p-3.5"
              >
                <strong className="block text-sm font-semibold text-[#161412]">
                  {post.title}
                </strong>
                <span className="mt-1 block text-xs text-[#6e675e]">
                  {post.meta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function BetaStage({ betaRoot }: { betaRoot: string }) {
  return (
    <div className="grid gap-5 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="deck-micro-label">
            <IconLayers size={13} /> Próximas fases da plataforma
          </span>
          <h4 className="mt-1 font-serif text-xl font-medium text-[#161412]">
            A gestão do consultório em {BETA_MODULES.length} demonstrações guiadas
          </h4>
        </div>
        <Link href={betaRoot} className="portal-btn portal-btn-primary portal-btn-sm">
          <span>Abrir Central BETA</span>
          <IconArrowRight size={14} />
        </Link>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {BETA_MODULES.map((mod) => (
          <Link
            key={mod.slug}
            href={`${betaRoot}/${mod.slug}`}
            className="group flex flex-col gap-1.5 rounded-xl border border-black/10 bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#9c7a46]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[#6e675e]">
                {getBetaStatusLabel(mod)}
              </span>
              <span className="beta-badge beta-badge-sm">{mod.badge}</span>
            </div>
            <strong className="text-sm font-semibold text-[#161412] group-hover:text-[#1f5742]">
              {mod.shortLabel}
            </strong>
            <span className="line-clamp-2 text-xs text-[#6e675e]">
              {mod.summary}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
