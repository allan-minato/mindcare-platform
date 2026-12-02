import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DomainWizard } from "@/app/(app)/app/sites/[id]/domains/domain-wizard";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { publicSiteUrl } from "@/lib/sites/host";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Endereço do site · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

/**
 * Endereço do site para o profissional: o endereço gratuito de hoje e o
 * passo a passo para ligar um domínio próprio. Por enquanto é demonstração
 * (módulo BETA): nada é salvo nem verificado de verdade.
 */
export default async function AppSiteDomainsPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const site = await getSite(id);

  if (!site || site.professional_id !== profile.professionalId) {
    notFound();
  }

  const active = site.domains.find(
    (domain) => domain.is_primary && domain.verification_status === "verified",
  );

  return (
    <PortalPage className="domain-page">
      <PortalPageHeader
        compact
        title="Endereço do site"
        lead="Seu site já funciona num endereço gratuito. Quando quiser, ligue um endereço só seu, como marinaduarte.com.br."
        meta={<span className="beta-pill">Demonstração</span>}
      />

      <DomainWizard
        platformUrl={publicSiteUrl(site.slug)}
        activeDomain={active?.domain ?? null}
        isLive={Boolean(site.live_publication_id)}
        professionalName={site.professional_name || profile.fullName}
      />
    </PortalPage>
  );
}
