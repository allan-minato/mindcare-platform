"use client";

import { useMemo, useState, type ReactNode } from "react";

import { buildCreatePreviewDocument } from "@/components/site-editor/build-live-document";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type {
  EligibleProfessional,
  SiteTemplateOption,
} from "@/lib/sites/schema";
import { isTemplateKey, type TemplateKey } from "@/lib/templates/registry";
import { SegmentedTab } from "@/components/portal/segmented-tab";

type CreateSiteWorkspaceProps = {
  professionals: EligibleProfessional[];
  templates: SiteTemplateOption[];
  professionalId: string;
  templateKey: string;
  slug: string;
  header?: ReactNode;
  children: ReactNode;
};

export function CreateSiteWorkspace({
  professionals,
  templates,
  professionalId,
  templateKey,
  slug,
  header,
  children,
}: CreateSiteWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");

  const professional = useMemo(
    () =>
      professionals.find((item) => item.id === professionalId) ??
      professionals[0],
    [professionalId, professionals],
  );

  const resolvedTemplate: TemplateKey = isTemplateKey(templateKey)
    ? templateKey
    : templates[0]?.key && isTemplateKey(templates[0].key)
      ? templates[0].key
      : "acolhedor";

  const previewDocument = useMemo(() => {
    if (!professional) {
      return null;
    }
    return buildCreatePreviewDocument({
      templateKey: resolvedTemplate,
      slug,
      professional: {
        full_name: professional.full_name,
        professional_name: professional.professional_name,
      },
    });
  }, [professional, resolvedTemplate, slug]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--portal-line)] bg-white px-5 py-2 lg:hidden">
        <SegmentedTab
          active={mobileTab === "form"}
          onClick={() => setMobileTab("form")}
        >
          Configuração
        </SegmentedTab>
        <SegmentedTab
          active={mobileTab === "preview"}
          onClick={() => setMobileTab("preview")}
        >
          Prévia do template
        </SegmentedTab>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,29rem)_minmax(0,1fr)] xl:grid-cols-[minmax(25rem,33rem)_minmax(0,1fr)]">
        <div
          className={`min-h-0 overflow-y-auto px-5 pb-8 pt-5 sm:px-6 ${
            mobileTab === "form" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
            {header}
            {children}
          </div>
        </div>

        <div
          className={`min-h-[70vh] border-t border-[var(--portal-line)] bg-[var(--portal-paper-subtle)] px-3 pb-3 pt-1 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:max-h-[calc(100dvh-58px)] lg:border-t-0 lg:border-l ${
            mobileTab === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          {previewDocument ? (
            <LiveSitePreview
              document={previewDocument}
              badge="Prévia do template"
              className="h-full"
            />
          ) : (
            <p className="p-6 text-sm text-[var(--portal-muted)]">
              Selecione um profissional para ver a prévia.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
