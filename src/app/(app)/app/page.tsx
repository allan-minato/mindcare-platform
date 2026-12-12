import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { CSSProperties } from "react";

import { LaunchCelebration } from "@/app/(app)/app/launch-celebration";
import { LAUNCH_SEEN_COOKIE } from "@/app/(app)/app/launch-cookie";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { PortalPage } from "@/components/portal";
import { InteractiveBetaMock } from "@/components/portal/beta-mock-interactive";
import { GestaoDemoNotice } from "@/components/portal/gestao-view";
import {
  IconArrowRight,
  IconExternalLink,
  IconLayout,
  IconSparkles,
} from "@/components/portal/icons";
import { SiteThumb } from "@/components/site-editor/site-thumb";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { isProfileSetupComplete } from "@/lib/professionals/schema";
import { getMyProfessional } from "@/lib/professionals/queries";
import { publicSiteUrl } from "@/lib/sites/host";
import {
  countPublishedRequests,
  getLatestPublicationRequest,
  isOpenRequest,
  type PublicationRequestStatus,
} from "@/lib/sites/publication-request";
import { getSite, listMySites } from "@/lib/sites/queries";
import { parseSiteTheme, resolveSiteTheme } from "@/lib/sites/theme";

export const instant = false;

export const metadata: Metadata = {
  title: "Início · MindCare",
};

/** A comemoração aparece por até 14 dias depois da publicação. */
const CELEBRATION_DAYS = 14;

const REQUEST_LABEL: Partial<Record<PublicationRequestStatus, string>> = {
  pending: "Pedido enviado. A equipe MindCare começa em breve.",
  in_progress: "A equipe MindCare está finalizando o seu site.",
  awaiting_approval: "Seu site está pronto. Falta só o seu ok para ir ao ar.",
  approved: "Aprovado. A equipe coloca o site no ar em seguida.",
};

/* Etapas mostradas no aviso do site, da ida do pedido até ir ao ar. */
const REQUEST_STEPS: { status: PublicationRequestStatus; label: string }[] = [
  { status: "pending", label: "Pedido" },
  { status: "in_progress", label: "Produção" },
  { status: "awaiting_approval", label: "Seu ok" },
  { status: "approved", label: "No ar" },
];

/* Resumo do financeiro: os mesmos números do painel (modo demonstração). */
const FIN_SUMMARY = {
  month: "Novembro",
  gross: 13800,
  net: 5645,
  bars: [
    { label: "Jul", net: 4837 },
    { label: "Ago", net: 5450 },
    { label: "Set", net: 4172 },
    { label: "Out", net: 6260 },
    { label: "Nov", net: 5645 },
  ],
};

function publishedRecently(iso: string) {
  const at = Date.parse(iso);
  return Number.isFinite(at) && Date.now() - at < CELEBRATION_DAYS * 86_400_000;
}

function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

