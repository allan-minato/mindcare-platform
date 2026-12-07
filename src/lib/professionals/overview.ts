import "server-only";

import { requireAdmin } from "@/lib/auth/admin";
import {
  JOURNEY_STAGE_META,
  type JourneyFilter,
  type JourneyStage,
  type ProfessionalOverview,
} from "@/lib/professionals/journey";
import { loadSiteIdsByProfessional } from "@/lib/professionals/queries";
import { isProfileSetupComplete, type ProfessionalCouncil } from "@/lib/professionals/schema";
import { PIPELINE_STAGE_META, buildSitePipeline } from "@/lib/sites/pipeline";
import {
  OPEN_REQUEST_STATUSES,
  PUBLICATION_STATUS_META,
  type PublicationRequestStatus,
} from "@/lib/sites/publication-request";
import { listSites } from "@/lib/sites/queries";
import { createClient } from "@/lib/supabase/server";

type ProfessionalRow = {
  id: string;
  full_name: string;
  council: string | null;
  registration_number: string | null;
  specialty: string | null;
  email: string | null;
  status: ProfessionalOverview["status"];
  onboarding_completed_at: string | null;
  updated_at: string;
};

type AccessRow = { professional_id: string; email: string; invited_at: string };
type RequestRow = { site_id: string; status: PublicationRequestStatus; created_at: string };

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  timeZone: "America/Sao_Paulo",
});

function formatShortDate(value: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : shortDate.format(date);
}

function ageLabel(value: string, now: number) {
  const days = Math.max(0, Math.floor((now - new Date(value).getTime()) / 86_400_000));
  if (days === 0) return "hoje";
  if (days === 1) return "há 1 dia";
  return `há ${days} dias`;
}

/**
 * Visão da aba "Profissionais": em que ponto cada profissional está (acesso,
 * passo a passo, site, pedido de publicação) e qual a próxima ação da equipe.
 */
export async function listProfessionalsOverview(): Promise<ProfessionalOverview[]> {
  await requireAdmin();
  const supabase = await createClient();

  const [professionalsResult, accessResult, siteIds, sites, requestsResult] = await Promise.all([
    supabase
      .from("professionals")
      .select(
        "id, full_name, council, registration_number, specialty, email, status, onboarding_completed_at, updated_at",
      )
      .order("full_name", { ascending: true }),
    supabase.from("professional_users").select("professional_id, email, invited_at"),
    loadSiteIdsByProfessional(supabase),
    listSites(),
    supabase
      .from("publication_requests")
      .select("site_id, status, created_at")
      .in("status", [...OPEN_REQUEST_STATUSES])
      .order("created_at", { ascending: true }),
  ]);

  if (professionalsResult.error) {
    throw new Error("Não foi possível carregar os profissionais.");
  }

  const access = new Map(
    ((accessResult.data ?? []) as AccessRow[]).map((row) => [row.professional_id, row]),
  );
  const chosenSiteIds = new Set(siteIds.values());
  const pipeline = new Map(
    (await buildSitePipeline(sites.filter((site) => chosenSiteIds.has(site.id)))).map((site) => [
      site.id,
      site,
    ]),
  );
  const requests = new Map<string, RequestRow>();
  for (const row of (requestsResult.data ?? []) as RequestRow[]) {
    if (!requests.has(row.site_id)) requests.set(row.site_id, row);
  }

  const now = Date.now();

  return ((professionalsResult.data ?? []) as ProfessionalRow[]).map((row) => {
    const profile = access.get(row.id);
    const setupPending = !isProfileSetupComplete({
      full_name: row.full_name,
      council: row.council as ProfessionalCouncil | null,
      registration_number: row.registration_number,
      specialty: row.specialty,
    });
    const siteId = siteIds.get(row.id) ?? null;
    const site = siteId ? pipeline.get(siteId) : undefined;
    const request = siteId ? requests.get(siteId) : undefined;
    const profileHref = `/admin/professionals/${row.id}`;
    const siteHref = siteId ? `/admin/sites/${siteId}` : null;

    let stage: JourneyStage;
    let detail: string;
    let needsTeam = false;
    let filter: JourneyFilter | null;
    let action: ProfessionalOverview["action"];

    if (row.status === "archived") {
      stage = "archived";
      detail = "Fora da operação";
      filter = null;
      action = siteHref ? { label: "Abrir site", href: siteHref } : null;
    } else if (!profile) {
      stage = "no_access";
      detail = "Ainda não recebeu convite";
      needsTeam = true;
      filter = "access";
      action = { label: "Convidar", href: profileHref, write: true };
    } else if (setupPending) {
      stage = "first_access";
      detail = `Convite enviado em ${formatShortDate(profile.invited_at)}`;
      filter = "access";
      action = { label: "Ver convite", href: profileHref };
    } else if (request && siteHref) {
      stage = "request";
      needsTeam = request.status !== "awaiting_approval";
      detail = `${PUBLICATION_STATUS_META[request.status].label} · ${ageLabel(request.created_at, now)}`;
      filter = needsTeam ? "team" : "building";
      action = { label: "Ver pedido", href: siteHref };
    } else if (site?.live_publication_id && siteHref) {
      stage = "live";
      detail = site.published_at ? `Publicado em ${formatShortDate(site.published_at)}` : "Publicado";
      filter = "live";
      action = { label: "Abrir site", href: siteHref };
    } else {
      stage = row.onboarding_completed_at ? "building" : "onboarding";
      detail = site ? `Site: ${PIPELINE_STAGE_META[site.stage].label.toLowerCase()}` : "Ainda sem site";
      filter = "building";
      action = siteHref
        ? { label: "Abrir site", href: siteHref }
        : { label: "Criar site", href: `/admin/sites/new?professionalId=${row.id}`, write: true };
    }

    return {
      id: row.id,
      name: setupPending ? profile?.email ?? row.email ?? row.full_name : row.full_name,
      setupPending,
      council: row.council,
      registrationNumber: row.registration_number,
      email: profile?.email ?? row.email,
      status: row.status,
      updatedAt: row.updated_at,
      stage,
      detail: detail || JOURNEY_STAGE_META[stage].label,
      needsTeam,
      filter,
      siteId,
      action,
    };
  });
}
