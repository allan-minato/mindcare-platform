import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { GestaoDemoNotice, GestaoSurface } from "@/components/portal/gestao-view";

export const metadata: Metadata = { title: "Prontuário · MindCare" };

export default function Page() {
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Prontuário" lead="Evoluções assinadas, resumo antes da sessão e escalas." />
      <GestaoDemoNotice />
      <GestaoSurface tabs={[{ slug: "prontuario", label: "Prontuário" }]} />
    </PortalPage>
  );
}
