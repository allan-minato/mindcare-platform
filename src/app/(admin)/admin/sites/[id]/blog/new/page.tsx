import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { createSitePost } from "@/app/(admin)/admin/sites/blog-actions";
import { BlogPostForm } from "@/app/(admin)/admin/sites/blog-post-form";
import { PortalPageHeader } from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { getPreviewDocument } from "@/lib/sites/preview";
import { publicSiteUrl } from "@/lib/sites/host";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Novo post · Blog · MindCare",
};

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ titulo?: string | string[] }>;
};

export default async function AdminNewBlogPostPage({ params, searchParams }: PageProps) {
  await requireAdminProfile();
  const { id } = await params;
  const { titulo } = await searchParams;
  const [site, previewDocument] = await Promise.all([
    getSite(id),
    getPreviewDocument(id),
  ]);

  if (!site || !previewDocument) {
    notFound();
  }

  const action = createSitePost.bind(null, id, "admin");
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
        cancelHref={`/admin/sites/${id}/blog`}
        previewDocument={previewDocument}
        previewBasePath={previewBasePath}
        blogUrlPrefix={blogUrlPrefix}
        siteId={site.id}
        fullPreviewHref={`${previewBasePath}/blog`}
        header={
          <PortalPageHeader
            compact
            backHref={`/admin/sites/${id}/blog`}
            backLabel="Voltar ao blog"
            title="Novo artigo"
            lead={site.name}
          />
        }
      />
    </main>
  );
}
