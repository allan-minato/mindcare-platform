import type { Metadata } from "next";

import { completeMyProfile } from "@/app/(app)/app/actions";
import { ProfileSetupWizard } from "@/app/(app)/app/boas-vindas/profile-setup-wizard";
import { loadOnboardingStep } from "@/lib/onboarding/load";
import { publicSiteUrl } from "@/lib/sites/host";

export const instant = false;

export const metadata: Metadata = {
  title: "Cadastro · Onboarding · MindCare",
};

export default async function OnboardingCadastroPage() {
  const { professional } = await loadOnboardingStep("cadastro");
  const office = (professional.office_address ?? {}) as Record<
    string,
    string | undefined
  >;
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
        }}
      />
    </>
  );
}
