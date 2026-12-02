import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { updateMyProfessional } from "@/app/(app)/app/actions";
import { ProfileWorkspace } from "@/app/(app)/app/profile/profile-workspace";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { getMyProfessional } from "@/lib/professionals/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Meu perfil · MindCare",
};

export default async function PortalProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ campo?: string | string[] }>;
}) {
  const { campo } = await searchParams;
  const professional = await getMyProfessional();
  if (!professional) {
    notFound();
  }

  return (
    <PortalPage wide>
      <PortalPageHeader
        title="Meu perfil"
        lead="Essas informações aparecem no seu site. Ao lado, você vê como fica enquanto edita."
      />
      <ProfileWorkspace
        professional={professional}
        action={updateMyProfessional}
        initialField={typeof campo === "string" ? campo : undefined}
      />
    </PortalPage>
  );
}
