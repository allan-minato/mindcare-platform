import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  deleteSitePost,
  updateSitePost,
} from "@/app/(admin)/admin/sites/blog-actions";
import { BlogPostForm } from "@/app/(admin)/admin/sites/blog-post-form";
import { PortalPageHeader } from "@/components/portal";
import { requireAdminProfile } from "@/lib/auth/admin";
import { getSitePost } from "@/lib/sites/post-queries";
import { getPreviewDocument } from "@/lib/sites/preview";
import { publicSiteUrl } from "@/lib/sites/host";
import { getSite } from "@/lib/sites/queries";

export const instant = false;

export const metadata: Metadata = {
  title: "Editar post · Blog · MindCare",
};

type PageProps = {
  params: Promise<{ id: string; postId: string }>;
};

export default async function AdminEditBlogPostPage({ params }: PageProps) {
  await requireAdminProfile();
  const { id, postId } = await params;
  const [site, post, previewDocument] = await Promise.all([
    getSite(id),
    getSitePost(id, postId),
    getPreviewDocument(id),
  ]);

  if (!site || !post || !previewDocument) {
    notFound();
  }

  const action = updateSitePost.bind(null, id, postId, "admin");
  const remove = deleteSitePost.bind(null, id, postId, "admin");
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
        post={post}
        deleteAction={remove}
        cancelHref={`/admin/sites/${id}/blog`}
        previewDocument={previewDocument}
        previewBasePath={previewBasePath}
        blogUrlPrefix={blogUrlPrefix}
        siteId={site.id}
        fullPreviewHref={`${previewBasePath}/blog/${post.slug}`}
        header={
          <PortalPageHeader
            compact
            backHref={`/admin/sites/${id}/blog`}
            backLabel="Voltar ao blog"
            title={post.title}
            lead={`${site.name} · /blog/${post.slug}`}
          />
        }
      />
    </main>
  );
}
