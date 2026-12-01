import type { Metadata } from "next";

import { ReleaseAccessForm } from "@/app/(admin)/admin/professionals/liberar/release-access-form";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { requireAdminRole } from "@/lib/auth/admin";

export const instant = false;

export const metadata: Metadata = {
  title: "Liberar acesso · MindCare",
};

export default async function ReleaseAccessPage() {
  await requireAdminRole("admin");

  return (
    <PortalPage>
      <PortalPageHeader
        backHref="/admin/professionals"
        backLabel="Profissionais"
        kicker="Primeiro acesso"
        title="Liberar acesso"
        lead="Só o e-mail. O profissional recebe um convite, cria a senha, completa o cadastro e começa o site pelos documentos da mentoria."
      />
      <ReleaseAccessForm />
    </PortalPage>
  );
}