export default async function PortalHomePage() {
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
  const primary =
    [...sites].sort(
      (a, b) =>
        Number(Boolean(b.live_publication_id)) -
        Number(Boolean(a.live_publication_id)),
    )[0] ?? null;

  const [site, latestRequest] = primary
    ? await Promise.all([getSite(primary.id), getLatestPublicationRequest(primary.id)])
    : [null, null];
  const openRequest = isOpenRequest(latestRequest) ? latestRequest : null;

  const isLive = Boolean(site?.live_publication_id);
  const verifiedDomain =
    site?.domains.find((d) => d.is_primary && d.verification_status === "verified") ??
    site?.domains.find((d) => d.verification_status === "verified");
  const publicUrl = site
    ? verifiedDomain
      ? `https://${verifiedDomain.domain}/`
      : publicSiteUrl(site.slug)
    : null;
  const publicHost = publicUrl?.replace(/^https?:\/\//, "").replace(/\/$/, "") ?? null;
  const siteRoot = site ? `/app/sites/${site.id}` : null;

  // Comemoração da publicação também aparece aqui, que é onde ela chega.
  const cookieStore = await cookies();
  const celebrate =
    site &&
    isLive &&
    latestRequest?.status === "published" &&
    publishedRecently(latestRequest.updatedAt) &&
    cookieStore.get(LAUNCH_SEEN_COOKIE)?.value !== latestRequest.id
      ? latestRequest
      : null;
  const publishedCount = celebrate && site ? await countPublishedRequests(site.id) : 0;
  const displayName =
    professional?.professional_name?.trim() || professional?.full_name || profile.fullName;
  const credential =
    professional?.council && professional.registration_number?.trim()
      ? `${professional.council.toUpperCase()} ${professional.registration_number.trim()}`
      : null;

  const accentStyle = site
    ? (() => {
        const resolved = resolveSiteTheme(site.template_key, parseSiteTheme(site.theme));
        return { "--site-accent": resolved.accent, "--site-accent-text": resolved.accentText } as CSSProperties;
      })()
    : undefined;
  const maxNet = Math.max(...FIN_SUMMARY.bars.map((b) => b.net));

  return (
    <PortalPage wide className="home2">
      {openRequest && siteRoot ? (
        <Link href={openRequest.status === "awaiting_approval" ? `${siteRoot}/publicar` : "/app/meu-site"} className="home2-banner" data-status={openRequest.status}>
          <Obj3D kind="globe" size="sm" />
          <span className="home2-banner-text">
            <strong>Seu site</strong>
            <span>{REQUEST_LABEL[openRequest.status] ?? "A equipe MindCare está cuidando da publicação."}</span>
          </span>
          <ol className="home2-steps" aria-label="Etapas da publicação">
            {REQUEST_STEPS.map((step, index) => {
              const current = REQUEST_STEPS.findIndex((x) => x.status === openRequest.status);
              const state = index < current ? "done" : index === current ? "now" : "next";
              return (
                <li key={step.status} data-state={state} aria-current={state === "now" ? "step" : undefined}>
                  <i aria-hidden="true" />
                  <span>{step.label}</span>
                </li>
              );
            })}
          </ol>
          <span className="home2-banner-cta">
            {openRequest.status === "awaiting_approval" ? "Revisar e aprovar" : "Acompanhar"}
            <IconArrowRight size={14} />
          </span>
        </Link>
      ) : null}

      {celebrate && publicUrl && publicHost ? (
        <LaunchCelebration
          requestId={celebrate.id}
          firstLaunch={publishedCount <= 1}
          url={publicUrl}
          host={publicHost}
          name={displayName}
          credential={credential}
        />
      ) : null}

      <section className="home2-day beta-theme beta-theme-meu-dia" aria-label="Seu dia">
        <InteractiveBetaMock slug="meu-dia" greetingName={firstName} agendaHref="/app/agenda" />
      </section>

      <div className="home2-row">
        <Link href="/app/financeiro" className="home2-card home2-fin">
          <span className="home2-card-head">
            <span className="home2-card-label">Financeiro · {FIN_SUMMARY.month}</span>
            <IconArrowRight size={14} className="home2-card-arrow" />
          </span>
          <span className="home2-fin-hero">
            <Obj3D kind="piggy" size="lg" />
            <span className="home2-fin-numbers">
              <span>
                <small>Ficou com você</small>
                <strong className="home2-fin-net">{brl(FIN_SUMMARY.net)}</strong>
              </span>
              <span>
                <small>Entrou no mês</small>
                <strong>{brl(FIN_SUMMARY.gross)}</strong>
              </span>
            </span>
          </span>
          <span className="home2-fin-bars" aria-hidden="true">
            {FIN_SUMMARY.bars.map((bar, index) => (
              <span key={bar.label} data-current={index === FIN_SUMMARY.bars.length - 1 ? "true" : undefined}>
                <i style={{ height: `${(bar.net / maxNet) * 100}%`, animationDelay: `${index * 0.08}s` }} />
                <small>{bar.label}</small>
              </span>
            ))}
          </span>
          <span className="home2-card-foot">O que ficou com você nos últimos meses · abrir o Financeiro</span>
        </Link>

        {site && siteRoot ? (
          <section className="home2-card home2-site" style={accentStyle} aria-label="Seu site">
            <span className="home2-card-head">
              <Obj3D kind="globe" size="sm" />
              <span className="home2-card-label">Seu site</span>
              <span className="bento-pill" data-live={isLive ? "true" : "false"}>
                <span className="bento-pill-dot" aria-hidden="true" />
                {isLive ? "No ar" : openRequest ? "Com a equipe" : "Em preparação"}
              </span>
            </span>
            <div className="home2-site-body">
              <Link href="/app/meu-site" className="home2-site-thumb" aria-label="Abrir Meu site">
                <SiteThumb
                  templateKey={site.template_key}
                  theme={site.theme}
                  name={site.professional_name}
                  photoUrl={primary?.professional_photo_url || professional?.photo_url || null}
                />
              </Link>
              <div className="home2-site-info">
                <strong>{site.name}</strong>
                {isLive && publicUrl ? (
                  <a href={publicUrl} target="_blank" rel="noreferrer" className="home2-site-url">
                    {publicHost}
                    <IconExternalLink size={12} />
                  </a>
                ) : (
                  <span className="home2-site-url">{publicHost}</span>
                )}
                <p className="home2-site-stat">
                  <IconSparkles size={13} />
                  <span>
                    <b>4 contatos</b> chegaram pelo site este mês. 2 viraram pacientes.
                  </span>
                </p>
              </div>
            </div>
            <span className="home2-site-actions">
              <Link href={siteRoot} className="portal-btn portal-btn-ghost portal-btn-sm">
                <IconLayout size={14} />
                <span>Editar site</span>
              </Link>
              <Link href={`${siteRoot}/blog/new`} className="portal-btn portal-btn-ghost portal-btn-sm">
                Escrever artigo
              </Link>
            </span>
          </section>
        ) : (
          <Link href="/app/meu-site" className="home2-card home2-site home2-site-empty">
            <span className="home2-card-head">
              <Obj3D kind="globe" size="sm" />
              <span className="home2-card-label">Seu site</span>
              <IconArrowRight size={14} className="home2-card-arrow" />
            </span>
            <strong>Vamos montar o seu site</strong>
            <span className="home2-card-foot">É por ele que novos pacientes chegam até você.</span>
          </Link>
        )}
      </div>

      <GestaoDemoNotice />
    </PortalPage>
  );
}
