import Link from "next/link";
import type { ComponentType } from "react";

import { PortalPageHeader } from "@/components/portal";
import { InteractiveBetaMock } from "@/components/portal/beta-mock-interactive";
import {
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconClipboard,
  IconKanban,
  IconLock,
  IconMessageCircle,
  IconPresentation,
  IconUsers,
  IconWallet,
  type IconProps,
} from "@/components/portal/icons";
import {
  BETA_MODULES,
  type BetaModule,
  type BetaModuleSlug,
} from "@/lib/roadmap/beta-modules";

type PortalRoot = "/admin" | "/app";

const MODULE_META: Record<
  BetaModuleSlug,
  {
    icon: ComponentType<IconProps>;
    category: string;
    benefit: string;
    routeHint: string;
  }
> = {
  contatos: {
    icon: IconUsers,
    category: "Aquisição",
    benefit: "Zero perda de interessados vindos do site ou indicação",
    routeHint: "app.mindcare.com.br/contatos",
  },
  crm: {
    icon: IconKanban,
    category: "Conversão",
    benefit: "Acompanhamento visual até a confirmação da 1ª sessão",
    routeHint: "app.mindcare.com.br/crm",
  },
  agendamento: {
    icon: IconCalendar,
    category: "Rotina clínica",
    benefit: "Menos faltas com confirmação prévia e grade online",
    routeHint: "app.mindcare.com.br/agenda",
  },
  whatsapp: {
    icon: IconMessageCircle,
    category: "Automação",
    benefit: "Economia de horas semanais em lembretes e acolhimento",
    routeHint: "app.mindcare.com.br/whatsapp",
  },
  financeiro: {
    icon: IconWallet,
    category: "Gestão",
    benefit: "Previsibilidade de receita, pacotes e recibos organizados",
    routeHint: "app.mindcare.com.br/financeiro",
  },
  clinicas: {
    icon: IconBuilding,
    category: "Escala",
    benefit: "Gestão multi-profissional, salas físicas e repasses",
    routeHint: "app.mindcare.com.br/clinica",
  },
  prontuario: {
    icon: IconClipboard,
    category: "Sigilo clínico",
    benefit: "Evoluções protegidas com foco em LGPD e normas do CFP",
    routeHint: "app.mindcare.com.br/prontuario",
  },
};

export function BetaModulesHub({ root }: { root: PortalRoot }) {
  return (
    <main className="beta-wide-shell">
      <PortalPageHeader
        kicker="Ecossistema MindCare · Roadmap"
        title={
          <>
            Central de módulos{" "}
            <em style={{ fontStyle: "italic", color: "var(--portal-gold)" }}>
              BETA
            </em>
          </>
        }
        lead="Explore as próximas fases da plataforma MindCare em telas interativas preenchidas com dados fictícios. Projetadas para demonstrar como o consultório evolui após o site no ar."
        actions={
          <Link href="/apresentacao" className="portal-btn portal-btn-ghost">
            <IconPresentation size={15} />
            <span>Apresentação comercial</span>
          </Link>
        }
      />

      <div className="beta-banner" role="note">
        <div className="beta-banner-left">
          <span className="beta-badge">Demonstração conceitual</span>
          <p>
            <strong>Dados fictícios para demonstração:</strong> todas as 7
            telas abaixo são prévias interativas do roadmap. Operações de
            gravação permanecem desabilitadas nesta fase.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--portal-muted)]">
          <IconLock size={13} />
          <span>Sem alteração de dados reais</span>
        </span>
      </div>

      <div className="mc-beta-hub-grid">
        {BETA_MODULES.map((mod) => {
          const meta = MODULE_META[mod.slug];
          const Icon = meta.icon;
          return (
            <article
              key={mod.slug}
              className={`mc-beta-card beta-theme beta-theme-${mod.slug}`}
            >
              <div className="pres-card-top">
                <div className="flex items-center gap-2.5">
                  <span className="mc-beta-card-icon">
                    <Icon size={19} />
                  </span>
                  <div className="grid">
                    <span className="text-[0.68rem] font-bold uppercase tracking-wider text-[var(--portal-muted)]">
                      {mod.phase} · {meta.category}
                    </span>
                    <span className="text-xs font-semibold text-[var(--mod-accent)]">
                      {mod.shortLabel}
                    </span>
                  </div>
                </div>
                <span className="beta-badge">{mod.badge}</span>
              </div>

              <div className="grid gap-1.5">
                <h2 className="pres-card-title">{mod.title}</h2>
                <p className="pres-card-summary">{mod.summary}</p>
              </div>

              <div className="rounded-lg border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] px-3 py-2 text-xs font-medium text-[var(--portal-ink-soft)]">
                <span className="font-bold text-[var(--mod-accent)]">
                  Valor clínico:{" "}
                </span>
                {meta.benefit}
              </div>

              <ul className="pres-list">
                {mod.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <div className="pres-card-footer">
                <Link
                  href={`${root}/beta/${mod.slug}`}
                  className="portal-btn portal-btn-primary portal-btn-sm w-full"
                >
                  <span>Abrir demonstração</span>
                  <IconArrowRight size={14} />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

export function BetaModulePreview({
  module,
  root,
}: {
  module: BetaModule;
  root: PortalRoot;
}) {
  const meta = MODULE_META[module.slug];
  const ActiveIcon = meta.icon;

  return (
    <main className="beta-wide-shell">
      <PortalPageHeader
        backHref={`${root}/beta`}
        backLabel="Todos os módulos BETA"
        kicker={`${module.phase} · ${meta.category} · Prévia BETA`}
        title={module.title}
        lead={module.summary}
        actions={
          <Link href="/apresentacao" className="portal-btn portal-btn-ghost">
            <IconPresentation size={15} />
            <span>Apresentação</span>
          </Link>
        }
      />

      <div className="beta-banner" role="note">
        <div className="beta-banner-left">
          <span className="beta-badge">BETA</span>
          <p>
            <strong>Versão demonstrativa interativa:</strong> filtre, selecione
            registros e explore a interface com dados fictícios. Botões de
            criação e persistência ficam desabilitados nesta fase conceitual.
          </p>
        </div>
      </div>

      <nav className="beta-subnav" aria-label="Navegar entre módulos BETA">
        {BETA_MODULES.map((item) => {
          const ItemIcon = MODULE_META[item.slug].icon;
          const isActive = item.slug === module.slug;
          return (
            <Link
              key={item.slug}
              href={`${root}/beta/${item.slug}`}
              className="beta-subnav-link"
              data-active={isActive ? "true" : "false"}
            >
              <ItemIcon size={15} />
              <span>{item.shortLabel}</span>
              <span className="beta-badge beta-badge-sm">BETA</span>
            </Link>
          );
        })}
      </nav>

      <div className={`mc-demo-shell beta-theme beta-theme-${module.slug}`}>
        <div className="mc-demo-chrome">
          <div className="mc-demo-chrome-left">
            <div className="mc-demo-dots" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--portal-line)] bg-white px-2.5 py-1 text-xs font-medium text-[var(--portal-muted)]">
              <ActiveIcon size={13} className="text-[var(--mod-accent)]" />
              <span>{meta.routeHint}</span>
            </span>
          </div>
          <span className="beta-badge">Dados fictícios · Somente prévia</span>
        </div>

        <div className="mc-demo-body">
          <InteractiveBetaMock slug={module.slug} />
        </div>
      </div>
    </main>
  );
}
