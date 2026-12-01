import { redirect } from "next/navigation";

export const instant = false;

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ secao?: string | string[] }>;
};

/** "Criar com IA" agora fica dentro da Página inicial (vista "IA e documentos"). */
export default async function LegacyAiStudioPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { secao } = await searchParams;
  const query = new URLSearchParams({ vista: "ia" });
  if (typeof secao === "string") {
    query.set("secao", secao);
  }
  redirect(`/admin/sites/${id}?${query.toString()}`);
}
