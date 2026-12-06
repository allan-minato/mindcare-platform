import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { RequestTracker } from "@/app/(app)/app/request-tracker";
import { SiteStartShowcase } from "@/app/(app)/app/site-start-showcase";
import { isProfileSetupComplete } from "@/lib/professionals/schema";
import { hasAppliedGeneration } from "@/lib/ai-content";
import { siteHasDraftText } from "@/app/(admin)/admin/sites/site-home-view";
import type { ComponentType, CSSProperties } from "react";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import {
  IconArrowRight,
  IconBookOpen,
  IconCheckCircle,
  IconExternalLink,
  IconGlobe,
  IconImage,
  IconLayers,
  IconLayout,
  IconSearch,
  IconSparkles,
  IconUser,
  type IconProps,
} from "@/components/portal/icons";
import { AvatarImage } from "@/components/portal/avatar-image";
import { SiteThumb } from "@/components/site-editor/site-thumb";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getMyProfessional } from "@/lib/professionals/queries";
import { publicSiteUrl } from "@/lib/sites/host";
import { listSitePosts } from "@/lib/sites/post-queries";
import {
  PUBLICATION_STATUS_META,
  buildPublishChecklist,
  getLatestPublicationRequest,
  isOpenRequest,
} from "@/lib/sites/publication-request";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite, listMySites } from "@/lib/sites/queries";
import { siteSeoFromRecord } from "@/lib/sites/seo";
import {
  CUSTOM_PALETTE,
  FONT_PAIR_META,
  THEME_PALETTES,
  parseSiteTheme,
  resolveSiteTheme,
} from "@/lib/sites/theme";
import { templateLabel } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";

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

/** Anel de progresso (SVG) usado no card de próximo passo e no perfil. */
function ProgressRing({
  value,
  size = 64,
  label,
}: {
  value: number;
  size?: number;
  label: string;
}) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(Math.max(value, 0), 1));
  return (
    <span className="bento-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="bento-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
        />
        <circle
          className="bento-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="bento-ring-label">{label}</span>
    </span>
  );
}

type PageProps = {
  searchParams: Promise<{ cadastro?: string }>;
};

