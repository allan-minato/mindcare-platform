"use client";

import type { ReactNode } from "react";

import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { pendingFor } from "@/components/gestao/financeiro/pending";

import {
  buildAppNavGroups,
  buildAppNewActions,
  buildAppTabBar,
  PortalShell,
} from "@/components/portal/portal-shell";
import type { ProfessionalAccessProfile } from "@/lib/auth/professional";

export function ProfessionalShell({
  profile,
  siteId,
  siteLive = false,
  children,
}: {
  profile: ProfessionalAccessProfile;
  /** Site principal: alimenta o grupo "Meu site" do menu. */
  siteId?: string | null;
  /** O site principal já está no ar (muda o item "Visão do site"). */
  siteLive?: boolean;
  children: ReactNode;
}) {
  // O número ao lado do Financeiro vem das mesmas pendências do Início.
  const finPending = pendingFor(useLedger(`mindcare:financeiro:v1:${profile.professionalId}`)).length;
  const navGroups = buildAppNavGroups(siteId, siteLive, finPending);

  return (
    <PortalShell
      mode="app"
      userName={profile.fullName}
      userRoleLabel="Profissional"
      navGroups={navGroups}
      newActions={buildAppNewActions(siteId)}
      tabBar={buildAppTabBar(siteId, finPending)}
    >
      {children}
    </PortalShell>
  );
}

/** Mantido para compatibilidade caso importado diretamente. */
export function PortalHeader({
  profile,
}: {
  profile: ProfessionalAccessProfile;
}) {
  return <ProfessionalShell profile={profile}>{null}</ProfessionalShell>;
}
