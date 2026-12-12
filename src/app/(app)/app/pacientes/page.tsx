import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { GestaoDemoNotice, GestaoSurface } from "@/components/portal/gestao-view";

export const metadata: Metadata = { title: "Pacientes · MindCare" };

export default function Page() {
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Pacientes" lead="Quem você acompanha, quem chegou pelo site e o que cada pessoa vê no portal." />
      <GestaoDemoNotice />
      <GestaoSurface tabs={[{ slug: "contatos", label: "Pacientes" }, { slug: "crm", label: "Interessados" }, { slug: "portal-paciente", label: "Portal do paciente" }]} />
    </PortalPage>
  );
}
