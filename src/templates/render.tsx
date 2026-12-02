import type { ReactNode } from "react";

import type { SiteDocument } from "@/lib/sites/document";
import { AcolhedorTemplate } from "@/templates/acolhedor/index";
import { AssinaturaTemplate } from "@/templates/assinatura/index";
import { MinimalistaTemplate } from "@/templates/minimalista/index";
import { PremiumTemplate } from "@/templates/premium/index";
import { RevistaTemplate } from "@/templates/revista/index";
import { PREVIEW_BANNER_CLASS } from "@/templates/shared";

type TemplateRendererProps = {
  document: SiteDocument;
  mode?: "preview" | "public";
  /** Prefixo de rotas internas (ex.: `/preview/{siteId}`). */
  basePath?: string;
  banner?: ReactNode;
};

function PreviewBanner() {
  return <div className={PREVIEW_BANNER_CLASS}>Prévia · não indexada</div>;
}

export function TemplateRenderer({
  document,
  mode = "public",
  basePath = "",
  banner,
}: TemplateRendererProps) {
  const previewBanner =
    banner ?? (mode === "preview" ? <PreviewBanner /> : null);

  switch (document.site.template.key) {
    case "minimalista":
      return (
        <MinimalistaTemplate
          document={document}
          banner={previewBanner}
          basePath={basePath}
        />
      );
    case "assinatura":
      return (
        <AssinaturaTemplate
          document={document}
          banner={previewBanner}
          basePath={basePath}
        />
      );
    case "revista":
      return (
        <RevistaTemplate
          document={document}
          banner={previewBanner}
          basePath={basePath}
        />
      );
    case "premium":
      return (
        <PremiumTemplate
          document={document}
          banner={previewBanner}
          basePath={basePath}
        />
      );
    case "acolhedor":
    default:
      return (
        <AcolhedorTemplate
          document={document}
          banner={previewBanner}
          basePath={basePath}
        />
      );
  }
}
