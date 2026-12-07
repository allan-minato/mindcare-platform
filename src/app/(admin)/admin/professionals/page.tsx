import type { Metadata } from "next";
import Link from "next/link";

import { ProfessionalsTable } from "@/app/(admin)/admin/professionals/professionals-table";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { IconPlus } from "@/components/portal/icons";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import { listProfessionalsOverview } from "@/lib/professionals/overview";

export const instant = false;

export const metadata: Metadata = {
  title: "Profissionais · MindCare",
};

export default async function ProfessionalsPage() {
  const admin = await requireAdminProfile();
  const canWrite = hasMinRole(admin.role, "admin");
  const professionals = await listProfessionalsOverview();

  return (
    <PortalPage wide>
      <PortalPageHeader
        kicker="Cadastro clínico"
        title="Profissionais"
        lead="Veja onde cada profissional está, do convite ao site no ar, e o que a equipe precisa fazer agora."
        actions={
          canWrite ? (
            <>
              <Link
                href="/admin/professionals/new"
                className="portal-btn portal-btn-ghost"
              >
                Cadastro completo
              </Link>
              <Link
                href="/admin/professionals/liberar"
                className="portal-btn portal-btn-primary"
              >
                <IconPlus size={15} />
                <span>Liberar acesso</span>
              </Link>
            </>
          ) : null
        }
      />

      <ProfessionalsTable professionals={professionals} canWrite={canWrite} />
    </PortalPage>
  );
}