export default async function PortalHomePage({ searchParams }: PageProps) {
  const { cadastro } = await searchParams;
  const profile = await requireProfessionalProfile();
  const [professional, sites] = await Promise.all([
    getMyProfessional(),
    listMySites(profile.professionalId),
  ]);

  // Primeiro acesso: o AppGate já prende no onboarding; este redirect é rede de segurança.
  if (!isProfileSetupComplete(professional)) {
    redirect("/app/onboarding/cadastro");
  }

  const firstName = profile.fullName.split(/\s+/)[0] || profile.fullName;
  // Um site por profissional no portal: o que está no ar; entre iguais, o
  // editado por último. Sites extras, quando existem, ficam só no admin.
  const primary =
    [...sites].sort(
      (a, b) =>
        Number(Boolean(b.live_publication_id)) -
        Number(Boolean(a.live_publication_id)),
    )[0] ?? null;

  const [site, posts, hasContent, latestRequest, draftDocument] = primary
    ? await Promise.all([
        getSite(primary.id),
        listSitePosts(primary.id),
        hasAppliedGeneration(primary.id),
        getLatestPublicationRequest(primary.id),
        getPreviewDocument(primary.id),
      ])
    : [null, [], false, null, null];
  const openRequest = isOpenRequest(latestRequest) ? latestRequest : null;
  // Com os itens essenciais prontos, "Enviar para publicação" vira o botão principal.
  const essentialsReady =
    primary && draftDocument
      ? buildPublishChecklist(draftDocument, { siteId: primary.id, overlapSections: 0 }).items.every(
          (item) => item.level !== "obrigatorio" || item.ok,
        )
      : false;
  const canSendPublication = Boolean(
    site &&
      !openRequest &&
      (hasContent || siteHasDraftText(site)) &&
      (!site.live_publication_id || site.has_pending_changes),
  );
  const publishIsMain = canSendPublication && essentialsReady;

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
  const profileRatio = profileDone / profileChecks.length;

  if (!site || !primary) {
    return (
      <PortalPage wide className="pro-home">
        <PortalPageHeader
          title={`Olá, ${firstName}`}
          lead="Que bom ter você aqui. Vamos montar o seu site juntos."
        />
        <SiteStartShowcase
          name={professional?.professional_name?.trim() || professional?.full_name || profile.fullName}
          photoUrl={professional?.photo_url ?? null}
          firstName={firstName}
          justCompleted={cadastro === "ok"}
        />
      </PortalPage>
    );
  }

  const siteRoot = `/app/sites/${site.id}`;
  const isLive = Boolean(site.live_publication_id);
  const verifiedDomain =
    site.domains.find((d) => d.is_primary && d.verification_status === "verified") ??
    site.domains.find((d) => d.verification_status === "verified");
  const publicUrl = verifiedDomain
    ? `https://${verifiedDomain.domain}/`
    : publicSiteUrl(site.slug);
  const publicHost = publicUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");

  const theme = parseSiteTheme(site.theme);
  const resolved = resolveSiteTheme(site.template_key, theme);
  const paletteLabel =
    resolved.paletteKey === CUSTOM_PALETTE
      ? "Cor própria"
      : (THEME_PALETTES[site.template_key].find((p) => p.key === resolved.paletteKey)
          ?.label ?? "Padrão");
  const fontFamilies = FONT_PAIR_FAMILIES[resolved.fontPair];
  const hasCustomIdentity = Boolean(theme.palette || theme.logo_url || theme.font_pair);

  const sections = site.home_page?.sections ?? [];
  const visibleSections = sections.filter((section) => section.is_visible).length;
  const seo = siteSeoFromRecord(site.seo);
  const seoTitle = seo.title || site.professional_name;
  const seoDescription =
    seo.description ||
    "Adicione uma descrição curta para aparecer bem na busca do Google.";
  const latestPost = posts[0] ?? null;

  const created = Date.parse(site.created_at);
  const updated = Date.parse(site.updated_at);
  const wasEdited =
    Number.isFinite(created) && Number.isFinite(updated)
      ? updated - created > 60_000
      : false;

  const steps: Step[] = [
    {
      key: "profile",
      title: "Complete seu perfil",
      description:
        profileMissing === 0
          ? "Foto, registro, contato e bio prontos."
          : `Falta${profileMissing > 1 ? "m" : ""} ${profileMissing} ${
              profileMissing > 1 ? "informações" : "informação"
            }, como foto, WhatsApp ou bio.`,
      done: profileMissing === 0,
      icon: IconUser,
      href: "/app/profile",
      action: "Completar perfil",
    },
    {
      key: "content",
      title: "Revise os textos do site",
      description: "Leia cada seção e ajuste o que quiser, com prévia ao vivo.",
      done: wasEdited,
      icon: IconLayout,
      href: siteRoot,
      action: "Revisar textos",
    },
    {
      key: "identity",
      title: "Deixe o site com a sua cara",
      description: "Escolha a cor da sua marca, as fontes e envie seu logo.",
      done: hasCustomIdentity,
      icon: IconImage,
      href: `${siteRoot}/visual`,
      action: "Personalizar",
    },
    {
      key: "blog",
      title: "Escreva seu primeiro artigo",
      description: "Ajuda pacientes a encontrarem você na busca.",
      done: posts.length > 0,
      optional: true,
      icon: IconBookOpen,
      href: posts.length > 0 ? `${siteRoot}/blog` : `${siteRoot}/blog/new`,
      action: "Escrever artigo",
    },
    {
      key: "publish",
      title: isLive
        ? "Seu site está no ar"
        : openRequest
          ? "Com a equipe MindCare"
          : "Publicação pela equipe MindCare",
      description: isLive
        ? "Novas edições entram no ar quando a equipe publicar."
        : openRequest
          ? "A equipe está cuidando da publicação."
          : "A equipe revisa e coloca o site no ar.",
      done: isLive,
      icon: IconGlobe,
    },
  ];
  const requiredSteps = steps.filter((step) => !step.optional);
  const doneCount = requiredSteps.filter((step) => step.done).length;
  // Com o pedido aberto, o próximo passo sugere só o que ajuda enquanto a
  // equipe trabalha (perfil e artigo), não reabrir textos e visual.
  const WAITING_STEPS = new Set(["profile", "blog"]);
  // Aprovação pendente: é o único passo que importa agora.
  const approvalStep: Step | null =
    openRequest?.status === "awaiting_approval"
      ? {
          key: "approve",
          title: "Revise e aprove o seu site",
          description: "A equipe ajustou o site. Ele só vai ao ar depois do seu ok.",
          done: false,
          icon: IconCheckCircle,
          href: `${siteRoot}/publicar`,
          action: "Revisar e aprovar",
        }
      : null;
  const nextStep =
    approvalStep ??
    steps.find(
      (step) => !step.done && step.href && (!openRequest || WAITING_STEPS.has(step.key)),
    ) ??
    null;
  const allDone = doneCount === requiredSteps.length;

  const heroStyle = {
    "--site-accent": resolved.accent,
    "--site-accent-text": resolved.accentText,
  } as CSSProperties;

  return (
    <PortalPage wide className="pro-home">
      <PortalPageHeader
        title={`Olá, ${firstName}`}
        lead="Este é o seu espaço para cuidar do seu site profissional."
      />

      {openRequest ? (
        <RequestTracker request={openRequest} href={`${siteRoot}/publicar`} />
      ) : null}

      <div className="bento">
        {/* Site em destaque, sobre um degradê na cor da marca */}
        <section className="bento-card bento-hero" style={heroStyle} aria-label="Seu site">
          <div className="bento-hero-top">
            <span className="bento-eyebrow">Seu site</span>
            <span className="bento-pill" data-live={isLive ? "true" : "false"}>
              <span className="bento-pill-dot" aria-hidden="true" />
              {openRequest
                ? PUBLICATION_STATUS_META[openRequest.status].label
                : isLive
                  ? site.has_pending_changes
                    ? "No ar · mudanças ainda não publicadas"
                    : "No ar"
                  : "Em preparação"}
            </span>
          </div>
          <h2 className="bento-hero-title">{site.name}</h2>
          <p className="bento-hero-sub">
            {isLive ? (
              <a href={publicUrl} target="_blank" rel="noreferrer" className="bento-hero-url">
                {publicHost}
                <IconExternalLink size={12} />
              </a>
            ) : openRequest ? (
              PUBLICATION_STATUS_META[openRequest.status].professional
            ) : (
              "Quando estiver do seu jeito, envie para a equipe MindCare publicar."
            )}
          </p>

          <Link href={siteRoot} className="bento-browser" aria-label="Editar meu site">
            <span className="bento-browser-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span className="bento-browser-url">{publicHost}</span>
            </span>
            <SiteThumb
              templateKey={site.template_key}
              theme={site.theme}
              name={site.professional_name}
              photoUrl={primary.professional_photo_url}
            />
          </Link>

          <div className="bento-hero-actions">
            <Link
              href={siteRoot}
              className={`portal-btn ${publishIsMain ? "portal-btn-ghost" : "portal-btn-primary"}`}
            >
              <IconLayout size={15} />
              <span>Editar meu site</span>
            </Link>
            {/* Antes da 1ª proposta aplicada, a prévia mostra um site quase vazio. */}
            {hasContent || siteHasDraftText(site) ? (
              <Link
                href={`/preview/${site.id}`}
                target="_blank"
                rel="noreferrer"
                className="portal-btn portal-btn-ghost"
              >
                Ver como está ficando
              </Link>
            ) : null}
            {openRequest?.status === "awaiting_approval" ? (
              <Link href={`${siteRoot}/publicar`} className="portal-btn portal-btn-primary bento-publish-btn">
                Revisar e aprovar
              </Link>
            ) : canSendPublication ? (
              <Link
                href={`${siteRoot}/publicar`}
                className={`portal-btn ${publishIsMain ? "portal-btn-primary" : "portal-btn-ghost"} bento-publish-btn`}
                data-ready={publishIsMain ? "true" : undefined}
              >
                Enviar para publicação
              </Link>
            ) : null}
          </div>
        </section>

        {/* Próximo passo + roteiro, num card escuro */}
        <section className="bento-card bento-next" aria-labelledby="bento-next-title">
          <div className="bento-next-head">
            <ProgressRing
              value={doneCount / Math.max(requiredSteps.length, 1)}
              label={`${doneCount}/${requiredSteps.length}`}
            />
            <div>
              <span className="bento-eyebrow">
                {approvalStep
                  ? "Sua vez"
                  : allDone
                    ? "Tudo pronto"
                    : openRequest
                      ? "Enquanto a equipe trabalha"
                      : "Próximo passo"}
              </span>
              <h2 id="bento-next-title" className="bento-next-title">
                {nextStep
                  ? nextStep.title
                  : allDone
                    ? "Seu site está completo"
                    : openRequest
                      ? "Agora é com a equipe"
                      : "Aguardando a equipe"}
              </h2>
            </div>
          </div>
          <p className="bento-next-desc">
            {nextStep
              ? openRequest && nextStep.key === "profile"
                ? `${nextStep.description} Foto e apresentação aparecem no site.`
                : nextStep.description
              : allDone
                ? "Volte sempre que quiser atualizar textos, cores ou artigos."
                : "Os seus passos estão feitos. A equipe MindCare cuida da publicação."}
          </p>
          {nextStep?.href ? (
            <Link href={nextStep.href} className="bento-next-cta">
              {nextStep.action}
              <IconArrowRight size={15} />
            </Link>
          ) : null}

          <ol className="bento-checklist">
            {steps.map((step) => {
              const content = (
                <>
                  <span className="bento-check" data-done={step.done ? "true" : "false"} aria-hidden="true">
                    {step.done ? <IconCheckCircle size={15} /> : null}
                  </span>
                  <span className="bento-check-label">
                    {step.title}
                    {step.optional ? <em> · opcional</em> : null}
                  </span>
                </>
              );
              return (
                <li key={step.key}>
                  {step.href ? (
                    <Link href={step.href} className="bento-check-row">
                      {content}
                    </Link>
                  ) : (
                    <span className="bento-check-row">{content}</span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        {/* Cards que mostram o estado real de cada área */}
        <Link href={`${siteRoot}/visual`} className="bento-card bento-tile" style={heroStyle}>
          <TileHead icon={IconImage} label="Identidade visual" />
          <div className="bento-identity">
            <span className="bento-swatches" aria-hidden="true">
              <span style={{ background: resolved.accent }} />
              <span style={{ background: resolved.accentText }} />
              <span className="bento-swatch-paper" />
            </span>
            <span className="bento-font-sample" style={{ fontFamily: fontFamilies.display }} aria-hidden="true">
              Aa
            </span>
          </div>
          <p className="bento-tile-meta">
            {paletteLabel} · {FONT_PAIR_META[resolved.fontPair].label}
            {theme.logo_url ? " · com logo" : ""}
          </p>
        </Link>

        <Link href={siteRoot} className="bento-card bento-tile">
          <TileHead icon={IconLayout} label="Textos e seções" />
          <p className="bento-stat">
            {visibleSections}
            <span> de {sections.length} seções visíveis</span>
          </p>
          <p className="bento-tile-meta">
            Escreva, reordene e esconda seções · template {templateLabel(site.template_key)}
          </p>
        </Link>

        <Link href={`${siteRoot}/seo`} className="bento-card bento-tile">
          <TileHead icon={IconSearch} label="Aparecer no Google" />
          <div className="bento-serp" aria-hidden="true">
            <span className="bento-serp-url">{publicHost}</span>
            <span className="bento-serp-title">{seoTitle}</span>
            <span className="bento-serp-desc">{seoDescription}</span>
          </div>
        </Link>

        <Link href={`${siteRoot}/blog`} className="bento-card bento-tile">
          <TileHead icon={IconBookOpen} label="Artigos" />
          <p className="bento-stat">
            {posts.length}
            <span> {posts.length === 1 ? "artigo" : "artigos"}</span>
          </p>
          <p className="bento-tile-meta">
            {latestPost ? `Mais recente: ${latestPost.title}` : "Escreva o primeiro e apareça mais na busca."}
          </p>
        </Link>

        <Link href={`${siteRoot}?vista=ia`} className="bento-card bento-tile bento-tile-ai">
          <TileHead icon={IconSparkles} label="Textos com IA" />
          <p className="bento-tile-lead">
            {openRequest
              ? "Pausado enquanto a equipe finaliza o seu site. Volta depois da publicação."
              : "Sugestões de texto a partir dos seus 3 PDFs. Você revisa antes de aplicar."}
          </p>
        </Link>

        <Link href="/app/profile" className="bento-card bento-tile">
          <TileHead icon={IconUser} label="Seu perfil" />
          <div className="bento-profile">
            <AvatarImage
              src={professional?.photo_url}
              className="bento-avatar"
              emptyClassName="bento-avatar-empty"
            />
            <ProgressRing value={profileRatio} size={52} label={`${Math.round(profileRatio * 100)}%`} />
          </div>
          <p className="bento-tile-meta">
            {profileMissing === 0
              ? "Perfil completo"
              : `${profileMissing} ${profileMissing > 1 ? "informações faltando" : "informação faltando"}`}
          </p>
        </Link>
      </div>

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

function TileHead({
  icon: Icon,
  label,
}: {
  icon: ComponentType<IconProps>;
  label: string;
}) {
  return (
    <span className="bento-tile-head">
      <span className="bento-tile-icon" aria-hidden="true">
        <Icon size={17} />
      </span>
      <span className="bento-tile-label">{label}</span>
      <IconArrowRight size={14} className="bento-tile-arrow" />
    </span>
  );
}
