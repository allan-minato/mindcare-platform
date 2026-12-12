"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";

import { signOut } from "@/app/login/actions";
import {
  IconArrowLeft,
  IconBookOpen,
  IconBuilding,
  IconCalendar,
  IconChevronDown,
  IconChevronRight,
  IconClipboard,
  IconClock,
  IconExternalLink,
  IconGlobe,
  IconHome,
  IconKanban,
  IconLogOut,
  IconMenu,
  IconMessageCircle,
  IconPlus,
  IconPresentation,
  IconSearch,
  IconShield,
  IconSmartphone,
  IconSparkles,
  IconUser,
  IconUsers,
  IconWallet,
  IconX,
  type IconProps,
} from "@/components/portal/icons";
import {
  SiteNavProvider,
  type SiteNavSummary,
  type SitePublishSummary,
} from "@/components/portal/site-nav-context";
import {
  SITE_AREA_META,
  resolveSiteArea,
  siteWorkspaceItems,
} from "@/components/portal/site-workspace-nav";
import { Toaster } from "@/components/portal/toast";
import { initialsFor } from "@/lib/sites/theme";
import {
  BETA_MODULES,
  getBetaStatusLabel,
  type BetaModuleSlug,
} from "@/lib/roadmap/beta-modules";

export type ShellNavItem = {
  href: string;
  label: string;
  icon: ComponentType<IconProps>;
  match: (pathname: string) => boolean;
  badge?: string;
  external?: boolean;
  /** Item em destaque (cartão com ícone cheio e uma linha de apoio). */
  featured?: boolean;
  hint?: string;
  /** Quantos itens esperam pela profissional nesta área (chip no menu). */
  count?: number;
  /** Item no estilo refinado do menu do profissional (ícone de traço com micro-animação). */
  refined?: boolean;
  /** O contador pede atenção agora (ex.: cobranças vencidas): fica em vermelho. */
  urgent?: boolean;
  /** Situação do site no item "Visão do site": no ar ou ainda em preparo. */
  siteState?: "live" | "preparing";
  /** Área que ainda não abriu: aparece no menu, mas não navega. */
  soon?: boolean;
};

export type ShellNavGroup = {
  label: string;
  badge?: string;
  items: ShellNavItem[];
  /**
   * Grupo secundário: mostra só o primeiro item e recolhe o resto atrás de
   * um botão "ver mais" (abre sozinho quando a página atual está nele).
   */
  collapsible?: boolean;
  /** Grupo todo recolhido: só o título aparece, e um clique mostra os itens. */
  minimized?: boolean;
};

export type ShellCommandItem = {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  href: string;
  icon: ComponentType<IconProps>;
  badge?: string;
};

