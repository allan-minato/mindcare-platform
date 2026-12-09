import type { Metadata } from "next";
import Link from "next/link";

import { SitePipelineBoard } from "@/components/portal/site-pipeline-board";
import { PublicationQueue } from "@/components/portal/publication-queue";
import {
  PortalCard,
  PortalPage,
  PortalPageHeader,
  PortalSection,
  StatusChip,
} from "@/components/portal";
import {
  IconArrowRight,
  IconEdit,
  IconExternalLink,
  IconGlobe,
  IconLayers,
  IconPlus,
  IconPresentation,
  IconSparkles,
  IconUsers,
} from "@/components/portal/icons";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import { listProfessionals } from "@/lib/professionals/queries";
import {
  councilLabel,
  professionalStatusLabel,
} from "@/lib/professionals/schema";
import { buildSitePipeline } from "@/lib/sites/pipeline";
import { listOpenPublicationRequests } from "@/lib/sites/publication-request";
import { listSites } from "@/lib/sites/queries";
import { templateLabel, type TemplateKey } from "@/lib/templates/registry";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";

export const instant = false;

export const metadata: Metadata = {
  title: "Painel · MindCare",
};

function formatShortDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export default async function AdminPage() {
  const [admin, professionals, sites] = await Promise.all([
    requireAdminProfile(),
    listProfessionals(),
    listSites(),
  ]);

  const canWrite = hasMinRole(admin.role, "admin");
  const activeProfessionals = professionals.filter(
    (p) => p.status === "active",
  ).length;
  const archivedProfessionals = professionals.filter(
    (p) => p.status === "archived",
  ).length;

  const liveSites = sites.filter((site) => Boolean(site.live_publication_id));
  const draftSites = sites.filter((site) => !site.live_publication_id);
  const publishRate =
    sites.length > 0 ? Math.round((liveSites.length / sites.length) * 100) : 0;

  const recentSites = sites.slice(0, 4);
  const [pipeline, publicationRequests] = await Promise.all([
    buildSitePipeline(sites),
    listOpenPublicationRequests(),
  ]);
  const readyToPublish = pipeline.filter(
    (site) => site.stage === "publish",
  ).length;
  const inReview = pipeline.filter((site) => site.stage === "review").length;
  const recentProfessionals = [...professionals]
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .slice(0, 5);

  const templateCounts = sites.reduce<Partial<Record<TemplateKey, number>>>(
    (acc, site) => {
      acc[site.template_key] = (acc[site.template_key] ?? 0) + 1;
      return acc;
    },
    {},
  );
  const templateEntries = (
    Object.entries(templateCounts) as Array<[TemplateKey, number]>
  ).sort((a, b) => b[1] - a[1]);

  return (
    <PortalPage wide>
      <PortalPageHeader
        kicker="Operação MindCare"
        title="Visão geral"
        lead="Acompanhe profissionais cadastrados, sites em publicação e acesse rapidamente o fluxo editorial."
        actions={
          canWrite ? (
            <>
              <Link
                href="/admin/professionals/new"
                className="portal-btn portal-btn-ghost"
              >
                <IconPlus size={15} />
                <span>Novo profissional</span>
              </Link>
              <Link
                href="/admin/sites/new"
                className="portal-btn portal-btn-primary"
              >
                <IconPlus size={15} />
                <span>Criar site</span>
              </Link>
            </>
          ) : null
        }
      />

      {/* KPI Strip — 100% real data */}
      <section className="mc-kpi-grid" aria-label="Indicadores da operação">
        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Profissionais ativos</span>
            <span className="mc-kpi-icon mc-kpi-icon-sage">
              <IconUsers size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{activeProfessionals}</span>
          <span className="mc-kpi-foot">
            {professionals.length} no total
            {archivedProfessionals > 0
              ? ` · ${archivedProfessionals} arquivados`
              : ""}
          </span>
        </div>

        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Sites no ar</span>
            <span className="mc-kpi-icon mc-kpi-icon-sage">
              <IconGlobe size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{liveSites.length}</span>
          <div className="grid gap-1.5">
            <div className="mc-progress-track">
              <div
                className="mc-progress-fill"
                style={{ width: `${publishRate}%` }}
              />
            </div>
            <span className="mc-kpi-foot">
              {publishRate}% de {sites.length}{" "}
              {sites.length === 1 ? "site publicado" : "sites publicados"}
            </span>
          </div>
        </div>

        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Em rascunho</span>
            <span className="mc-kpi-icon mc-kpi-icon-gold">
              <IconEdit size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{draftSites.length}</span>
          <span className="mc-kpi-foot">
            {draftSites.length === 0
              ? "Todos os sites já estão no ar"
              : "Aguardando primeira publicação"}
          </span>
        </div>

        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Prontos para publicar</span>
            <span className="mc-kpi-icon mc-kpi-icon-sage">
              <IconSparkles size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{readyToPublish}</span>
          <span className="mc-kpi-foot">
            {inReview > 0
              ? ` com proposta da IA em revisão`
              : "Conteúdo aplicado, aguardando publicação"}
          </span>
        </div>
      </section>

      <PortalSection
        title={`Pedidos de publicação${publicationRequests.length > 0 ? ` (${publicationRequests.length})` : ""}`}
        description="Profissionais que avisaram que terminaram ou pediram para a equipe finalizar. Do mais antigo ao mais novo."
      >
        <PublicationQueue requests={publicationRequests} />
      </PortalSection>

      <PortalSection
        title="Acompanhamento dos sites"
        description="Em que etapa está cada profissional, do envio dos documentos até o site no ar. Clique para ir direto ao próximo passo."
      >
        <SitePipelineBoard sites={pipeline} />
      </PortalSection>

      {/* Main Two-Column Operational Workspace */}
      <div className="mc-dash-grid">
        {/* Left: Recent Sites */}
        <PortalSection
          title="Sites recentes"
          description="Últimos sites atualizados na plataforma, com acesso direto ao editor e IA."
          action={
            <Link
              href="/admin/sites"
              className="portal-btn portal-btn-ghost portal-btn-sm"
            >
              <span>Ver todos ({sites.length})</span>
              <IconArrowRight size={14} />
            </Link>
          }
        >
          {recentSites.length === 0 ? (
            <div className="portal-empty">
              <span className="portal-empty-icon">
                <IconGlobe size={20} />
              </span>
              <p className="portal-section-title" style={{ fontSize: "1.1rem" }}>
                Nenhum site criado ainda
              </p>
              <p>
                Crie o primeiro site escolhendo um profissional cadastrado e um
                dos templates MindCare.
              </p>
              {canWrite ? (
                <Link
                  href="/admin/sites/new"
                  className="portal-btn portal-btn-primary mt-2"
                >
                  <IconPlus size={15} />
                  <span>Criar primeiro site</span>
                </Link>
              ) : null}
            </div>
          ) : (
            <div className="portal-list">
              {recentSites.map((site) => {
                const isLive = Boolean(site.live_publication_id);
                return (
                  <div key={site.id} className="portal-list-item">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/admin/sites/${site.id}`}
                          className="mc-cell-primary"
                        >
                          {site.name}
                        </Link>
                        <StatusChip
                          live={isLive}
                          label={
                            isLive
                              ? `No ar · v${site.published_version ?? "—"}`
                              : "Rascunho"
                          }
                        />
                      </div>
                      <span className="mc-cell-sub">
                        {site.professional_name} · {templateLabel(site.template_key)} ·{" "}
                        /{site.slug} · atualizado em{" "}
                        {formatShortDate(site.updated_at)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link
                        href={`/admin/sites/${site.id}`}
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                      >
                        Editor
                      </Link>
                      <Link
                        href={`/admin/sites/${site.id}?vista=ia`}
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                        title="Criar com IA"
                      >
                        <IconSparkles size={13} />
                        <span>IA</span>
                      </Link>
                      <Link
                        href={`/preview/${site.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="mc-icon-btn"
                        title="Abrir prévia ao vivo"
                        aria-label={`Abrir prévia de ${site.name}`}
                      >
                        <IconExternalLink size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </PortalSection>

        {/* Right: Operational Sidebar */}
        <div className="grid gap-5">
          {/* Recent Professionals */}
          <PortalSection
            title="Profissionais"
            description="Últimos cadastros movimentados."
            action={
              <Link
                href="/admin/professionals"
                className="portal-btn portal-btn-ghost portal-btn-sm"
              >
                Ver todos
              </Link>
            }
          >
            {recentProfessionals.length === 0 ? (
              <PortalEmptyState
                compact
                icon={IconUsers}
                title="Nenhum profissional ainda"
                description="Cadastre o primeiro profissional para criar o site dele."
                action={
                  canWrite ? (
                    <Link
                      href="/admin/professionals/new"
                      className="portal-btn portal-btn-primary portal-btn-sm"
                    >
                      Cadastrar profissional
                    </Link>
                  ) : null
                }
              />
            ) : (
              <div className="portal-list">
                {recentProfessionals.map((pro) => (
                  <div key={pro.id} className="portal-list-item">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="mc-avatar" aria-hidden="true">
                        {getInitials(pro.full_name)}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/admin/professionals/${pro.id}`}
                          className="mc-cell-primary block truncate"
                        >
                          {pro.full_name}
                        </Link>
                        <span className="mc-cell-sub">
                          {pro.council && pro.registration_number
                            ? `${councilLabel(pro.council)} ${pro.registration_number}`
                            : "Sem registro informado"}
                        </span>
                      </div>
                    </div>
                    <StatusChip
                      live={pro.status === "active"}
                      label={professionalStatusLabel(pro.status)}
                    />
                  </div>
                ))}
              </div>
            )}
          </PortalSection>

          {/* Real Template Distribution */}
          {templateEntries.length > 0 ? (
            <PortalCard>
              <div className="grid gap-3">
                <div>
                  <h2
                    className="portal-section-title"
                    style={{ fontSize: "1.08rem" }}
                  >
                    Templates em operação
                  </h2>
                  <p className="portal-section-desc">
                    Distribuição real entre os sites cadastrados.
                  </p>
                </div>
                <div className="grid gap-2.5">
                  {templateEntries.map(([key, count]) => {
                    const pct = Math.round((count / sites.length) * 100);
                    return (
                      <div key={key} className="grid gap-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>{templateLabel(key)}</span>
                          <span className="tabular-nums text-[var(--portal-muted)]">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="mc-progress-track">
                          <div
                            className="mc-progress-fill"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </PortalCard>
          ) : null}

          {/* Commercial Showcase Shortcut */}
          <PortalCard quiet>
            <div className="grid gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="portal-kicker">Apresentação comercial</span>
                <span className="beta-badge">Deck + BETA</span>
              </div>
              <p className="m-0 text-sm text-[var(--portal-ink-soft)] leading-relaxed">
                Use a página de apresentação e a Central BETA em reuniões com
                profissionais e clínicas para demonstrar a visão completa do
                MindCare.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/apresentacao"
                  className="portal-btn portal-btn-primary portal-btn-sm"
                >
                  <IconPresentation size={14} />
                  <span>Abrir apresentação</span>
                </Link>
                <Link
                  href="/admin/beta"
                  className="portal-btn portal-btn-ghost portal-btn-sm"
                >
                  <IconLayers size={14} />
                  <span>Central BETA</span>
                </Link>
              </div>
            </div>
          </PortalCard>
        </div>
      </div>
    </PortalPage>
  );
}
