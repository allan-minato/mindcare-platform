import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { GestaoDemoNotice, GestaoSurface } from "@/components/portal/gestao-view";

export const metadata: Metadata = { title: "Mensagens · MindCare" };

export default function Page() {
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader compact title="Mensagens" lead="Lembretes e respostas pelo WhatsApp, com o seu tom." />
      <GestaoDemoNotice />
      <GestaoSurface tabs={[{ slug: "whatsapp", label: "WhatsApp" }]} />
    </PortalPage>
  );
}
