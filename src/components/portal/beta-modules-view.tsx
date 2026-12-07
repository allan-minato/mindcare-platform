import Link from "next/link";
import type { ComponentType, CSSProperties } from "react";

import { PortalPageHeader } from "@/components/portal";
import { BetaCardArt } from "@/components/portal/beta-card-art";
import { BetaGuide } from "@/components/portal/beta-guide";
import { InteractiveBetaMock } from "@/components/portal/beta-mock-interactive";
import {
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconCheck,
  IconClipboard,
  IconClock,
  IconGlobe,
  IconKanban,
  IconLock,
  IconMessageCircle,
  IconPresentation,
  IconSmartphone,
  IconSparkles,
  IconUsers,
  IconWallet,
  type IconProps,
} from "@/components/portal/icons";
import { getBetaGuide, type BetaModuleGuide } from "@/lib/roadmap/beta-guides";
import {
  BETA_GROUPS,
  BETA_MODULES,
  getBetaStatusLabel,
  type BetaModule,
  type BetaModuleSlug,
} from "@/lib/roadmap/beta-modules";
import { teamEmailHref, teamWhatsappHref } from "@/lib/team/contact";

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
  "meu-dia": {
    icon: IconClock,
    category: "Rotina",
    benefit: "Começar o dia sabendo exatamente o que precisa de você",
    routeHint: "app.mindcare.com.br/hoje",
  },
  agendamento: {
    icon: IconCalendar,
    category: "Rotina",
    benefit: "Menos faltas com confirmação prévia e link para marcar",
    routeHint: "app.mindcare.com.br/agenda",
  },
  whatsapp: {
    icon: IconMessageCircle,
    category: "Rotina",
    benefit: "Lembretes e primeiras respostas saem sem você digitar",
    routeHint: "app.mindcare.com.br/whatsapp",
  },
  contatos: {
    icon: IconUsers,
    category: "Pacientes",
    benefit: "Nenhum interessado do site ou de indicação se perde",
    routeHint: "app.mindcare.com.br/pacientes",
  },
  crm: {
    icon: IconKanban,
    category: "Pacientes",
    benefit: "Acompanhamento visual até a confirmação da 1ª sessão",
    routeHint: "app.mindcare.com.br/funil",
  },
  "portal-paciente": {
    icon: IconSmartphone,
    category: "Pacientes",
    benefit: "O paciente resolve sozinho link, remarcação e recibos",
    routeHint: "helenanogueira.psc.br/paciente",
  },
  financeiro: {
    icon: IconWallet,
    category: "Gestão",
    benefit: "Receita previsível e recibos prontos para o Receita Saúde",
    routeHint: "app.mindcare.com.br/financeiro",
  },
  prontuario: {
    icon: IconClipboard,
    category: "Gestão",
    benefit: "Evoluções protegidas com foco em LGPD e orientações do CFP",
    routeHint: "app.mindcare.com.br/prontuario",
  },
  clinicas: {
    icon: IconBuilding,
    category: "Escala",
    benefit: "Vários profissionais, salas físicas e repasses no mesmo lugar",
    routeHint: "app.mindcare.com.br/clinica",
  },
};

export function BetaModulesHub({ root }: { root: PortalRoot }) {
  return (
    <main className="beta-wide-shell">
      <PortalPageHeader
        kicker="Ecossistema MindCare · O que vem por aí"
        title={
          <>
            Central de módulos{" "}
            <em style={{ fontStyle: "italic", color: "var(--portal-gold)" }}>
              BETA
            </em>
          </>
        }
        lead="Depois do site no ar, o MindCare passa a organizar o seu consultório: do primeiro contato ao recibo, num lugar só e com a sua marca. Explore cada etapa em telas interativas com dados fictícios."
        actions={
          <Link
            href={root === "/app" ? "/apresentacao?de=app" : "/apresentacao"}
            className="portal-btn portal-btn-ghost"
          >
            <IconPresentation size={15} />
            <span>Apresentação comercial</span>
          </Link>
        }
      />

      <BetaVision />

      <div className="beta-banner" role="note">
        <div className="beta-banner-left">
          <span className="beta-badge">Demonstração conceitual</span>
          <p>
            <strong>Dados fictícios para demonstração:</strong> as{" "}
            {BETA_MODULES.length} telas abaixo são prévias interativas, com
            tour guiado e balões explicando cada parte. Nada é gravado nesta
            fase.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--portal-muted)]">
          <IconLock size={13} />
          <span>Sem alteração de dados reais</span>
        </span>
      </div>

      {BETA_GROUPS.map((group) => {
        const modules = BETA_MODULES.filter((m) => m.group === group.id);
        if (modules.length === 0) return null;
        const headingId = `beta-group-${group.id}`;
        return (
          <section
            key={group.id}
            className="beta-hub-group"
            data-group={group.id}
            aria-labelledby={headingId}
          >
            <div className="beta-hub-group-head">
              <h2 id={headingId}>{group.title}</h2>
              <p>{group.lead}</p>
            </div>
            <div className="beta-card-grid">
              {modules.map((mod) => (
                <BetaHubCard key={mod.slug} mod={mod} root={root} />
              ))}
            </div>
          </section>
        );
      })}

      {root === "/app" ? <BetaInterest /> : null}
    </main>
  );
}

