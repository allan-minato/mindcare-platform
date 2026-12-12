import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { GestaoDemoNotice, GestaoSurface } from "@/components/portal/gestao-view";

export const metadata: Metadata = { title: "Agenda · MindCare" };

export default function Page() {
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Agenda" lead="Sua semana com confirmações, salas e horários livres." />
      <GestaoDemoNotice />
      <GestaoSurface tabs={[{ slug: "agendamento", label: "Agenda" }]} />
    </PortalPage>
  );
}
