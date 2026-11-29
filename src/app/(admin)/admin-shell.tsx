"use client";

import type { ReactNode } from "react";

import { signOut } from "@/app/login/actions";
import {
  buildAdminNavGroups,
  buildAdminQuickCommands,
  PortalShell,
} from "@/components/portal/portal-shell";
import {
  adminRoleLabel,
  hasMinRole,
  type AdminRole,
} from "@/lib/auth/roles";

type AdminHeaderProfile = {
  id: string;
  fullName: string;
  role: AdminRole;
};

export function AdminShell({
  admin,
  children,
}: {
  admin: AdminHeaderProfile;
  children: ReactNode;
}) {
  const canManageTeam = hasMinRole(admin.role, "super_admin");
  const canWrite = hasMinRole(admin.role, "admin");
  const navGroups = buildAdminNavGroups(canManageTeam);
  const quickCommands = buildAdminQuickCommands(canWrite);

  return (
    <PortalShell
      mode="admin"
      userName={admin.fullName}
      userRoleLabel={adminRoleLabel(admin.role)}
      navGroups={navGroups}
      quickCommands={quickCommands}
    >
      {children}
    </PortalShell>
  );
}

/** Mantido para compatibilidade caso importado diretamente. */
export function AdminHeader({ admin }: { admin: AdminHeaderProfile }) {
  return <AdminShell admin={admin}>{null}</AdminShell>;
}

export function AccessDenied() {
  return (
    <main className="portal-denied">
      <p className="portal-kicker">Admin</p>
      <h1 className="portal-title">Sem acesso ao painel</h1>
      <p className="portal-lead" style={{ marginInline: "auto" }}>
        Esta conta não faz parte da equipe MindCare.
      </p>
      <form action={signOut}>
        <button type="submit" className="portal-btn portal-btn-ghost">
          Sair
        </button>
      </form>
    </main>
  );
}
