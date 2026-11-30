import type { Metadata } from "next";
import Link from "next/link";

import { SitesTable } from "@/app/(admin)/admin/sites/sites-table";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { IconPlus } from "@/components/portal/icons";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import { listSites } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Sites · MindCare",
};

export default async function SitesPage() {
  const admin = await requireAdminProfile();
  const canWrite = hasMinRole(admin.role, "admin");
  const sites = await listSites();

  return (
    <PortalPage wide>
      <PortalPageHeader
        kicker="Presença digital"
        title="Sites"
        lead="Acompanhe os rascunhos, versões publicadas, templates e acesse rapidamente o editor ou a IA de cada site."
        actions={
          canWrite ? (
            <Link href="/admin/sites/new" className="portal-btn portal-btn-primary">
              <IconPlus size={15} />
              <span>Novo site</span>
            </Link>
          ) : null
        }
      />

      <SitesTable sites={sites} canWrite={canWrite} />
    </PortalPage>
  );
}