type PortalShellProps = {
  mode: "admin" | "app";
  userName: string;
  userRoleLabel: string;
  navGroups: ShellNavGroup[];
  quickCommands?: ShellCommandItem[];
  /** Ações do botão "+ Novo" (só no portal do profissional). */
  newActions?: ShellCommandItem[];
  /** Atalhos da barra de abas do celular (só no portal do profissional). */
  tabBar?: ShellNavItem[];
  children: ReactNode;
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

const APP_SECTION_LABELS: Record<string, string> = {
  agenda: "Agenda",
  pacientes: "Pacientes",
  mensagens: "Mensagens",
  financeiro: "Financeiro",
  prontuario: "Prontuário",
  "meu-site": "Meu site",
  aplicativo: "App no celular",
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

function buildBreadcrumbs(
  pathname: string,
  mode: "admin" | "app",
): Array<{ label: string; href?: string }> {
  const rootHref = mode === "admin" ? "/admin" : "/app";
  const rootLabel = mode === "admin" ? "Admin" : "Início";

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length <= 1) {
    return mode === "app"
      ? [{ label: "Início" }]
      : [{ label: rootLabel }, { label: "Visão geral" }];
  }

  const crumbs: Array<{ label: string; href?: string }> = [
    { label: rootLabel, href: rootHref },
  ];

  const section = segments[1];
  if (section === "professionals") {
    crumbs.push({ label: "Profissionais", href: `${rootHref}/professionals` });
    if (segments[2] === "new") {
      crumbs.push({ label: "Novo profissional" });
    } else if (segments[2]) {
      crumbs.push({ label: "Cadastro" });
    }
    return crumbs;
  }

  if (section === "sites") {
    if (mode === "admin") {
      crumbs.push({ label: "Sites", href: "/admin/sites" });
    }
    if (segments[2] === "new") {
      crumbs.push({ label: "Novo site" });
    } else if (segments[2]) {
      const siteRoot = `${rootHref}/sites/${segments[2]}`;
      const sub = segments[3];
      if (!sub) {
        crumbs.push({ label: "Editor" });
      } else {
        crumbs.push({ label: "Editor", href: siteRoot });
        if (sub === "ai") {
          crumbs.push(
            segments[4]
              ? { label: "IA e documentos", href: `${siteRoot}?vista=ia` }
              : { label: "IA e documentos" },
          );
          if (segments[4]) crumbs.push({ label: "Revisar sugestões" });
        } else if (sub === "seo") {
          crumbs.push({ label: "Aparecer no Google" });
        } else if (sub === "blog") {
          crumbs.push(
            segments[4]
              ? { label: "Blog", href: `${siteRoot}/blog` }
              : { label: "Blog" },
          );
          if (segments[4] === "new") crumbs.push({ label: "Novo artigo" });
          else if (segments[4]) crumbs.push({ label: "Editar artigo" });
        } else if (sub === "domains") {
          crumbs.push({ label: "Domínios" });
        }
      }
    }
    return crumbs;
  }

  if (section === "team") {
    crumbs.push({ label: "Equipe" });
    return crumbs;
  }

  if (section === "profile") {
    crumbs.push({ label: "Meu perfil" });
    return crumbs;
  }

  const appSection = APP_SECTION_LABELS[section ?? ""];
  if (mode === "app" && appSection) {
    crumbs.push({ label: appSection });
    return crumbs;
  }

  if (section === "beta") {
    crumbs.push({ label: "Ecossistema BETA", href: `${rootHref}/beta` });
    if (segments[2]) {
      const mod = BETA_MODULES.find((m) => m.slug === segments[2]);
      crumbs.push({ label: mod?.shortLabel ?? segments[2] });
    }
    return crumbs;
  }

  return crumbs;
}

export function PortalShell({
  mode,
  userName,
  userRoleLabel,
  navGroups,
  quickCommands = [],
  newActions = [],
  tabBar = [],
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<string[]>([]);
  const [siteNav, setSiteNav] = useState<SiteNavSummary | null>(null);
  const siteNavValue = useMemo(
    () => ({ site: siteNav, setSite: setSiteNav }),
    [siteNav],
  );
  const activeSite =
    siteNav && pathname.startsWith(`${siteNav.basePath}/sites/${siteNav.id}`)
      ? siteNav
      : null;
  const [cmdOpen, setCmdOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const cmdInputRef = useRef<HTMLInputElement>(null);

  const rootHref = mode === "admin" ? "/admin" : "/app";
  const breadcrumbs = useMemo(() => {
    const crumbs = buildBreadcrumbs(pathname, mode);
    if (!activeSite) {
      return crumbs;
    }
    // Dentro de um site: "Sites / Nome do site / Área" — sem "Admin" e
    // com o nome real no lugar de "Editor".
    // No portal do profissional, "Início" continua como primeiro item.
    return crumbs
      .filter((_, index) => mode === "app" || index > 0)
      .map((crumb) =>
        crumb.label === "Editor" ? { ...crumb, label: activeSite.name } : crumb,
      );
  }, [pathname, mode, activeSite]);

  // Build full command palette list
  const allCommands = useMemo<ShellCommandItem[]>(() => {
    const navCmds: ShellCommandItem[] = navGroups.flatMap((group) =>
      group.items.filter((item) => !item.soon).map((item) => ({
        id: `nav-${item.href}`,
        group: group.label,
        label: item.label,
        href: item.href,
        icon: item.icon,
        badge: item.badge,
      })),
    );

    const betaCmds: ShellCommandItem[] = mode === "app" ? [] : BETA_MODULES.map((mod) => ({
      id: `beta-${mod.slug}`,
      group: "Demonstrações BETA",
      label: mod.title,
      subtitle: getBetaStatusLabel(mod),
      href: `${rootHref}/beta/${mod.slug}`,
      icon: BETA_ICONS[mod.slug],
      badge: "BETA",
    }));

    const seen = new Set<string>();
    const combined = [...newActions, ...quickCommands, ...navCmds, ...betaCmds];
    return combined.filter((item) => {
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    });
  }, [navGroups, quickCommands, newActions, rootHref, mode]);

  const filteredCommands = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return allCommands;
    return allCommands.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false),
    );
  }, [allCommands, cmdQuery]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCmdOpen((open) => !open);
        setCmdQuery("");
        setSelectedIdx(0);
      } else if (event.key === "Escape") {
        setCmdOpen(false);
        setDrawerOpen(false);
        setNewOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (cmdOpen) {
      window.setTimeout(() => cmdInputRef.current?.focus(), 20);
    }
  }, [cmdOpen]);

  function openPalette() {
    setCmdQuery("");
    setSelectedIdx(0);
    setCmdOpen(true);
  }

  function runCommand(href: string) {
    setCmdOpen(false);
    setDrawerOpen(false);
    router.push(href);
  }

  function handlePaletteKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (filteredCommands.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIdx((i) => (i + 1) % filteredCommands.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIdx(
        (i) => (i - 1 + filteredCommands.length) % filteredCommands.length,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = filteredCommands[selectedIdx] ?? filteredCommands[0];
      if (target) runCommand(target.href);
    }
  }

  // Ordem dos itens no menu: escalona a entrada animada dos ícones.
  let navIndex = 0;

  return (
    <SiteNavProvider value={siteNavValue}>
    <div className="mc-shell">
      <Toaster />
      {drawerOpen ? (
        <div
          className="mc-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className="mc-sidebar"
        data-mode={mode}
        data-open={drawerOpen ? "true" : "false"}
        aria-label="Navegação principal"
      >
        <div className="mc-sidebar-head">
          <Link
            href={rootHref}
            className="mc-brand"
            onClick={() => setDrawerOpen(false)}
          >
            <span className="mc-brand-glyph" aria-hidden="true">
              M
            </span>
            <span className="portal-brand-mark">
              Mind<em>Care</em>
            </span>
          </Link>
          <span className="mc-env-pill">
            {mode === "admin" ? "Admin" : "Portal"}
          </span>
          <button
            type="button"
            className="mc-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Fechar menu"
          >
            <IconX size={16} />
          </button>
        </div>

        <nav className="mc-sidebar-scroll">
          {activeSite ? (
            <SiteSidebarNav
              site={activeSite}
              pathname={pathname}
              onNavigate={() => setDrawerOpen(false)}
            />
          ) : null}
          {activeSite ? null : navGroups.map((group) => {
            const hiddenItems = group.minimized
              ? group.items
              : group.collapsible
                ? group.items.slice(1)
                : [];
            const groupOpen =
              !(group.collapsible || group.minimized) ||
              openGroups.includes(group.label) ||
              hiddenItems.some((item) => item.match(pathname));
            const visibleItems = groupOpen
              ? group.items
              : group.minimized
                ? []
                : group.items.slice(0, 1);
            const listId = `nav-group-${group.label
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")}`;
            return (
              <div
                key={group.label}
                className="mc-nav-group"
                data-collapsible={group.collapsible ? "true" : undefined}
              >
                {group.minimized ? (
                  <button
                    type="button"
                    className="mc-nav-group-label mc-nav-group-toggle"
                    aria-expanded={groupOpen}
                    aria-controls={listId}
                    onClick={() =>
                      setOpenGroups((current) =>
                        current.includes(group.label)
                          ? current.filter((label) => label !== group.label)
                          : [...current, group.label],
                      )
                    }
                  >
                    <span>{group.label}</span>
                    <span className="mc-nav-group-count">{group.items.length}</span>
                    <IconChevronDown size={12} />
                  </button>
                ) : (
                  <div className="mc-nav-group-label">
                    <span>{group.label}</span>
                    {group.badge ? (
                      <span className="beta-badge beta-badge-sm">{group.badge}</span>
                    ) : null}
                  </div>
                )}
                <div id={listId} className="mc-nav-group-items">
                  {visibleItems.map((item) => {
                    const Icon = item.icon;
                    const active = item.match(pathname);
                    navIndex += 1;
                    if (item.soon) {
                      return (
                        <span
                          key={item.href}
                          className="mc-nav-item"
                          data-soon="true"
                          data-refined={item.refined ? "true" : undefined}
                          style={item.refined ? ({ "--i": navIndex } as CSSProperties) : undefined}
                          aria-disabled="true"
                          title="Chega em breve"
                        >
                          <span className="mc-nav-ico" aria-hidden="true">
                            <Icon size={18} />
                          </span>
                          <span className="mc-nav-item-label">{item.label}</span>
                          <span className="mc-nav-soon">Em breve</span>
                        </span>
                      );
                    }
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={
                          item.featured
                            ? "mc-nav-item mc-nav-feature"
                            : "mc-nav-item"
                        }
                        data-active={active ? "true" : "false"}
                        data-refined={item.refined ? "true" : undefined}
                        data-site-state={item.siteState}
                        style={
                          item.refined ? ({ "--i": navIndex } as CSSProperties) : undefined
                        }
                        aria-current={active ? "page" : undefined}
                        onClick={() => setDrawerOpen(false)}
                      >
                        {item.featured ? (
                          <>
                            <span className="mc-nav-feature-icon" aria-hidden="true">
                              <Icon size={16} />
                            </span>
                            <span className="mc-nav-feature-text">
                              <span className="mc-nav-item-label">{item.label}</span>
                              {item.hint ? (
                                <span className="mc-nav-feature-hint">{item.hint}</span>
                              ) : null}
                            </span>
                            <IconChevronRight size={14} aria-hidden="true" />
                          </>
                        ) : item.refined ? (
                          <>
                            <span className="mc-nav-ico" aria-hidden="true">
                              <Icon size={18} />
                            </span>
                            <span className="mc-nav-item-label">{item.label}</span>
                          </>
                        ) : (
                          <>
                            <Icon size={17} />
                            <span className="mc-nav-item-label">{item.label}</span>
                          </>
                        )}
                        {item.badge ? (
                          <span className="beta-badge beta-badge-sm">
                            {item.badge}
                          </span>
                        ) : null}
                        {item.siteState === "preparing" ? (
                          <span className="mc-nav-site-state" data-state="preparing" title="Seu site ainda não está no ar">
                            <i aria-hidden="true" />
                            Em preparo
                          </span>
                        ) : item.siteState === "live" ? (
                          <span className="mc-nav-site-state" data-state="live" title="Seu site está no ar">
                            <i aria-hidden="true" />
                            <span className="sr-only">No ar</span>
                          </span>
                        ) : null}
                        {item.count ? (
                          <span
                            className="mc-nav-count"
                            data-urgent={item.urgent ? "true" : undefined}
                            aria-label={`${item.count} pendentes`}
                          >
                            {item.count}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
                {group.collapsible && hiddenItems.length > 0 ? (
                  <button
                    type="button"
                    className="mc-nav-toggle"
                    aria-expanded={groupOpen}
                    aria-controls={listId}
                    onClick={() =>
                      setOpenGroups((current) =>
                        current.includes(group.label)
                          ? current.filter((label) => label !== group.label)
                          : [...current, group.label],
                      )
                    }
                  >
                    <IconChevronDown size={14} />
                    <span>
                      {groupOpen
                        ? "Mostrar menos"
                        : `Ver ${hiddenItems.length} demonstrações`}
                    </span>
                  </button>
                ) : null}
              </div>
            );
          })}
        </nav>

        <div className="mc-sidebar-foot">
          <div className="mc-user-card">
            <span className="mc-user-avatar" aria-hidden="true">
              {getInitials(userName)}
            </span>
            <div className="mc-user-info">
              <span className="mc-user-name">{userName}</span>
              <span className="mc-user-role">{userRoleLabel}</span>
            </div>
          </div>
          <form action={signOut}>
            <button type="submit" className="mc-signout-btn">
              <IconLogOut size={15} />
              <span>Sair da conta</span>
            </button>
          </form>
        </div>
      </aside>

      <div className="mc-main-col">
        <header className="mc-topbar">
          <div className="mc-topbar-left">
            <button
              type="button"
              className="mc-menu-trigger"
              onClick={() => setDrawerOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={drawerOpen}
            >
              <IconMenu size={18} />
            </button>

            <nav className="mc-breadcrumbs" aria-label="Localização">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <span
                    key={`${crumb.label}-${index}`}
                    className="inline-flex min-w-0 items-center gap-1.5"
                  >
                    {index > 0 ? (
                      <IconChevronRight
                        size={14}
                        className="shrink-0 opacity-45"
                      />
                    ) : null}
                    {isLast || !crumb.href ? (
                      <span className="mc-breadcrumbs-current">
                        {crumb.label}
                      </span>
                    ) : (
                      <Link href={crumb.href}>{crumb.label}</Link>
                    )}
                  </span>
                );
              })}
            </nav>
          </div>

          <div className="mc-topbar-right">
            <button
              type="button"
              className="mc-cmd-trigger"
              onClick={openPalette}
              aria-label="Abrir busca rápida (Ctrl+K)"
            >
              <IconSearch size={14} />
              <span className="mc-cmd-trigger-text">Ir para…</span>
              <kbd className="mc-kbd">Ctrl K</kbd>
            </button>
            {mode === "app" && newActions.length > 0 ? (
              <div className="mc-new">
                <button
                  type="button"
                  className="portal-btn portal-btn-primary portal-btn-sm mc-new-btn"
                  aria-haspopup="menu"
                  aria-expanded={newOpen}
                  onClick={() => setNewOpen((open) => !open)}
                >
                  <IconPlus size={14} />
                  <span>Novo</span>
                </button>
                {newOpen ? (
                  <>
                    <div className="mc-new-backdrop" onClick={() => setNewOpen(false)} aria-hidden="true" />
                    <div className="mc-new-menu" role="menu">
                      {newActions.map((action) => {
                        const Icon = action.icon;
                        return (
                          <Link
                            key={action.id}
                            href={action.href}
                            role="menuitem"
                            className="mc-new-item"
                            onClick={() => setNewOpen(false)}
                          >
                            <span className="mc-new-icon" aria-hidden="true"><Icon size={15} /></span>
                            <span>
                              <strong>{action.label}</strong>
                              {action.subtitle ? <small>{action.subtitle}</small> : null}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
            {mode === "admin" ? (
              <Link
                href="/apresentacao"
                className="portal-btn portal-btn-ghost portal-btn-sm hidden sm:inline-flex"
              >
                <IconPresentation size={14} />
                <span>Apresentação</span>
              </Link>
            ) : null}
          </div>
        </header>

        {children}

        {mode === "app" && tabBar.length > 0 ? (
          <nav className="mc-tabbar" aria-label="Atalhos">
            {tabBar.map((item) => {
              const Icon = item.icon;
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="mc-tab"
                  data-active={active ? "true" : "false"}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="mc-tab-icon">
                    <Icon size={19} />
                    {item.count ? <b className="mc-nav-bubble mc-tab-bubble" aria-label={`${item.count} pendentes`}>{item.count}</b> : null}
                  </span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button type="button" className="mc-tab" onClick={() => setDrawerOpen(true)}>
              <span className="mc-tab-icon"><IconMenu size={19} /></span>
              <span>Mais</span>
            </button>
          </nav>
        ) : null}
      </div>

      {cmdOpen ? (
        <div
          className="mc-cmdk-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Navegação rápida"
          onClick={() => setCmdOpen(false)}
        >
          <div
            className="mc-cmdk-dialog"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mc-cmdk-input-row">
              <IconSearch size={17} />
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(event) => {
                  setCmdQuery(event.target.value);
                  setSelectedIdx(0);
                }}
                onKeyDown={handlePaletteKeyDown}
                placeholder={mode === "app" ? "Buscar telas e ações..." : "Buscar páginas, ações ou módulos BETA..."}
                className="mc-cmdk-input"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="mc-icon-btn"
                aria-label="Fechar busca rápida"
              >
                <IconX size={14} />
              </button>
            </div>

            <div className="mc-cmdk-list">
              {filteredCommands.length === 0 ? (
                <div className="py-8 text-center text-sm text-[var(--portal-muted)]">
                  Nenhum destino encontrado para “{cmdQuery}”.
                </div>
              ) : (
                filteredCommands.map((cmd, index) => {
                  const Icon = cmd.icon;
                  const prevGroup =
                    index > 0 ? filteredCommands[index - 1]?.group : null;
                  const showGroup = cmd.group !== prevGroup;
                  return (
                    <div key={cmd.id}>
                      {showGroup ? (
                        <div className="mc-cmdk-group">{cmd.group}</div>
                      ) : null}
                      <button
                        type="button"
                        className="mc-cmdk-item"
                        data-selected={index === selectedIdx ? "true" : "false"}
                        onMouseEnter={() => setSelectedIdx(index)}
                        onClick={() => runCommand(cmd.href)}
                      >
                        <span className="mc-cmdk-item-left">
                          <Icon size={16} className="shrink-0 opacity-70" />
                          <span className="truncate">{cmd.label}</span>
                          {cmd.subtitle ? (
                            <span className="mc-cmdk-item-sub hidden sm:inline">
                              · {cmd.subtitle}
                            </span>
                          ) : null}
                        </span>
                        {cmd.badge ? (
                          <span className="beta-badge beta-badge-sm">
                            {cmd.badge}
                          </span>
                        ) : null}
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="mc-cmdk-footer">
              <span>Use ↑ ↓ para navegar · Enter para abrir</span>
              <span>Esc para fechar</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
    </SiteNavProvider>
  );
}

/** Menu lateral no contexto de um site: voltar, nome, status e áreas. */
function SiteSidebarNav({
  site,
  pathname,
  onNavigate,
}: {
  site: SiteNavSummary;
  pathname: string;
  onNavigate: () => void;
}) {
  const root = `${site.basePath}/sites/${site.id}`;
  const activeArea = resolveSiteArea(pathname, root);
  const items = siteWorkspaceItems(site.id, site.basePath, site.showDomains);
  // O blog é o que mais atrai gente nova: fica em destaque, fora da lista.
  const blogItem = items.find((item) => item.area === "blog");

  return (
    <div className="mc-site-nav">
      <Link href={site.backHref} className="mc-site-back" onClick={onNavigate}>
        <IconArrowLeft size={14} />
        <span>{site.backLabel}</span>
      </Link>

      <div
        className="mc-site-card"
        style={site.accent ? ({ "--site-accent": site.accent } as CSSProperties) : undefined}
      >
        <span className="mc-site-card-avatar" aria-hidden="true">
          {site.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={site.imageUrl} alt="" />
          ) : (
            initialsFor(site.name)
          )}
        </span>
        <span className="mc-site-card-text">
          <span className="mc-site-card-name" title={site.name}>
            {site.name}
          </span>
          {site.address ? (
            <span className="mc-site-card-address" title={site.address}>
              {site.address}
            </span>
          ) : null}
        </span>
        <span
          className="mc-site-card-status"
          data-live={site.isLive ? "true" : "false"}
          data-state={
            site.isLive
              ? "live"
              : site.publish && site.publish.state !== "draft" && site.publish.state !== "live"
                ? "team"
                : "draft"
          }
        >
          <span className={site.isLive ? "mc-site-card-dot mc-live-dot" : "mc-site-card-dot"} aria-hidden="true" />
          {site.isLive
            ? "No ar"
            : site.publish && site.publish.state !== "draft" && site.publish.state !== "live"
              ? "Com a equipe"
              : "Rascunho"}
        </span>
      </div>

      {blogItem ? (
        <Link
          href={blogItem.href}
          className="mc-nav-item mc-nav-feature mc-site-blog-feature"
          data-active={activeArea === "blog" ? "true" : "false"}
          aria-current={activeArea === "blog" ? "page" : undefined}
          onClick={onNavigate}
        >
          <span className="mc-nav-feature-icon" aria-hidden="true">
            <IconBookOpen size={16} />
          </span>
          <span className="mc-nav-feature-text">
            <span className="mc-nav-item-label">Blog</span>
            <span className="mc-nav-feature-hint">Atrai novos pacientes</span>
          </span>
          <IconChevronRight size={14} aria-hidden="true" />
        </Link>
      ) : null}

      <div className="mc-nav-group">
        <div className="mc-nav-group-label">
          <span>Site</span>
        </div>
        <div className="mc-nav-group-items">
          {items.filter((item) => item.area !== "blog").map((item) => {
            const meta = SITE_AREA_META[item.area];
            const Icon = meta.icon;
            const active = item.area === activeArea;
            return (
              <Link
                key={item.area}
                href={item.href}
                className="mc-nav-item"
                data-active={active ? "true" : "false"}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
              >
                <Icon size={17} />
                <span className="mc-nav-item-label">{meta.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {site.showPreview === false ? null : (
        <div className="mc-nav-group">
          <a
            href={`/preview/${site.id}`}
            target="_blank"
            rel="noreferrer"
            className="mc-nav-item"
          >
            <IconExternalLink size={17} />
            <span className="mc-nav-item-label">Ver prévia do site</span>
          </a>
        </div>
      )}

      {site.publish ? (
        <SidebarPublishCard publish={site.publish} isLive={site.isLive} onNavigate={onNavigate} />
      ) : null}
    </div>
  );
}

const PUBLISH_STATE_TEXT: Record<string, { title: string; body: string; cta?: string }> = {
  pending: { title: "Pedido enviado", body: "A equipe MindCare publica em até 2 dias úteis.", cta: "Ver pedido" },
  in_progress: { title: "Equipe finalizando", body: "Estamos cuidando dos últimos detalhes.", cta: "Ver pedido" },
  awaiting_approval: { title: "Sua aprovação", body: "A equipe ajustou algumas coisas. Confira antes de ir ao ar.", cta: "Revisar e aprovar" },
  approved: { title: "Aprovado", body: "A equipe vai colocar o site no ar.", cta: "Ver pedido" },
  live: { title: "No ar e atualizado", body: "Mudou algo? O botão de envio volta a aparecer aqui." },
};

/**
 * "Enviar para publicação" sempre à vista no menu do site, com o progresso
 * dos itens essenciais. Quando tudo está pronto, o botão ganha destaque.
 */
function SidebarPublishCard({
  publish,
  isLive,
  onNavigate,
}: {
  publish: SitePublishSummary;
  isLive: boolean;
  onNavigate: () => void;
}) {
  if (publish.state !== "draft") {
    const text = PUBLISH_STATE_TEXT[publish.state];
    const needsMe = publish.state === "awaiting_approval";
    return (
      <div className="mc-publish-card" data-state={publish.state}>
        <p className="mc-publish-title">{text.title}</p>
        <p className="mc-publish-body">{text.body}</p>
        {text.cta ? (
          <Link
            href={publish.href}
            className={needsMe ? "mc-publish-btn" : "mc-publish-link"}
            data-ready={needsMe ? "true" : undefined}
            onClick={onNavigate}
          >
            {needsMe ? <span className="mc-publish-shine" aria-hidden="true" /> : null}
            <span>{text.cta}</span>
          </Link>
        ) : null}
      </div>
    );
  }

  const missing = publish.essentialsTotal - publish.essentialsDone;
  const ready = missing === 0;
  const progress = publish.essentialsTotal > 0 ? publish.essentialsDone / publish.essentialsTotal : 0;
  return (
    <div className="mc-publish-card" data-state="draft" data-ready={ready ? "true" : undefined}>
      <div className="mc-publish-head">
        <span
          className="mc-publish-ring"
          style={{ "--mc-publish-progress": `${Math.round(progress * 100)}%` } as CSSProperties}
          aria-hidden="true"
        >
          <span>
            {publish.essentialsDone}/{publish.essentialsTotal}
          </span>
        </span>
        <div>
          <p className="mc-publish-title">{isLive ? "Mudanças fora do ar" : "Publicar o site"}</p>
          <p className="mc-publish-body">
            {ready
              ? "Tudo pronto para ir ao ar!"
              : `Falta${missing > 1 ? "m" : ""} ${missing} ${missing > 1 ? "itens essenciais" : "item essencial"}:`}
          </p>
        </div>
      </div>
      {!ready && publish.missing.length > 0 ? (
        <ul className="mc-publish-missing">
          {publish.missing.slice(0, 3).map((item) => (
            <li key={item.key}>
              <Link href={item.href} onClick={onNavigate} title={`Resolver: ${item.label}`}>
                <span className="mc-publish-missing-dot" aria-hidden="true" />
                <span className="mc-publish-missing-label">{item.label}</span>
                <span className="mc-publish-missing-go" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
          {publish.missing.length > 3 ? (
            <li className="mc-publish-missing-more">e mais {publish.missing.length - 3} no checklist</li>
          ) : null}
        </ul>
      ) : null}
      <Link
        href={publish.href}
        className="mc-publish-btn"
        data-ready={ready ? "true" : undefined}
        onClick={onNavigate}
      >
        {ready ? <span className="mc-publish-shine" aria-hidden="true" /> : null}
        <span>Enviar para publicação</span>
      </Link>
    </div>
  );
}

export function buildAdminNavGroups(canManageTeam: boolean): ShellNavGroup[] {
  return [
    {
      label: "Operação",
      items: [
        {
          href: "/admin",
          label: "Visão geral",
          icon: IconHome,
          match: (p) => p === "/admin" || p === "/admin/",
        },
        {
          href: "/admin/professionals",
          label: "Profissionais",
          icon: IconUsers,
          match: (p) => p.startsWith("/admin/professionals"),
        },
        {
          href: "/admin/sites",
          label: "Sites",
          icon: IconGlobe,
          match: (p) => p.startsWith("/admin/sites"),
        },
        ...(canManageTeam
          ? [
              {
                href: "/admin/team",
                label: "Equipe",
                icon: IconShield,
                match: (p: string) => p.startsWith("/admin/team"),
              },
            ]
          : []),
      ],
    },
    {
      label: "Comercial",
      items: [
        {
          href: "/apresentacao",
          label: "Apresentação",
          icon: IconPresentation,
          match: (p) => p.startsWith("/apresentacao"),
        },
      ],
    },
    {
      label: "Ecossistema futuro",
      badge: "BETA",
      // Só a Central: ela já lista os módulos e, dentro de cada um, as abas
      // do topo trocam de módulo. O item fica ativo em qualquer módulo.
      items: [
        {
          href: "/admin/beta",
          label: "Gestão do consultório",
          hint: `${BETA_MODULES.length} prévias interativas`,
          icon: IconSparkles,
          featured: true,
          match: (p) => p === "/admin/beta" || p.startsWith("/admin/beta/"),
        },
      ],
    },
  ];
}

export function buildAdminQuickCommands(
  canWrite: boolean,
): ShellCommandItem[] {
  if (!canWrite) return [];
  return [
    {
      id: "quick-new-pro",
      group: "Ações rápidas",
      label: "Cadastrar profissional",
      subtitle: "Novo cliente na plataforma",
      href: "/admin/professionals/new",
      icon: IconPlus,
    },
    {
      id: "quick-new-site",
      group: "Ações rápidas",
      label: "Criar novo site",
      subtitle: "Escolher profissional e template",
      href: "/admin/sites/new",
      icon: IconPlus,
    },
  ];
}

/** Contadores de exemplo do modo demonstração da gestão. */
const isUnder = (base: string) => (p: string) => p === base || p.startsWith(`${base}/`);

/** `finPending`: pendências do financeiro (o mesmo número do cartão "Para resolver"). */
export function buildAppNavGroups(siteId?: string | null, siteLive = false, finPending = 0): ShellNavGroup[] {
  const siteRoot = siteId ? `/app/sites/${siteId}` : null;
  return [
    {
      label: "Consultório",
      items: [
        { href: "/app", label: "Início", icon: IconHome, refined: true, match: (p) => p === "/app" || p === "/app/" },
        { href: "/app/financeiro", label: "Financeiro", icon: IconWallet, refined: true, match: isUnder("/app/financeiro"), count: finPending, urgent: true },
      ],
    },
    {
      label: "Meu site",
      items: [
        { href: "/app/meu-site", label: "Visão do site", icon: IconGlobe, refined: true, siteState: siteLive ? "live" : "preparing", match: (p) => isUnder("/app/meu-site")(p) || (siteRoot ? p === siteRoot : false) },
        ...(siteRoot
          ? [
              { href: `${siteRoot}/blog`, label: "Blog", icon: IconBookOpen, refined: true, match: isUnder(`${siteRoot}/blog`) },
              { href: `${siteRoot}/seo`, label: "Aparecer no Google", icon: IconSearch, refined: true, match: isUnder(`${siteRoot}/seo`) },
            ]
          : []),
      ],
    },
    {
      label: "Em breve",
      minimized: true,
      items: [
        { href: "/app/agenda", label: "Agenda", icon: IconCalendar, refined: true, soon: true, match: () => false },
        { href: "/app/pacientes", label: "Pacientes", icon: IconUsers, refined: true, soon: true, match: () => false },
        { href: "/app/mensagens", label: "Mensagens", icon: IconMessageCircle, refined: true, soon: true, match: () => false },
        { href: "/app/prontuario", label: "Prontuário", icon: IconClipboard, refined: true, soon: true, match: () => false },
      ],
    },
    {
      label: "Conta",
      items: [
        { href: "/app/profile", label: "Meu perfil", icon: IconUser, refined: true, match: isUnder("/app/profile") },
        { href: "/app/aplicativo", label: "App no celular", icon: IconSmartphone, refined: true, badge: "Prévia", match: isUnder("/app/aplicativo") },
      ],
    },
  ];
}

/** Barra de abas do celular: as quatro telas mais usadas + "Mais". */
export function buildAppTabBar(siteId?: string | null, finPending = 0): ShellNavItem[] {
  const siteRoot = siteId ? `/app/sites/${siteId}` : null;
  return [
    { href: "/app", label: "Início", icon: IconHome, match: (p) => p === "/app" || p === "/app/" },
    { href: "/app/financeiro", label: "Financeiro", icon: IconWallet, match: isUnder("/app/financeiro"), count: finPending, urgent: true },
    { href: "/app/meu-site", label: "Meu site", icon: IconGlobe, match: (p) => isUnder("/app/meu-site")(p) || (siteRoot ? p === siteRoot || isUnder(`${siteRoot}/seo`)(p) : false) },
    siteRoot
      ? { href: `${siteRoot}/blog`, label: "Blog", icon: IconBookOpen, match: isUnder(`${siteRoot}/blog`) }
      : { href: "/app/profile", label: "Perfil", icon: IconUser, match: isUnder("/app/profile") },
  ];
}

/** O que dá para criar de qualquer tela (botão "+ Novo" e busca). */
export function buildAppNewActions(siteId?: string | null): ShellCommandItem[] {
  return [
    { id: "new-entry", group: "Criar", label: "Lançar receita ou despesa", subtitle: "No financeiro", href: "/app/financeiro?lancar=1", icon: IconWallet },
    ...(siteId
      ? [{ id: "new-post", group: "Criar", label: "Escrever artigo", subtitle: "No blog do site", href: `/app/sites/${siteId}/blog/new`, icon: IconBookOpen }]
      : []),
  ];
}