/**
 * "Quero usar isso": o profissional conta para a equipe qual módulo quer
 * primeiro. Só abre o WhatsApp/e-mail da equipe; nada é gravado (BETA é demonstração).
 */
function BetaInterest({ moduleTitle }: { moduleTitle?: string }) {
  const message = moduleTitle
    ? `Olá! Vi a demonstração de "${moduleTitle}" na Central BETA do MindCare e quero usar no meu consultório.`
    : "Olá! Vi a Central BETA do MindCare. O módulo que eu mais quero usar no meu consultório é: ";
  return (
    <section className="beta-interest" aria-labelledby="beta-interest-title">
      <span className="beta-interest-icon" aria-hidden="true">
        <IconMessageCircle size={18} />
      </span>
      <div className="beta-interest-copy">
        <h2 id="beta-interest-title">
          {moduleTitle ? "Quer usar isso no seu consultório?" : "Qual destes você quer primeiro?"}
        </h2>
        <p>
          Conte para a equipe MindCare. É assim que escolhemos o que construir antes.
        </p>
      </div>
      <div className="beta-interest-actions">
        <a
          href={teamWhatsappHref(message)}
          target="_blank"
          rel="noreferrer"
          className="portal-btn portal-btn-primary mc-press"
        >
          {moduleTitle ? "Quero usar isso" : "Contar pelo WhatsApp"}
        </a>
        <a
          href={teamEmailHref(
            moduleTitle ? `Interesse no módulo ${moduleTitle}` : "Interesse nos módulos BETA",
            message,
          )}
          className="portal-btn portal-btn-ghost"
        >
          Prefiro por e-mail
        </a>
      </div>
    </section>
  );
}

const SCATTERED_TOOLS = [
  { icon: IconGlobe, label: "um site de um lado" },
  { icon: IconSmartphone, label: "a agenda no celular" },
  { icon: IconWallet, label: "o financeiro numa planilha" },
  { icon: IconClipboard, label: "o prontuário em outro sistema" },
];

/** Visão do produto em destaque: de onde o profissional parte e para onde a MindCare vai. */
function BetaVision() {
  return (
    <section className="beta-vision" aria-labelledby="beta-vision-title">
      <div className="beta-vision-intro">
        <span className="beta-vision-kicker">
          <IconSparkles size={13} aria-hidden="true" />
          Nossa visão
        </span>
        <p className="beta-vision-lead">
          Psicólogos e psiquiatras hoje dividem a rotina entre várias ferramentas:
        </p>
        <ul className="beta-vision-tools">
          {SCATTERED_TOOLS.map((tool, index) => {
            const Icon = tool.icon;
            return (
              <li key={tool.label} style={{ "--tool-delay": `${index * 90}ms` } as CSSProperties}>
                <Icon size={14} aria-hidden="true" />
                {tool.label}
              </li>
            );
          })}
        </ul>
        <h2 id="beta-vision-title" className="beta-vision-title">
          A MindCare nasce para juntar tudo isso.
        </h2>
      </div>

      <ol className="beta-vision-steps">
        <li data-when="hoje">
          <span className="beta-vision-when">
            <IconCheck size={13} aria-hidden="true" />
            Hoje
          </span>
          <p>
            O profissional ganha um <strong>site profissional criado com inteligência artificial</strong>{" "}
            a partir da identidade de marca dele, revisado pela nossa equipe e publicado no próprio
            domínio.
          </p>
        </li>
        <li className="beta-vision-arrow" aria-hidden="true">
          <IconArrowRight size={18} />
        </li>
        <li data-when="amanha">
          <span className="beta-vision-when">
            <IconSparkles size={13} aria-hidden="true" />
            Amanhã
          </span>
          <p>
            O mesmo painel passa a <strong>organizar o consultório inteiro</strong>, do primeiro
            contato do paciente no site até o recibo.
          </p>
        </li>
      </ol>

      <p className="beta-vision-sign">
        Uma plataforma só, com a marca do profissional, feita para quem cuida de pessoas.
      </p>
    </section>
  );
}

