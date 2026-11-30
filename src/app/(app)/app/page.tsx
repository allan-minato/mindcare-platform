import type { Metadata } from "next";
import Link from "next/link";

import { PortalPage, PortalPageHeader, StatusChip } from "@/components/portal";
import {
  IconArrowRight,
  IconBookOpen,
  IconCheckCircle,
  IconExternalLink,
  IconGlobe,
  IconImage,
  IconLayers,
  IconLayout,
  IconUser,
  type IconProps,
} from "@/components/portal/icons";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";
import { SiteThumb } from "@/components/site-editor/site-thumb";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getMyProfessional } from "@/lib/professionals/queries";
import { publicSiteUrl } from "@/lib/sites/host";
import { listSitePosts } from "@/lib/sites/post-queries";
import { listMySites } from "@/lib/sites/queries";
import type { SiteListItem } from "@/lib/sites/schema";
import { parseSiteTheme } from "@/lib/sites/theme";
import { templateLabel } from "@/lib/templates/registry";
import type { ComponentType } from "react";

export const instant = false;

export const metadata: Metadata = {
  title: "Início · MindCare",
};

type Step = {
  key: string;
  title: string;
  description: string;
  done: boolean;
  optional?: boolean;
  icon: ComponentType<IconProps>;
  /** Sem href: etapa que depende da equipe MindCare. */
  href?: string;
  action?: string;
};

/** Considera o site "revisado" quando foi editado depois de criado. */
function wasEdited(site: SiteListItem): boolean {
  const created = Date.parse(site.created_at);
  const updated = Date.parse(site.updated_at);
  return Number.isFinite(created) && Number.isFinite(updated)
    ? updated - created > 60_000
    : false;
}

function hasCustomIdentity(site: SiteListItem): boolean {
  const theme = parseSiteTheme(site.theme);
  return Boolean(theme.palette || theme.logo_url || theme.font_pair);
}

