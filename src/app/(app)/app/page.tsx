import type { Metadata } from "next";
import Link from "next/link";

import {
  PortalCard,
  PortalPage,
  PortalPageHeader,
  PortalSection,
  StatusChip,
} from "@/components/portal";
import {
  IconArrowRight,
  IconBookOpen,
  IconCheckCircle,
  IconExternalLink,
  IconGlobe,
  IconLayers,
  IconLayout,
  IconSearch,
  IconSparkles,
  IconUser,
} from "@/components/portal/icons";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getMyProfessional } from "@/lib/professionals/queries";
import { councilLabel } from "@/lib/professionals/schema";
import { listMySites } from "@/lib/sites/queries";
import { templateLabel } from "@/lib/templates/registry";

export const instant = false;

export const metadata: Metadata = {
  title: "Portal · MindCare",
};

export default async function PortalHomePage() {
  const profile = await requireProfessionalProfile();
  const [professional, sites] = await Promise.all([
    getMyProfessional(),
    listMySites(profile.professionalId),
  ]);

  const firstName = profile.fullName.split(/\s+/)[0] || profile.fullName;
  const primarySite = sites[0] ?? null;
  const liveCount = sites.filter((s) => Boolean(s.live_publication_id)).length;

  // Compute real profile completeness from actual professional fields
  const checks = [
    {
      label: "Nome profissional",
      ok: Boolean(
        professional?.professional_name?.trim() || professional?.full_name,
      ),
    },
    {
      label: "Registro (CRP / CRM)",
      ok: Boolean(
        professional?.council && professional?.registration_number?.trim(),
      ),
    },
    { label: "Foto de perfil", ok: Boolean(professional?.photo_url?.trim()) },
    { label: "WhatsApp", ok: Boolean(professional?.whatsapp?.trim()) },
    { label: "Bio pública", ok: Boolean(professional?.bio?.trim()) },
    {
      label: "Formação acadêmica",
      ok: (professional?.education?.length ?? 0) > 0,
    },
    {
      label: "Modalidade de atendimento",
      ok: (professional?.attendance_modes?.length ?? 0) > 0,
    },
  ];
  const completedChecks = checks.filter((c) => c.ok).length;
  const profilePercent = Math.round((completedChecks / checks.length) * 100);
  const missingChecks = checks.filter((c) => !c.ok);

  return (
    <PortalPage wide>
      <PortalPageHeader
        kicker="Portal do profissional"
        title={
          <>
            Olá,{" "}
            <em style={{ fontStyle: "italic", color: "var(--portal-gold)" }}>
              {firstName}
            </em>
          </>
        }
        lead="Gerencie seu perfil profissional, edite o conteúdo do seu site com prévia ao vivo e escreva artigos para o blog. Publicação e domínio ficam com a equipe MindCare."
        actions={
          <>
            <Link href="/app/profile" className="portal-btn portal-btn-ghost">
              <IconUser size={15} />
              <span>Meu perfil</span>
            </Link>
            {primarySite ? (
              <Link
                href={`/app/sites/${primarySite.id}`}
                className="portal-btn portal-btn-primary"
              >
                <IconLayout size={15} />
                <span>Abrir editor do site</span>
              </Link>
            ) : null}
          </>
        }
      />

      {/* KPI Summary Strip */}
      <section className="mc-kpi-grid" aria-label="Resumo do seu espaço">
        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Completude do perfil</span>
            <span className="mc-kpi-icon mc-kpi-icon-sage">
              <IconUser size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{profilePercent}%</span>
          <div className="grid gap-1.5">
            <div className="mc-progress-track">
              <div
                className="mc-progress-fill"
                style={{ width: `${profilePercent}%` }}
              />
            </div>
            <span className="mc-kpi-foot">
              {completedChecks} de {checks.length} informações preenchidas
            </span>
          </div>
        </div>

        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Sites vinculados</span>
            <span className="mc-kpi-icon mc-kpi-icon-sage">
              <IconGlobe size={16} />
            </span>
          </div>
          <span className="mc-kpi-value">{sites.length}</span>
          <span className="mc-kpi-foot">
            {liveCount > 0
              ? `${liveCount} publicado${liveCount > 1 ? "s" : ""} no ar`
              : "Aguardando publicação pela equipe"}
          </span>
        </div>

        <div className="mc-kpi-card">
          <div className="mc-kpi-top">
            <span className="mc-kpi-label">Registro profissional</span>
            <span className="mc-kpi-icon mc-kpi-icon-gold">
              <IconCheckCircle size={16} />
            </span>
          </div>
          <span
            className="mc-kpi-value"
            style={{ fontSize: "1.35rem", paddingTop: "0.3rem" }}
          >
            {professional?.council && professional?.registration_number
              ? `${councilLabel(professional.council)} ${professional.registration_number}`
              : "Não informado"}
          </span>
          <span className="mc-kpi-foot">
            {professional?.specialty?.trim() || "Adicione sua especialidade no perfil"}
          </span>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="mc-dash-grid">
        {/* Left: Linked Sites */}
        <PortalSection
          title="Meus sites"
          description="Acesse diretamente o editor visual, geração com IA, SEO ou blog do seu site."
        >
          {sites.length === 0 ? (
            <div className="portal-empty">
              <span className="portal-empty-icon">
                <IconGlobe size={20} />
              </span>
              <p className="portal-section-title" style={{ fontSize: "1.15rem" }}>
                Ainda sem site vinculado
              </p>
              <p>
                A equipe MindCare cria e vincula o site para você. Enquanto
                isso, deixe seu perfil completo para que as informações já
                apareçam na página.
              </p>
              <Link
                href="/app/profile"
                className="portal-btn portal-btn-primary mt-2"
              >
                Completar meu perfil
              </Link>
            </div>
          ) : (
            <div className="grid gap-4">
              {sites.map((site) => {
                const live = Boolean(site.live_publication_id);
                return (
                  <div
                    key={site.id}
                    className="rounded-xl border border-[var(--portal-line)] bg-[var(--portal-surface-tint)] p-4 sm:p-5 grid gap-4"
                  >
                    <div className="portal-site-card-top">
                      <div>
                        <p
                          className="portal-hub-eyebrow"
                          style={{ marginBottom: "0.25rem" }}
                        >
                          Template {templateLabel(site.template_key)}
                        </p>
                        <h3 className="portal-site-name">{site.name}</h3>
                        <p className="portal-site-meta">
                          Endereço interno: <code>/{site.slug}</code>
                          {live
                            ? ` · versão v${site.published_version ?? "—"}`
                            : " · ainda em rascunho"}
                        </p>
                      </div>
                      <StatusChip
                        live={live}
                        label={
                          live
                            ? `No ar · v${site.published_version ?? "—"}`
                            : "Rascunho"
                        }
                      />
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 border-t border-[var(--portal-line)]">
                      <Link
                        href={`/app/sites/${site.id}`}
                        className="portal-btn portal-btn-primary portal-btn-sm"
                      >
                        <IconLayout size={14} />
                        <span>Editar página inicial</span>
                      </Link>
                      <Link
                        href={`/app/sites/${site.id}/ai`}
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                      >
                        <IconSparkles size={14} />
                        <span>Criar com IA</span>
                      </Link>
                      <Link
                        href={`/app/sites/${site.id}/seo`}
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                      >
                        <IconSearch size={14} />
                        <span>SEO</span>
                      </Link>
                      <Link
                        href={`/app/sites/${site.id}/blog`}
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                      >
                        <IconBookOpen size={14} />
                        <span>Blog</span>
                      </Link>
                      <Link
                        href={`/preview/${site.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="portal-btn portal-btn-ghost portal-btn-sm"
                      >
                        <IconExternalLink size={14} />
                        <span>Prévia</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </PortalSection>

        {/* Right: Profile Checklist & BETA Preview */}
        <div className="grid gap-5">
          <PortalSection
            title="Seu perfil profissional"
            description="Esses dados alimentam automaticamente seu site público."
            action={
              <Link
                href="/app/profile"
                className="portal-btn portal-btn-ghost portal-btn-sm"
              >
                Editar
              </Link>
            }
          >
            {missingChecks.length === 0 ? (
              <div className="publish-pending-banner publish-pending-banner-ok">
                <IconCheckCircle size={18} className="shrink-0 mt-0.5" />
                <div>
                  <strong>Perfil completo.</strong> Todas as informações
                  principais já estão preenchidas.
                </div>
              </div>
            ) : (
              <div className="grid gap-2.5">
                <p className="portal-hint">
                  Itens recomendados para completar seu cartão público:
                </p>
                <ul className="pres-list">
                  {missingChecks.map((item) => (
                    <li key={item.label}>{item.label}</li>
                  ))}
                </ul>
                <div className="pt-1">
                  <Link
                    href="/app/profile"
                    className="portal-btn portal-btn-primary portal-btn-sm"
                  >
                    <span>Completar perfil</span>
                    <IconArrowRight size={14} />
                  </Link>
                </div>
              </div>
            )}
          </PortalSection>

          <PortalCard quiet>
            <div className="grid gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="portal-kicker">Próximas evoluções</span>
                <span className="beta-badge">7 módulos BETA</span>
              </div>
              <h3
                className="portal-section-title"
                style={{ fontSize: "1.12rem" }}
              >
                Conheça o futuro do consultório MindCare
              </h3>
              <p className="portal-section-desc">
                Explore as telas demonstrativas de Contatos, CRM, Agendamento,
                WhatsApp, Financeiro, Clínicas e Prontuário.
              </p>
              <div className="pt-1">
                <Link
                  href="/app/beta"
                  className="portal-btn portal-btn-ghost portal-btn-sm"
                >
                  <IconLayers size={14} />
                  <span>Explorar Central BETA</span>
                </Link>
              </div>
            </div>
          </PortalCard>
        </div>
      </div>
    </PortalPage>
  );
}