function BetaHubCard({ mod, root }: { mod: BetaModule; root: PortalRoot }) {
  const meta = MODULE_META[mod.slug];
  const Icon = meta.icon;
  const guide = getBetaGuide(mod.slug);
  const titleId = `beta-card-${mod.slug}`;
  return (
    <article
      className={`beta-card beta-theme beta-theme-${mod.slug}`}
      aria-labelledby={titleId}
    >
      <div className="beta-card-art">
        <BetaCardArt slug={mod.slug} />
        <span className="beta-card-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="beta-card-phase">{getBetaStatusLabel(mod)}</span>
      </div>

      <div className="beta-card-body">
        <span className="beta-card-meta">{meta.category}</span>
        <h3 id={titleId} className="beta-card-title">
          {/* O link cobre o card inteiro (::after), mas o nome lido é só o título. */}
          <Link href={`${root}/beta/${mod.slug}`} className="beta-card-link">
            {mod.title}
          </Link>
        </h3>
        <p className="beta-card-summary">{mod.summary}</p>

        <ul className="beta-card-points">
          {mod.highlights.map((item) => (
            <li key={item}>
              <IconCheck size={13} aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="beta-card-foot">
          <span className="beta-card-saves">
            <IconClock size={13} aria-hidden="true" />
            <span>
              <strong>Poupa tempo</strong> {guide.timeSavedDetail}
            </span>
          </span>
          <span className="beta-card-cta" aria-hidden="true">
            <span>Ver demonstração</span>
            <IconArrowRight size={14} />
          </span>
        </div>
      </div>
    </article>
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
  const guide = getBetaGuide(module.slug);

  return (
    <main className="beta-wide-shell">
      <PortalPageHeader
        backHref={`${root}/beta`}
        backLabel="Todos os módulos BETA"
        kicker={`${meta.category} · ${module.group === "futuro" ? "Próxima fase" : "Prévia BETA"}`}
        title={module.title}
        lead={module.summary}
        actions={
          <Link
            href={root === "/app" ? "/apresentacao?de=app" : "/apresentacao"}
            className="portal-btn portal-btn-ghost"
          >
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
            registros e explore a interface com dados fictícios. Os números
            sobre a tela explicam cada parte. Botões de criação e gravação
            ficam desabilitados nesta fase conceitual.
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

      <BetaGuide
        slug={module.slug}
        moduleTitle={module.shortLabel}
        steps={guide.steps}
      >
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
      </BetaGuide>

      <BetaHowItHelps
        guide={guide}
        slug={module.slug}
        title={module.shortLabel}
      />

      {root === "/app" ? <BetaInterest moduleTitle={module.title} /> : null}
    </main>
  );
}

function BetaHowItHelps({
  guide,
  slug,
  title,
}: {
  guide: BetaModuleGuide;
  slug: BetaModuleSlug;
  title: string;
}) {
  const headingId = `beta-help-${slug}`;
  return (
    <section
      className={`beta-help beta-theme beta-theme-${slug}`}
      aria-labelledby={headingId}
    >
      <div className="beta-help-head">
        <div className="grid gap-1.5">
          <span className="beta-help-kicker">Como isso ajuda você</span>
          <h2 id={headingId} className="beta-help-title">
            {title} na rotina do consultório
          </h2>
          <p className="beta-help-lead">{guide.lead}</p>
        </div>
        <div className="beta-help-saved">
          <IconClock size={16} aria-hidden="true" />
          <div>
            <strong>Poupa tempo</strong>
            <span>{guide.timeSavedDetail}</span>
          </div>
        </div>
      </div>

      <ol className="beta-help-cases">
        {guide.routine.map((item) => (
          <li key={item.moment} className="beta-help-case">
            <span className="beta-help-moment">{item.moment}</span>
            <div className="beta-help-compare">
              <p className="beta-help-before">
                <span>Hoje</span>
                {item.before}
              </p>
              <p className="beta-help-after">
                <span>Com o módulo</span>
                {item.after}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <p className="beta-help-note">
        Exemplos ilustrativos, pensados a partir de rotinas comuns de
        psicólogos e psiquiatras em consultório.
      </p>
    </section>
  );
}
