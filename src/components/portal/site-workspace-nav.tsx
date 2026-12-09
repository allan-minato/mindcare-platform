"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";

import {
  IconBookOpen,
  IconGlobe,
  IconImage,
  IconLayout,
  IconSearch,
  IconSparkles,
  type IconProps,
} from "@/components/portal/icons";

export type SiteWorkspaceArea =
  | "editor"
  | "visual"
  | "ai"
  | "seo"
  | "blog"
  | "domains";

type SiteWorkspaceNavProps = {
  siteId: string;
  basePath: "/admin" | "/app";
  /** Endereço do site (domínio próprio). */
  showDomains?: boolean;
};

export const SITE_AREA_META: Record<
  SiteWorkspaceArea,
  { label: string; hint: string; icon: ComponentType<IconProps> }
> = {
  editor: {
    label: "Textos e seções",
    hint: "Escreva, ordene e mostre as seções",
    icon: IconLayout,
  },
  visual: {
    label: "Identidade visual",
    hint: "Direções, fotos, cores e fontes",
    icon: IconImage,
  },
  ai: {
    label: "IA e documentos",
    hint: "Documentos e propostas de conteúdo",
    icon: IconSparkles,
  },
  seo: { label: "Aparecer no Google", hint: "Busca, região e link no WhatsApp", icon: IconSearch },
  blog: { label: "Blog", hint: "Artigos do site", icon: IconBookOpen },
  domains: { label: "Endereço do site", hint: "Seu domínio próprio", icon: IconGlobe },
};

export function resolveSiteArea(
  pathname: string,
  root: string,
): SiteWorkspaceArea {
  if (pathname.startsWith(`${root}/visual`)) {
    return "visual";
  }
  if (pathname.startsWith(`${root}/ai`)) {
    // A revisão das propostas faz parte de "Textos e seções".
    return "editor";
  }
  if (pathname.startsWith(`${root}/seo`)) {
    return "seo";
  }
  if (pathname.startsWith(`${root}/blog`)) {
    return "blog";
  }
  if (pathname.startsWith(`${root}/domains`)) {
    return "domains";
  }
  return "editor";
}

export function siteWorkspaceItems(
  siteId: string,
  basePath: "/admin" | "/app",
  showDomains: boolean,
): Array<{ area: SiteWorkspaceArea; href: string }> {
  const root = `${basePath}/sites/${siteId}`;
  const items: Array<{ area: SiteWorkspaceArea; href: string }> = [
    { area: "editor", href: root },
    { area: "visual", href: `${root}/visual` },
    { area: "seo", href: `${root}/seo` },
    { area: "blog", href: `${root}/blog` },
  ];
  if (showDomains) {
    items.push({ area: "domains", href: `${root}/domains` });
  }
  return items;
}

/**
 * Abas horizontais das áreas do site. No desktop o menu lateral já mostra
 * essas áreas, então esta barra só aparece em telas menores (ver portal.css).
 */
export function SiteWorkspaceNav({
  siteId,
  basePath,
  showDomains = true,
}: SiteWorkspaceNavProps) {
  const pathname = usePathname();
  const root = `${basePath}/sites/${siteId}`;
  const active = resolveSiteArea(pathname, root);
  const items = siteWorkspaceItems(siteId, basePath, showDomains);

  return (
    <nav className="portal-subnav" aria-label="Áreas do site">
      {items.map((item) => {
        const meta = SITE_AREA_META[item.area];
        const Icon = meta.icon;
        const isActive = item.area === active;
        return (
          <Link
            key={item.area}
            href={item.href}
            className="portal-subnav-link"
            data-active={isActive ? "true" : undefined}
            data-feature={item.area === "blog" ? "true" : undefined}
            aria-current={isActive ? "page" : undefined}
            prefetch
          >
            <Icon size={15} />
            <span>{meta.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
