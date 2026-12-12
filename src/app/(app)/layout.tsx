import { Suspense, type ReactNode } from "react";
import { Fraunces, Manrope } from "next/font/google";

import { signOut } from "@/app/login/actions";
import { PortalPageSkeleton, ProfessionalShell } from "@/components/portal";
import "@/components/portal/portal.css";
import { requireProfessional } from "@/lib/auth/professional";
import { pickPrimarySite, resolveOnboardingState } from "@/lib/onboarding/state";
import { getMyProfessional } from "@/lib/professionals/queries";
import { listMySites } from "@/lib/sites/queries";

export const instant = false;

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-portal-display",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-portal-sans",
});

export default function AppGroupLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AppLoading />}>
      <AppGate>{children}</AppGate>
    </Suspense>
  );
}

function AppLoading() {
  return (
    <div className={`${display.variable} ${sans.variable} portal-root`}>
      <PortalPageSkeleton variant="list" />
    </div>
  );
}

async function AppGate({ children }: { children: ReactNode }) {
  const access = await requireProfessional();

  if (access.status === "denied") {
    return (
      <div className={`${display.variable} ${sans.variable} portal-root`}>
        <PortalDenied />
      </div>
    );
  }

  const professional = await getMyProfessional();
  const onboarding = await resolveOnboardingState(professional);

  // Enquanto o onboarding está ativo, o proxy já prende em /app/onboarding/*.
  // Aqui só tiramos a sidebar — sem redirect por pathname (evita loop).
  if (onboarding.status === "active") {
    return (
      <div className={`${display.variable} ${sans.variable} portal-root`}>
        {children}
      </div>
    );
  }

  // O grupo "Meu site" do menu aponta para o site principal.
  const primary = professional ? pickPrimarySite(await listMySites(professional.id)) : null;

  return (
    <div className={`${display.variable} ${sans.variable} portal-root`}>
      <ProfessionalShell
        profile={access.profile}
        siteId={primary?.id ?? null}
        siteLive={Boolean(primary?.live_publication_id)}
      >
        {children}
      </ProfessionalShell>
    </div>
  );
}

function PortalDenied() {
  return (
    <main className="portal-denied">
      <p className="portal-kicker">Portal</p>
      <h1 className="portal-title">Sem acesso ao portal</h1>
      <p className="portal-lead" style={{ marginInline: "auto" }}>
        Esta conta não está vinculada a um profissional ativo.
      </p>
      <form action={signOut}>
        <button type="submit" className="portal-btn portal-btn-ghost">
          Sair
        </button>
      </form>
    </main>
  );
}
