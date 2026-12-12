import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { AppPreview } from "@/components/portal/app-preview";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getMyProfessional } from "@/lib/professionals/queries";
import { publicSiteUrl } from "@/lib/sites/host";
import { listMySites } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "App no celular · MindCare",
};

/* Prévia do aplicativo que vai ser construído: um celular 3D com as telas
   do app, montadas com os dados da própria profissional. Só demonstração. */
export default async function AppPreviewPage() {
  const profile = await requireProfessionalProfile();
  const [professional, sites] = await Promise.all([getMyProfessional(), listMySites(profile.professionalId)]);
  const primary =
    [...sites].sort((a, b) => Number(Boolean(b.live_publication_id)) - Number(Boolean(a.live_publication_id)))[0] ?? null;
  const name = professional?.professional_name?.trim() || professional?.full_name || profile.fullName;
  const host = primary ? publicSiteUrl(primary.slug).replace(/^https?:\/\//, "").replace(/\/$/, "") : null;

  return (
    <PortalPage wide>
      <PortalPageHeader
        compact
        title="App no celular"
        lead="Uma prévia do aplicativo do MindCare que está sendo construído. Gire o celular e toque nas telas."
      />
      <AppPreview
        name={name}
        firstName={name.split(/\s+/)[0] || name}
        specialty={professional?.specialty ?? null}
        photoUrl={primary?.professional_photo_url || professional?.photo_url || null}
        siteHost={host}
        storageKey={`mindcare:financeiro:v1:${profile.professionalId}`}
      />
    </PortalPage>
  );
}
