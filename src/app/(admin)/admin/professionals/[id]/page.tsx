import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  releaseProfessionalOnboarding,
  setProfessionalStatus,
  updateProfessional,
} from "@/app/(admin)/admin/professionals/actions";
import { InviteAccessPanel } from "@/app/(admin)/admin/professionals/invite-access-panel";
import { ProfessionalForm } from "@/app/(admin)/admin/professionals/professional-form";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { hasMinRole, requireAdminProfile } from "@/lib/auth/admin";
import {
  getProfessional,
  getProfessionalPortalAccess,
  getProfessionalSiteId,
} from "@/lib/professionals/queries";
import { isProfileSetupComplete } from "@/lib/professionals/schema";

export const instant = false;

export const metadata: Metadata = {
  title: "Profissional · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ convite?: string }>;
};

export default async function ProfessionalDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { convite } = await searchParams;
  const admin = await requireAdminProfile();
  const canWrite = hasMinRole(admin.role, "admin");
  const professional = await getProfessional(id);

  if (!professional) {
    notFound();
  }

  const [portalAccess, siteId] = await Promise.all([
    canWrite ? getProfessionalPortalAccess(professional.id) : null,
    getProfessionalSiteId(professional.id),
  ]);

  // Liberado só com o e-mail: o nome provisório é o próprio e-mail.
  const setupPending = !isProfileSetupComplete(professional);
  const action = updateProfessional.bind(null, professional.id);
  const archive = setProfessionalStatus.bind(null, professional.id, "archived");
  const reactivate = setProfessionalStatus.bind(null, professional.id, "active");

  return (
    <PortalPage>
      <PortalPageHeader
        backHref="/admin/professionals"
        backLabel="Voltar"
        kicker="Cadastro"
        title={setupPending ? "Aguardando primeiro acesso" : professional.full_name}
        lead={
          canWrite
            ? undefined
            : "Sua conta pode ver o cadastro, mas não alterar."
        }
        actions={
          canWrite ? (
            <>
              {siteId ? (
                <Link href={`/admin/sites/${siteId}`} className="portal-btn portal-btn-ghost">
                  Abrir site
                </Link>
              ) : professional.status !== "archived" ? (
                <Link
                  href={`/admin/sites/new?professionalId=${professional.id}`}
                  className="portal-btn portal-btn-ghost"
                >
                  Criar site
                </Link>
              ) : null}
              {professional.status === "archived" ? (
                <form action={reactivate}>
                  <button type="submit" className="portal-btn portal-btn-ghost">
                    Reativar
                  </button>
                </form>
              ) : (
                <form action={archive}>
                  <button type="submit" className="portal-btn portal-btn-ghost">
                    Arquivar
                  </button>
                </form>
              )}
            </>
          ) : null
        }
      />

      {convite === "enviado" ? (
        <p role="status" className="portal-success-banner">
          Acesso liberado. O convite foi enviado para {professional.email}.
        </p>
      ) : null}
      {convite === "falhou" ? (
        <p role="alert" className="portal-error">
          O cadastro foi criado, mas o convite não foi enviado. Tente de novo em
          &quot;Convidar acesso&quot; abaixo.
        </p>
      ) : null}

      {canWrite && portalAccess && !professional.onboarding_completed_at ? (
        <section className="onboarding-release" aria-label="Passo a passo inicial">
          <div>
            <p className="onboarding-release-title">No passo a passo inicial</p>
            <p className="onboarding-release-text">
              O portal fica fechado até o profissional enviar o site para publicação. Se ele travou (ex.: vai
              mandar os documentos depois ou a equipe vai montar o site), libere o portal completo.
            </p>
          </div>
          <form action={releaseProfessionalOnboarding.bind(null, professional.id)}>
            <button type="submit" className="portal-btn portal-btn-ghost">
              Liberar portal
            </button>
          </form>
        </section>
      ) : null}

      {canWrite ? (
        <InviteAccessPanel
          professionalId={professional.id}
          defaultEmail={professional.email}
          access={portalAccess}
          setupPending={setupPending}
        />
      ) : null}

      <ProfessionalForm
        professional={professional}
        readOnly={!canWrite}
        action={action}
        studio
      />
    </PortalPage>
  );
}
