import Link from "next/link";

import { updateSiteSeo } from "@/app/(admin)/admin/sites/seo-actions";
import { SiteSeoForm } from "@/app/(admin)/admin/sites/site-seo-form";
import { PortalSection } from "@/components/portal";
import { IconArrowRight, IconSearch } from "@/components/portal/icons";
import { SeoChecklist } from "@/components/seo/seo-checklist";
import { SeoCrawlLinks } from "@/components/seo/seo-crawl-links";
import { SeoGoogleSummary } from "@/components/seo/seo-google-summary";
import { professionalDisplayName, type SiteDocument } from "@/lib/sites/document";
import { publicSiteUrl } from "@/lib/sites/host";
import {
  buildSeoChecklist,
  officeCityFromProfessional,
  officeRegionFromProfessional,
  publishedCanonicalUrl,
  resolveServiceScope,
  seoFromDocument,
  siteSeoFromRecord,
  summarizeSeoChecklist,
  type SeoChecklistResolvePaths,
} from "@/lib/sites/seo";
import { buildSearchTerms } from "@/lib/sites/seo-terms";
import type { SiteDetail } from "@/lib/sites/schema";

type SeoStudioProps = {
  site: SiteDetail;
  baseDocument: SiteDocument;
  portal: "admin" | "app";
  resolve: SeoChecklistResolvePaths;
};

/** Anel de progresso no estilo dos cards do portal. */
function ScoreRing({ percent }: { percent: number }) {
  return (
    <span className="seo-health-ring" aria-hidden="true">
      <svg viewBox="0 0 36 36">
        <path
          className="seo-health-ring-bg"
          d="M18 2.5a15.5 15.5 0 1 1 0 31 15.5 15.5 0 1 1 0-31"
        />
        <path
          className="seo-health-ring-fg"
          strokeDasharray={`${percent}, 100`}
          d="M18 2.5a15.5 15.5 0 1 1 0 31 15.5 15.5 0 1 1 0-31"
        />
      </svg>
      <span>{percent}%</span>
    </span>
  );
}

export function SeoStudio({ site, baseDocument, portal, resolve }: SeoStudioProps) {
  const sections = site.home_page?.sections ?? [];
  const live = Boolean(site.live_publication_id);
  const primaryDomain = site.domains.find(
    (domain) => domain.is_primary && domain.verification_status === "verified",
  );
  const hostLabel =
    primaryDomain?.domain ??
    publicSiteUrl(site.slug).replace(/^https?:\/\//, "").replace(/\/$/, "");
  const publicOrigin = publishedCanonicalUrl(
    { slug: site.slug, primary_domain: primaryDomain?.domain ?? null },
    "/",
  ).replace(/\/$/, "");

  const seoFields = siteSeoFromRecord(site.seo);
  const derived = seoFromDocument(baseDocument);
  const checklist = buildSeoChecklist({
    seo: site.seo,
    document: baseDocument,
    sections: sections.map((section) => ({
      module_key: section.module_key,
      is_visible: section.is_visible,
      content: section.content,
    })),
    hasVerifiedDomain: site.domains.some(
      (domain) => domain.verification_status === "verified",
    ),
    isLive: live,
    hasPendingChanges: site.has_pending_changes,
    resolve,
  });
  const summary = summarizeSeoChecklist(checklist);

  const professional = baseDocument.professional;
  const profileCity = officeCityFromProfessional(professional.office_address);
  const profileRegion = officeRegionFromProfessional(professional.office_address);
  const areasSection = sections.find((section) => section.module_key === "specialties");
  const areas = Array.isArray(areasSection?.content.items)
    ? (areasSection.content.items as unknown[]).filter(
        (item): item is string => typeof item === "string",
      )
    : [];
  const searchTerms = buildSearchTerms({
    council: professional.council,
    areas,
    city: seoFields.locality ?? profileCity,
    serviceScope: resolveServiceScope(seoFields.service_scope, professional.attendance_modes),
  });

  return (
    <div className="seo-studio">
      <section className="ai-next seo-health mc-card-rise" aria-label="Sua presença no Google" data-tour="saude">
        <div className="ai-next-top">
          <ScoreRing percent={summary.percent} />
          <div className="ai-next-text">
            <span className="ai-next-eyebrow">
              {summary.next ? "Sua presença no Google · próximo ajuste" : "Sua presença no Google"}
            </span>
            <h2 className="ai-next-title">
              {summary.next ? summary.next.label : "Tudo pronto para ser encontrado"}
            </h2>
            <p className="ai-next-desc">
              {summary.next
                ? (summary.next.hint ?? "Este é o próximo ajuste que mais ajuda.")
                : `${summary.done} de ${summary.total} itens prontos. Revise quando mudar algo no atendimento.`}
            </p>
          </div>
          {summary.next?.resolveHref ? (
            <div className="ai-next-actions">
              <Link href={summary.next.resolveHref} className="portal-btn portal-btn-primary mc-press">
                <span>Resolver</span>
                <IconArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <span className="seo-health-icon" aria-hidden="true">
              <IconSearch size={18} />
            </span>
          )}
        </div>
      </section>

      <SiteSeoForm
        action={updateSiteSeo.bind(null, site.id, portal)}
        initial={seoFields}
        fallbackTitle={professionalDisplayName(professional)}
        fallbackDescription={derived.description}
        fallbackImageUrl={`/preview/${site.id}/share-image`}
        siteId={site.id}
        siteHostLabel={hostLabel}
        attendanceModes={professional.attendance_modes}
        profileCity={profileCity}
        profileRegion={profileRegion}
        searchTerms={searchTerms}
        advanced={<SeoCrawlLinks publicOrigin={publicOrigin} isLive={live} />}
      />

      <PortalSection
        title="Como o Google entende você"
        tourId="entende"
        description="O que o site informa ao Google para mostrar você nos resultados."
      >
        <SeoGoogleSummary document={baseDocument} />
      </PortalSection>

      <PortalSection
        title={`Checklist · ${summary.done} de ${summary.total} prontos`}
        description="O que já ajuda o site a ser encontrado e o que ainda falta."
        tourId="checklist"
      >
        <SeoChecklist items={checklist} hideScore />
      </PortalSection>
    </div>
  );
}
