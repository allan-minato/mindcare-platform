import type { Metadata } from "next";

import { completeMyProfile } from "@/app/(app)/app/actions";
import { ProfileSetupWizard } from "@/app/(app)/app/boas-vindas/profile-setup-wizard";
import { VisionIntro } from "@/app/(app)/app/onboarding/cadastro/vision-intro";
import { OnboardingWelcome } from "@/app/(app)/app/onboarding/cadastro/welcome";
import { loadOnboardingStep } from "@/lib/onboarding/load";
import { publicSiteUrl } from "@/lib/sites/host";

export const instant = false;

export const metadata: Metadata = {
  title: "Cadastro · Onboarding · MindCare",
};

type PageProps = {
  searchParams: Promise<{ inicio?: string; campo?: string }>;
};

export default async function OnboardingCadastroPage({ searchParams }: PageProps) {
  const { inicio, campo } = await searchParams;
  const { professional } = await loadOnboardingStep("cadastro");
  // Primeiro acesso (nada preenchido ainda): primeiro a apresentação do
  // MindCare, depois o caminho e o que separar, e só então o formulário.
  const untouched =
    !professional.professional_name?.trim() &&
    !professional.registration_number?.trim() &&
    !professional.whatsapp?.trim();
  if (untouched && !inicio && !campo) {
    return <VisionIntro />;
  }
  if (untouched && inicio === "passos") {
    const name = professional.full_name.includes("@") ? "" : professional.full_name;
    return <OnboardingWelcome firstName={name.split(/\s+/)[0] ?? ""} />;
  }
  const office = (professional.office_address ?? {}) as Record<
    string,
    string | undefined
  >;
  const social = (professional.social_links ?? {}) as Record<string, string | undefined>;
  const [addressBefore = "", addressAfter = ""] = publicSiteUrl("__slug__")
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "")
    .split("__slug__");

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Complete seu cadastro</h1>
        <p>
          Em poucos campos montamos o topo do seu site. Dá para ajustar tudo
          depois no perfil.
        </p>
      </header>
      <ProfileSetupWizard
        action={completeMyProfile}
        address={{ before: addressBefore, after: addressAfter }}
        photoUrl={professional.photo_url}
        initialField={typeof campo === "string" ? campo : undefined}
        initial={{
          fullName: professional.full_name.includes("@")
            ? ""
            : professional.full_name,
          professionalName: professional.professional_name ?? "",
          council: professional.council ?? "crp",
          registration: professional.registration_number ?? "",
          specialtyRegistration: professional.specialty_registration ?? "",
          specialty: professional.specialty ?? "",
          modes: professional.attendance_modes ?? [],
          city: office.city ?? "",
          state: office.state ?? "",
          whatsapp: professional.whatsapp ?? "",
          instagram: social.instagram ?? "",
          linkedin: social.linkedin ?? "",
        }}
      />
    </>
  );
}
