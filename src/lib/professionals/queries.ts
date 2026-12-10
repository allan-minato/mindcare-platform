import "server-only";

import { requireAdmin } from "@/lib/auth/admin";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import {
  type AttendanceMode,
  type OnboardingProgress,
  type Professional,
  type ProfessionalCouncil,
  type ProfessionalListItem,
  type ProfessionalStatus,
} from "@/lib/professionals/schema";
import { createClient } from "@/lib/supabase/server";

type ProfessionalRow = {
  id: string;
  full_name: string;
  professional_name: string | null;
  council: string | null;
  registration_number: string | null;
  specialty_registration: string | null;
  specialty: string | null;
  bio: string | null;
  education: unknown;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  photo_url: string | null;
  photo_focus: unknown;
  social_links: unknown;
  office_address: unknown;
  attendance_modes: string[] | null;
  status: string;
  internal_notes: string | null;
  onboarding_completed_at: string | null;
  onboarding_progress: unknown;
  created_at: string;
  updated_at: string;
};

export async function listProfessionals(): Promise<ProfessionalListItem[]> {
  await requireAdmin();
  const supabase = await createClient();
  const [{ data, error }, siteIds] = await Promise.all([
    supabase
      .from("professionals")
      .select("id, full_name, council, registration_number, status, updated_at")
      .order("full_name", { ascending: true }),
    loadSiteIdsByProfessional(supabase),
  ]);

  if (error) {
    throw new Error("Não foi possível carregar os profissionais.");
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    full_name: row.full_name,
    council: (row.council as ProfessionalCouncil | null) ?? null,
    registration_number: row.registration_number,
    status: row.status as ProfessionalStatus,
    updated_at: row.updated_at,
    site_id: siteIds.get(row.id) ?? null,
  }));
}

/**
 * Site de cada profissional. O portal trabalha com um site por pessoa:
 * vale o ativo mais recente; sem ativo, o arquivado mais recente.
 */
export async function loadSiteIdsByProfessional(
  supabase: Awaited<ReturnType<typeof createClient>>,
  professionalId?: string,
): Promise<Map<string, string>> {
  let query = supabase
    .from("sites")
    .select("id, professional_id, archived_at, created_at")
    .order("created_at", { ascending: false });
  if (professionalId) {
    query = query.eq("professional_id", professionalId);
  }
  const { data, error } = await query;

  if (error) {
    throw new Error("Não foi possível carregar os sites dos profissionais.");
  }

  const result = new Map<string, string>();
  const archivedOnly = new Map<string, string>();
  for (const site of data ?? []) {
    if (site.archived_at === null) {
      if (!result.has(site.professional_id)) {
        result.set(site.professional_id, site.id);
      }
    } else if (!archivedOnly.has(site.professional_id)) {
      archivedOnly.set(site.professional_id, site.id);
    }
  }
  for (const [professional, siteId] of archivedOnly) {
    if (!result.has(professional)) {
      result.set(professional, siteId);
    }
  }
  return result;
}

/** Site do profissional, quando já existe. */
export async function getProfessionalSiteId(
  professionalId: string,
): Promise<string | null> {
  await requireAdmin();
  const supabase = await createClient();
  const siteIds = await loadSiteIdsByProfessional(supabase, professionalId);
  return siteIds.get(professionalId) ?? null;
}

export async function getProfessional(
  id: string,
): Promise<Professional | null> {
  await requireAdmin();
  return loadProfessionalById(id);
}

export async function getMyProfessional(): Promise<Professional | null> {
  const profile = await requireProfessionalProfile();
  return loadProfessionalById(profile.professionalId);
}

export type ProfessionalPortalAccess = {
  email: string;
  is_active: boolean;
  invited_at: string;
};

export async function getProfessionalPortalAccess(
  professionalId: string,
): Promise<ProfessionalPortalAccess | null> {
  await requireAdmin();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("professional_users")
    .select("email, is_active, invited_at")
    .eq("professional_id", professionalId)
    .maybeSingle();

  if (error) {
    throw new Error("Não foi possível carregar o acesso do portal.");
  }

  if (!data) {
    return null;
  }

  return {
    email: data.email,
    is_active: data.is_active,
    invited_at: data.invited_at,
  };
}

async function loadProfessionalById(
  id: string,
): Promise<Professional | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("professionals")
    .select(
      "id, full_name, professional_name, council, registration_number, specialty_registration, specialty, bio, education, phone, whatsapp, email, photo_url, photo_focus, social_links, office_address, attendance_modes, status, internal_notes, onboarding_completed_at, onboarding_progress, created_at, updated_at",
    )
    .eq("id", id)
    .maybeSingle<ProfessionalRow>();

  if (error) {
    throw new Error("Não foi possível carregar o profissional.");
  }

  if (!data) {
    return null;
  }

  return mapProfessional(data);
}

function mapProfessional(row: ProfessionalRow): Professional {
  return {
    id: row.id,
    full_name: row.full_name,
    professional_name: row.professional_name,
    council: (row.council as ProfessionalCouncil | null) ?? null,
    registration_number: row.registration_number,
    specialty_registration: row.specialty_registration,
    specialty: row.specialty,
    bio: row.bio,
    education: Array.isArray(row.education)
      ? row.education.filter((item): item is string => typeof item === "string")
      : [],
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    photo_url: row.photo_url,
    photo_focus: asPhotoFocus(row.photo_focus),
    social_links: asStringRecord(row.social_links),
    office_address: asStringRecord(row.office_address),
    attendance_modes: Array.isArray(row.attendance_modes)
      ? row.attendance_modes.filter((mode): mode is AttendanceMode =>
          mode === "in_person" || mode === "online",
        )
      : [],
    status: row.status as ProfessionalStatus,
    internal_notes: row.internal_notes,
    onboarding_completed_at: row.onboarding_completed_at,
    onboarding_progress: asOnboardingProgress(row.onboarding_progress),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function asOnboardingProgress(value: unknown): OnboardingProgress {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const source = value as Record<string, unknown>;
  const progress: OnboardingProgress = {};
  for (const key of [
    "model",
    "texts",
    "visual",
    "seo",
    "blog",
    "publish",
    "manual",
  ] as const) {
    if (source[key] === true) {
      progress[key] = true;
    }
  }
  return progress;
}

function asPhotoFocus(value: unknown): { x: number; y: number } | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const { x, y } = value as Record<string, unknown>;
  return typeof x === "number" && typeof y === "number" ? { x, y } : null;
}

function asStringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }

  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" && entry.trim().length > 0) {
      result[key] = entry;
    }
  }
  return result;
}