export default async function PortalHomePage() {
  const profile = await requireProfessionalProfile();
  const [professional, sites] = await Promise.all([
    getMyProfessional(),
    listMySites(profile.professionalId),
  ]);

  const firstName = profile.fullName.split(/\s+/)[0] || profile.fullName;
  // O site em destaque é o que está no ar; entre iguais, o editado por último
  // (listMySites já vem ordenado por atualização).
  const orderedSites = [...sites].sort(
    (a, b) =>
      Number(Boolean(b.live_publication_id)) -
      Number(Boolean(a.live_publication_id)),
  );
  const site = orderedSites[0] ?? null;
  const otherSites = orderedSites.slice(1);
  const posts = site ? await listSitePosts(site.id) : [];

  // Perfil: dados que alimentam o site público.
  const profileChecks = [
    Boolean(professional?.professional_name?.trim() || professional?.full_name),
    Boolean(professional?.council && professional?.registration_number?.trim()),
    Boolean(professional?.photo_url?.trim()),
    Boolean(professional?.whatsapp?.trim()),
    Boolean(professional?.bio?.trim()),
    (professional?.education?.length ?? 0) > 0,
    (professional?.attendance_modes?.length ?? 0) > 0,
  ];
  const profileDone = profileChecks.filter(Boolean).length;
  const profileMissing = profileChecks.length - profileDone;

  const isLive = Boolean(site?.live_publication_id);
  const siteRoot = site ? `/app/sites/${site.id}` : null;

  const steps: Step[] = [
    {
      key: "profile",
      title: "Complete seu perfil",
      description:
        profileMissing === 0
          ? "Foto, registro, contato e bio prontos para o site."
          : `Falta${profileMissing > 1 ? "m" : ""} ${profileMissing} ${
              profileMissing > 1 ? "informações" : "informação"
            } (foto, WhatsApp, bio…). Elas aparecem no seu site.`,
      done: profileMissing === 0,
      icon: IconUser,
      href: "/app/profile",
      action: profileMissing === 0 ? "Ver perfil" : "Completar perfil",
    },
    ...(site && siteRoot
      ? ([
          {
            key: "content",
            title: "Revise os textos do site",
            description:
              "Leia cada seção da página inicial e ajuste o que quiser. A prévia mostra o resultado na hora.",
            done: wasEdited(site),
            icon: IconLayout,
            href: siteRoot,
            action: "Abrir página inicial",
          },
          {
            key: "identity",
            title: "Deixe o site com a sua cara",
            description: "Escolha a cor da sua marca, as fontes e envie seu logo.",
            done: hasCustomIdentity(site),
            icon: IconImage,
            href: `${siteRoot}/visual`,
            action: "Personalizar",
          },
          {
            key: "blog",
            title: "Escreva seu primeiro artigo",
            description:
              "Artigos ajudam pacientes a encontrarem você na busca e mostram como você pensa.",
            done: posts.length > 0,
            optional: true,
            icon: IconBookOpen,
            href: posts.length > 0 ? `${siteRoot}/blog` : `${siteRoot}/blog/new`,
            action: posts.length > 0 ? "Ver artigos" : "Escrever artigo",
          },
          {
            key: "publish",
            title: isLive ? "Seu site está no ar" : "Publicação pela equipe MindCare",
            description: isLive
              ? "Novas edições ficam no rascunho até a equipe publicar de novo."
              : "Quando os passos acima estiverem prontos, a equipe revisa e coloca o site no ar.",
            done: isLive,
            icon: IconGlobe,
          },
        ] satisfies Step[])
      : []),
  ];

  const requiredSteps = steps.filter((step) => !step.optional);
  const doneCount = requiredSteps.filter((step) => step.done).length;
  const nextStep = steps.find((step) => !step.done && step.href);

  return (
    <PortalPage wide className="pro-home">
      <PortalPageHeader
        title={`Olá, ${firstName}`}
        lead={
          site
            ? "Este é o seu espaço para cuidar do seu site profissional."
            : "Seu site está sendo preparado pela equipe MindCare."
        }
      />

      {site && siteRoot ? (
        <section className="pro-site" aria-label="Seu site">
          <Link href={siteRoot} className="pro-site-thumb" aria-label="Editar meu site">
            <SiteThumb
              templateKey={site.template_key}
              theme={site.theme}
              name={site.professional_name}
              photoUrl={site.professional_photo_url}
            />
          </Link>
          <div className="pro-site-info">
            <span className="pro-site-kicker">Seu site</span>
            <h2 className="pro-site-name">{site.name}</h2>
            <div className="pro-site-status">
              <StatusChip
                live={isLive}
                label={isLive ? "No ar" : "Em preparação"}
              />
              <span>
                {isLive
                  ? "Visitantes já podem acessar."
                  : "A equipe MindCare publica quando estiver pronto."}
              </span>
            </div>
            <p className="pro-site-meta">
              Template {templateLabel(site.template_key)}
              {isLive ? (
                <>
                  {" · "}
                  <a
                    href={publicSiteUrl(site.slug)}
                    target="_blank"
                    rel="noreferrer"
                    className="pro-site-link"
                  >
                    Abrir site no ar
                    <IconExternalLink size={12} />
                  </a>
                </>
              ) : null}
            </p>
            <div className="pro-site-actions">
              <Link href={siteRoot} className="portal-btn portal-btn-primary">
                <IconLayout size={15} />
                <span>Editar meu site</span>
              </Link>
              <Link
                href={`/preview/${site.id}`}
                target="_blank"
                rel="noreferrer"
                className="portal-btn portal-btn-ghost"
              >
                <IconExternalLink size={14} />
                <span>Ver como está ficando</span>
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <section className="pro-site pro-site-empty">
          <PortalEmptyState
            icon={IconGlobe}
            title="Seu site ainda está sendo criado"
            description="A equipe MindCare monta o site a partir dos seus documentos. Enquanto isso, complete seu perfil: essas informações já aparecem na página."
            action={
              <Link href="/app/profile" className="portal-btn portal-btn-primary">
                Completar meu perfil
              </Link>
            }
          />
        </section>
      )}

      <section className="pro-steps" aria-labelledby="pro-steps-title">
        <div className="pro-steps-head">
          <div>
            <h2 id="pro-steps-title" className="portal-section-title">
              Próximos passos
            </h2>
            <p className="portal-section-desc">
              {doneCount === requiredSteps.length
                ? "Tudo pronto. Volte sempre que quiser atualizar seu site."
                : nextStep
                  ? `Sugestão agora: ${nextStep.title.toLowerCase()}.`
                  : "Falta só a publicação pela equipe MindCare."}
            </p>
          </div>
          <div className="pro-steps-progress" aria-label="Progresso">
            <span>
              {doneCount} de {requiredSteps.length}
            </span>
            <div className="mc-progress-track">
              <div
                className="mc-progress-fill"
                style={{
                  width: `${Math.round((doneCount / Math.max(requiredSteps.length, 1)) * 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        <ol className="pro-steps-list">
          {steps.map((step) => {
            const Icon = step.icon;
            const isNext = nextStep?.key === step.key;
            const content = (
              <>
                <span className="pro-step-mark" aria-hidden="true">
                  {step.done ? <IconCheckCircle size={18} /> : <Icon size={17} />}
                </span>
                <span className="pro-step-text">
                  <span className="pro-step-title">
                    {step.title}
                    {step.optional ? (
                      <span className="pro-step-optional">opcional</span>
                    ) : null}
                  </span>
                  <span className="pro-step-desc">{step.description}</span>
                </span>
                {step.href && step.action ? (
                  <span className="pro-step-action">
                    {step.action}
                    <IconArrowRight size={14} />
                  </span>
                ) : null}
              </>
            );
            return (
              <li
                key={step.key}
                className="pro-step"
                data-done={step.done ? "true" : "false"}
                data-next={isNext ? "true" : undefined}
              >
                {step.href ? (
                  <Link href={step.href} className="pro-step-link">
                    {content}
                  </Link>
                ) : (
                  <div className="pro-step-link pro-step-static">{content}</div>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {otherSites.length > 0 ? (
        <section className="pro-other-sites" aria-label="Outros sites">
          <h2 className="portal-section-title">Outros sites</h2>
          <ul>
            {otherSites.map((other) => (
              <li key={other.id}>
                <Link href={`/app/sites/${other.id}`} className="pro-other-site">
                  <span>{other.name}</span>
                  <StatusChip
                    live={Boolean(other.live_publication_id)}
                    label={other.live_publication_id ? "No ar" : "Em preparação"}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <Link href="/app/beta" className="pro-beta-link">
        <IconLayers size={15} />
        <span>
          Conheça o que vem por aí no MindCare: agenda, contatos, financeiro e
          mais (demonstrações).
        </span>
        <IconArrowRight size={14} />
      </Link>
    </PortalPage>
  );
}
