import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { FinanceiroDashboard } from "@/components/gestao/financeiro-dashboard";
import { GestaoDemoNotice } from "@/components/portal/gestao-view";
import { requireProfessionalProfile } from "@/lib/auth/professional";

export const metadata: Metadata = { title: "Financeiro · MindCare" };
export const instant = false;

export default async function Page() {
  const profile = await requireProfessionalProfile();
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Financeiro" lead="Quanto entra, quanto sai e o que sobra no consultório." />
      <GestaoDemoNotice />
      <FinanceiroDashboard professional={profile.fullName} />
    </PortalPage>
  );
}
