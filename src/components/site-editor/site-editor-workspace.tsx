"use client";

import { useMemo, useState, type ReactNode } from "react";

import {
  buildLiveDocument,
  type LiveEditorSection,
} from "@/components/site-editor/build-live-document";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { SegmentedTab } from "@/components/portal/segmented-tab";

type MobileTab = "edit" | "preview";

type SiteEditorWorkspaceProps = {
  baseDocument: SiteDocument;
  sections: LiveEditorSection[];
  fullPreviewHref?: string;
  focusSectionKey?: string | null;
  header?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
};

export function SiteEditorWorkspace({
  baseDocument,
  sections,
  fullPreviewHref,
  focusSectionKey,
  header,
  aside,
  children,
}: SiteEditorWorkspaceProps) {
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const liveDocument = useMemo(
    () => buildLiveDocument(baseDocument, sections),
    [baseDocument, sections],
  );

  return (
    <div className="site-editor-workspace flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--portal-line)] bg-white px-5 py-2 lg:hidden">
        <SegmentedTab
          active={mobileTab === "edit"}
          onClick={() => setMobileTab("edit")}
        >
          Editar conteúdo
        </SegmentedTab>
        <SegmentedTab
          active={mobileTab === "preview"}
          onClick={() => setMobileTab("preview")}
        >
          Prévia ao vivo
        </SegmentedTab>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,29rem)_minmax(0,1fr)] xl:grid-cols-[minmax(25rem,33rem)_minmax(0,1fr)]">
        <div
          className={`min-h-0 px-5 pb-8 pt-5 sm:px-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
            {header}
            {aside}
            {children}
          </div>
        </div>

        <div
          data-tour="previa"
          className={`min-h-[70vh] border-t border-[var(--portal-line)] bg-[var(--portal-paper-subtle)] px-3 pb-3 pt-1 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:max-h-[calc(100dvh-58px)] lg:border-t-0 lg:border-l ${
            mobileTab === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <LiveSitePreview
            document={liveDocument}
            fullPreviewHref={fullPreviewHref}
            focusSectionKey={focusSectionKey}
            className="h-full"
          />
        </div>
      </div>
    </div>
  );
}
