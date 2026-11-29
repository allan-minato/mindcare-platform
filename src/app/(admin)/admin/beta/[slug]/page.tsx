import { notFound } from "next/navigation";

import { BetaModulePreview } from "@/components/portal";
import { getBetaModuleBySlug } from "@/lib/roadmap/beta-modules";

export default async function AdminBetaModulePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const mod = getBetaModuleBySlug(slug);
  if (!mod) notFound();

  return <BetaModulePreview module={mod} root="/admin" />;
}
