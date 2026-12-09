"use client";

import type { ReactNode } from "react";

import {
  buildAppNavGroups,
  PortalShell,
} from "@/components/portal/portal-shell";
import type { ProfessionalAccessProfile } from "@/lib/auth/professional";

export function ProfessionalShell({
  profile,
  blogHref,
  children,
}: {
  profile: ProfessionalAccessProfile;
  /** Blog do site principal (atalho em destaque no menu). */
  blogHref?: string | null;
  children: ReactNode;
}) {
  const navGroups = buildAppNavGroups(blogHref);

  return (
    <PortalShell
      mode="app"
      userName={profile.fullName}
      userRoleLabel="Profissional"
      navGroups={navGroups}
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
