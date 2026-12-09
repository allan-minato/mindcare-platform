"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireProfessionalProfile } from "@/lib/auth/professional";
import {
  parseProfessionalForm,
  parseProfileSetupForm,
  toWritePayload,
} from "@/lib/professionals/schema";
import { createClient } from "@/lib/supabase/server";

export type PortalProfessionalActionState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function updateMyProfessional(
  _state: PortalProfessionalActionState,
  formData: FormData,
): Promise<PortalProfessionalActionState> {
  const profile = await requireProfessionalProfile();
  const parsed = parseProfessionalForm(formData);
  if (!parsed.success) {
    return {
      error: "Revise os campos destacados.",
      fieldErrors: flattenFieldErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const payload = toWritePayload(parsed.data);
  // Dono não altera status nem notas internas (trigger + payload).
  const { status: _status, internal_notes: _notes, ...safePayload } = payload;
  void _status;
  void _notes;

  const supabase = await createClient();
  const { error } = await supabase
    .from("professionals")
    .update(safePayload)
    .eq("id", profile.professionalId);

  if (error) {
    return { error: "Não foi possível salvar o perfil." };
  }

  redirect("/app/profile");
}

/** Primeiro acesso: grava o cadastro mínimo e segue para o Início. */
export async function completeMyProfile(
  _state: PortalProfessionalActionState,
  formData: FormData,
): Promise<PortalProfessionalActionState> {
  const profile = await requireProfessionalProfile();
  const parsed = parseProfileSetupForm(formData);
  if (!parsed.success) {
    return {
      error: "Revise os campos destacados.",
      fieldErrors: flattenFieldErrors(parsed.error.flatten().fieldErrors),
    };
  }

  const supabase = await createClient();
  const { data: current } = await supabase
    .from("professionals")
    .select("office_address, email, social_links")
    .eq("id", profile.professionalId)
    .maybeSingle();

  const values = parsed.data;
  // Mantém rua/CEP que a equipe já tenha preenchido.
  const office = {
    ...((current?.office_address as Record<string, string> | null) ?? {}),
  };
  if (values.city) office.city = values.city;
  else delete office.city;
  if (values.state) office.state = values.state;
  else delete office.state;
  // Mantém site e outras redes; só Instagram e LinkedIn vêm deste formulário.
  const social: Record<string, string> = {
    ...((current?.social_links as Record<string, string> | null) ?? {}),
  };
  for (const key of ["instagram", "linkedin"] as const) {
    if (values[key]) social[key] = values[key];
    else delete social[key];
  }

  const { error } = await supabase
    .from("professionals")
    .update({
      full_name: values.full_name,
      professional_name: values.professional_name,
      council: values.council,
      registration_number: values.registration_number,
      specialty_registration:
        values.council === "crm" ? values.specialty_registration : null,
      specialty: values.specialty,
      attendance_modes: values.attendance_modes,
      office_address: office,
      whatsapp: values.whatsapp,
      social_links: social,
      email: current?.email ?? profile.email,
    })
    .eq("id", profile.professionalId);

  if (error) {
    return { error: "Não foi possível salvar o cadastro. Tente de novo." };
  }

  // Já deixa o site criado: o próximo passo é direto o envio dos documentos,
  // sem a tela intermediária de "Começar". Se falhar, essa tela continua
  // existindo como reserva (o onboarding cai nela quando não há site).
  const { data: sites } = await supabase
    .from("sites")
    .select("id")
    .eq("professional_id", profile.professionalId)
    .limit(1);
  if (sites && sites.length === 0) {
    await supabase.rpc("create_my_site");
  }

  revalidatePath("/app", "layout");
  // O onboarding decide o próximo passo (documentos, ou voltar para onde parou).
  redirect("/app/onboarding");
}

export type StartMySiteState = { error?: string };

/** Primeiro acesso: cria o site do profissional (um só) e abre os documentos. */
export async function startMySite(
  _state: StartMySiteState,
  formData: FormData,
): Promise<StartMySiteState> {
  void formData;
  await requireProfessionalProfile();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_my_site");

  if (error || typeof data !== "string") {
    return { error: "Não foi possível começar o site agora. Tente de novo em instantes." };
  }

  revalidatePath("/app", "layout");
  redirect("/app/onboarding/ia");
}

function flattenFieldErrors(
  fieldErrors: Record<string, string[] | undefined>,
): Record<string, string[]> {
  return Object.fromEntries(
    Object.entries(fieldErrors).flatMap(([key, value]) =>
      value ? [[key, value]] : [],
    ),
  );
}
