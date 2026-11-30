import { notFound } from "next/navigation";

import { BetaModulePreview } from "@/components/portal";
import { getBetaModuleBySlug } from "@/lib/roadmap/beta-modules";

// Página leve e de params conhecidos: navegação bloqueante, como as demais
// rotas dinâmicas do painel (evita o aviso de dados da URL fora de Suspense).
export const instant = false;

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
