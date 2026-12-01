import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { completeMyProfile } from "@/app/(app)/app/actions";
import { ProfileSetupWizard } from "@/app/(app)/app/boas-vindas/profile-setup-wizard";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { getMyProfessional } from "@/lib/professionals/queries";
import { isProfileSetupComplete } from "@/lib/professionals/schema";
import { publicSiteUrl } from "@/lib/sites/host";

export const instant = false;

export const metadata: Metadata = {
  title: "Complete seu cadastro · MindCare",
};

type PageProps = {
  searchParams: Promise<{ editar?: string }>;
};

export default async function WelcomePage({ searchParams }: PageProps) {
  const professional = await getMyProfessional();
  if (!professional) {
    notFound();
  }
  const { editar } = await searchParams;
  if (isProfileSetupComplete(professional) && editar !== "1") {
    redirect("/app");
  }

  const office = (professional.office_address ?? {}) as Record<string, string | undefined>;
  // Só para a prévia: o endereço provisório nasce do nome (antes/depois do slug).
  const [addressBefore = "", addressAfter = ""] = publicSiteUrl("__slug__")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
    .split("__slug__");

  return (
    <PortalPage wide>
      <PortalPageHeader
        kicker="Primeiro acesso"
        title="Boas-vindas ao MindCare"
        lead="Em três passos rápidos, a gente monta o topo do seu site. Veja ao lado como ele fica enquanto você preenche. Dá para mudar tudo depois em Meu perfil."
      />
      <ProfileSetupWizard
        action={completeMyProfile}
        address={{ before: addressBefore, after: addressAfter }}
        photoUrl={professional.photo_url}
        initial={{
          fullName: professional.full_name.includes("@") ? "" : professional.full_name,
          professionalName: professional.professional_name ?? "",
          // Pré-seleciona CRP; o controle segmentado sempre mostra uma opção marcada.
          council: professional.council ?? "crp",
          registration: professional.registration_number ?? "",
          specialtyRegistration: professional.specialty_registration ?? "",
          specialty: professional.specialty ?? "",
          modes: professional.attendance_modes ?? [],
          city: office.city ?? "",
          state: office.state ?? "",
          whatsapp: professional.whatsapp ?? "",
        }}
      />
    </PortalPage>
  );
}
