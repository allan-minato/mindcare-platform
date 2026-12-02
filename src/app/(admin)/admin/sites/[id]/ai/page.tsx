import { redirect } from "next/navigation";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
};

/** "Criar com IA" agora fica dentro de "Textos e seções" (aba "IA e documentos"). */
export default async function LegacyAiStudioPage({ params }: PageProps) {
  const { id } = await params;
  redirect(`/admin/sites/${id}?vista=ia`);
}
