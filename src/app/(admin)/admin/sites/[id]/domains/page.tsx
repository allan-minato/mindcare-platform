import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiteDomainsPanel } from "@/app/(admin)/admin/sites/site-domains-panel";
import {
  PortalPage,
  PortalPageHeader,
  PortalSection,
  StatusChip,
} from "@/components/portal";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import { publicSiteUrl } from "@/lib/sites/host";
import { sitePublicationChipLabel } from "@/lib/sites/publication-label";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Domínios · Site · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminSiteDomainsPage({ params }: PageProps) {
  const admin = await requireAdminProfile();
  const canManage = hasMinRole(admin.role, "admin");
  const { id } = await params;
  const site = await getSite(id);

  if (!site) {
    notFound();
  }

  const isLive = Boolean(site.live_publication_id);
  const hasPendingChanges = site.has_pending_changes;
  const platformUrl = publicSiteUrl(site.slug);
  const verifiedCount = site.domains.filter(
    (domain) => domain.verification_status === "verified",
  ).length;
  const primary = site.domains.find((domain) => domain.is_primary);

  return (
    <PortalPage wide className="seo-page">
      <PortalPageHeader
        compact
        backHref={`/admin/sites/${id}`}
        backLabel="Voltar ao editor"
        kicker="Domínios"
        title="Domínios e URL pública"
        lead={`${site.name} · host da plataforma e domínio do cliente`}
        meta={
          <StatusChip
            live={isLive}
            pending={hasPendingChanges}
            label={sitePublicationChipLabel({
              isLive,
              hasPendingChanges,
              publishedVersion: site.published_version,
            })}
          />
        }
        actions={
          <Link
            href={`/preview/${id}`}
            target="_blank"
            rel="noreferrer"
            className="portal-btn portal-btn-ghost"
          >
            Ver prévia
          </Link>
        }
      />

      <div className="seo-intro">
        <h2 className="seo-intro-title">Um domínio próprio é opcional</h2>
        <p className="seo-intro-body">
          Todo site já funciona na URL da plataforma. Um domínio próprio (ex.:{" "}
          <code className="seo-code">clinica.com.br</code>) é comprado fora do
          MindCare, no registrador, e depois apontado para a hospedagem.
        </p>
      </div>

      <PortalSection
        title="Passo a passo"
        description="Siga na ordem ao receber ou comprar o domínio do cliente."
      >
        <ol className="seo-guide-steps">
          <li>
            <strong>Compre ou use um domínio existente</strong> em um
            registrador (Registro.br, Cloudflare, GoDaddy etc.).
          </li>
          <li>
            <strong>Cadastre o domínio na hospedagem</strong> (Railway) e aguarde
            o certificado SSL. Planos gratuitos podem não oferecer domínio
            customizado; nesse caso, use só a URL da plataforma.
          </li>
          <li>
            <strong>Aponte o DNS</strong> no registrador para a hospedagem, em
            geral com um CNAME ou registro A, conforme a documentação do host.
          </li>
          <li>
            <strong>Adicione o mesmo domínio abaixo</strong> no MindCare.
          </li>
          <li>
            <strong>Marque como verificado só depois</strong> que{" "}
            <code className="seo-code">https://seudominio.com</code> abrir o
            site de verdade. A verificação é uma confirmação manual da equipe:
            o sistema não testa o DNS.
          </li>
          <li>
            <strong>Defina o principal</strong> se houver mais de um domínio. O
            principal é preferido como URL pública, desde que também esteja
            verificado.
          </li>
          <li>
            <strong>Garanta que o site esteja publicado.</strong> Com um domínio
            verificado, a URL pública passa a ser a do domínio próprio.
          </li>
        </ol>
      </PortalSection>

      <PortalSection
        title="Resumo deste site"
        description="Estado atual dos hosts."
      >
        <div className="grid gap-2">
          <p className="portal-hint">
            <strong>URL da plataforma (já funciona):</strong>{" "}
            <a
              href={platformUrl}
              target="_blank"
              rel="noreferrer"
              className="underline-offset-4 hover:underline"
            >
              {platformUrl}
            </a>
          </p>
          <p className="portal-hint">
            <strong>Domínios verificados:</strong> {verifiedCount}
            {primary ? ` · principal: ${primary.domain}` : null}
            {verifiedCount === 0
              ? " · nenhum domínio próprio verificado ainda"
              : null}
          </p>
        </div>
      </PortalSection>

      <PortalSection
        title="Gerenciar domínios"
        description="Cadastre o host do cliente só depois de comprar e apontar o DNS. A verificação no MindCare não configura DNS sozinha."
      >
        <SiteDomainsPanel
          siteId={site.id}
          domains={site.domains}
          canManage={canManage}
          platformUrl={platformUrl}
          isLive={isLive}
        />
      </PortalSection>
    </PortalPage>
  );
}
