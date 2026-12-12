import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { GestaoDemoNotice, GestaoSurface } from "@/components/portal/gestao-view";

export const metadata: Metadata = { title: "Financeiro · MindCare" };

export default function Page() {
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Financeiro" lead="Quanto entra, quanto sai e o que sobra no consultório." />
      <GestaoDemoNotice />
      <GestaoSurface tabs={[{ slug: "financeiro", label: "Financeiro" }]} />
    </PortalPage>
  );
}
