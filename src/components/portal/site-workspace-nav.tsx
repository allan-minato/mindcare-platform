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
  /** Domínios só no admin por enquanto. */
  showDomains?: boolean;
};

const AREA_META: Record<
  SiteWorkspaceArea,
  { label: string; icon: ComponentType<IconProps> }
> = {
  editor: { label: "Página inicial", icon: IconLayout },
  visual: { label: "Identidade visual", icon: IconImage },
  ai: { label: "Criar com IA", icon: IconSparkles },
  seo: { label: "SEO", icon: IconSearch },
  blog: { label: "Blog", icon: IconBookOpen },
  domains: { label: "Domínios", icon: IconGlobe },
};

function resolveActive(pathname: string, root: string): SiteWorkspaceArea {
  if (pathname.startsWith(`${root}/visual`)) {
    return "visual";
  }
  if (pathname.startsWith(`${root}/ai`)) {
    return "ai";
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

export function SiteWorkspaceNav({
  siteId,
  basePath,
  showDomains = basePath === "/admin",
}: SiteWorkspaceNavProps) {
  const pathname = usePathname();
  const root = `${basePath}/sites/${siteId}`;
  const active = resolveActive(pathname, root);

  const items: Array<{ area: SiteWorkspaceArea; href: string }> = [
    { area: "editor", href: root },
    { area: "visual", href: `${root}/visual` },
    { area: "ai", href: `${root}/ai` },
    { area: "seo", href: `${root}/seo` },
    { area: "blog", href: `${root}/blog` },
  ];
  if (showDomains) {
    items.push({ area: "domains", href: `${root}/domains` });
  }

  return (
    <nav className="portal-subnav" aria-label="Áreas do site">
      {items.map((item) => {
        const meta = AREA_META[item.area];
        const Icon = meta.icon;
        const isActive = item.area === active;
        return (
          <Link
            key={item.area}
            href={item.href}
            className="portal-subnav-link"
            data-active={isActive ? "true" : undefined}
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
