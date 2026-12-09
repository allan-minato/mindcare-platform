import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BlogStudio } from "@/app/(admin)/admin/sites/blog-studio";
import { PortalPage, PortalPageHeader } from "@/components/portal";
import { IconPlus } from "@/components/portal/icons";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { listSitePosts } from "@/lib/sites/post-queries";
import { getPreviewDocument } from "@/lib/sites/preview";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Blog · Meu site",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function AppSiteBlogPage({ params }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const [site, posts, previewDocument] = await Promise.all([
    getSite(id),
    listSitePosts(id),
    getPreviewDocument(id),
  ]);

  if (!site || site.professional_id !== profile.professionalId) {
    notFound();
  }

  return (
    <PortalPage>
      <PortalPageHeader
        compact
        title="Blog"
        lead="Cada artigo responde a uma dúvida que alguém pesquisa no Google e traz essa pessoa até o seu site."
        actions={
          <>
            <Link
              href={`/preview/${id}/blog`}
              target="_blank"
              rel="noreferrer"
              className="portal-btn portal-btn-ghost"
            >
              Ver o blog
            </Link>
            <Link href={`/app/sites/${id}/blog/new`} className="blog-new-btn">
              <IconPlus size={18} aria-hidden="true" />
              Novo artigo
            </Link>
          </>
        }
      />
      <BlogStudio site={site} posts={posts} previewDocument={previewDocument} portal="app" />
    </PortalPage>
  );
}
