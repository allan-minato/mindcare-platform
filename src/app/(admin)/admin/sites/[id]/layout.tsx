import type { ReactNode } from "react";

import { SiteWorkspaceNav } from "@/components/portal";
import { RegisterSiteNav } from "@/components/portal/site-nav-context";
import { getSiteSummary } from "@/lib/sites/queries";

type LayoutProps = {
  children: ReactNode;
  params: Promise<{ id: string }>;
};

export default async function AdminSiteWorkspaceLayout({
  children,
  params,
}: LayoutProps) {
  const { id } = await params;
  const site = await getSiteSummary(id);

  return (
    <div className="portal-site-workspace">
      {site ? (
        <RegisterSiteNav
          site={{
            id: site.id,
            name: site.name,
            isLive: site.isLive,
            basePath: "/admin",
            backHref: "/admin/sites",
            backLabel: "Todos os sites",
            showDomains: true,
          }}
        />
      ) : null}
      {/* Só em telas menores: no desktop as áreas ficam no menu lateral. */}
      <div className="portal-workspace-bar">
        <SiteWorkspaceNav siteId={id} basePath="/admin" />
      </div>
      {children}
    </div>
  );
}
