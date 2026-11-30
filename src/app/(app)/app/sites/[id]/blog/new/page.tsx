import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { createSitePost } from "@/app/(admin)/admin/sites/blog-actions";
import { BlogPostForm } from "@/app/(admin)/admin/sites/blog-post-form";
import { PortalPageHeader } from "@/components/portal";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import { publicSiteUrl } from "@/lib/sites/host";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Novo artigo · Blog",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ titulo?: string | string[] }>;
};

export default async function AppNewBlogPostPage({ params, searchParams }: PageProps) {
  const profile = await requireProfessionalProfile();
  const { id } = await params;
  const { titulo } = await searchParams;
  const [site, previewDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (
    !site ||
    site.professional_id !== profile.professionalId ||
    !previewDocument
  ) {
    notFound();
  }

  const action = createSitePost.bind(null, id, "app");
  const previewBasePath = `/preview/${id}`;
  const primaryDomain = site.domains.find(
    (domain) => domain.is_primary && domain.verification_status === "verified",
  );
  const blogUrlPrefix = `${(
    primaryDomain?.domain ??
    publicSiteUrl(site.slug).replace(/^https?:\/\//, "").replace(/\/$/, "")
  )}/blog/`;

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col">
      <BlogPostForm
        action={action}
        initialTitle={typeof titulo === "string" ? titulo.slice(0, 200) : undefined}
        cancelHref={`/app/sites/${id}/blog`}
        previewDocument={previewDocument}
        previewBasePath={previewBasePath}
        blogUrlPrefix={blogUrlPrefix}
        siteId={site.id}
        fullPreviewHref={`${previewBasePath}/blog`}
        header={
          <PortalPageHeader
            compact
            backHref={`/app/sites/${id}/blog`}
            backLabel="Voltar ao blog"
            title="Novo artigo"
            lead={site.name}
          />
        }
      />
    </main>
  );
}
