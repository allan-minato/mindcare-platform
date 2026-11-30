import { notFound } from "next/navigation";

import { getPreviewDocument } from "@/lib/sites/preview";
import { renderShareImage } from "@/lib/sites/share-image";

export const instant = false;

type RouteProps = {
  params: Promise<{ siteId: string }>;
};

/**
 * Prévia da arte de compartilhamento com o rascunho (só para quem edita o
 * site). Sem cache: mostra a identidade visual e o perfil atuais.
 */
export async function GET(request: Request, { params }: RouteProps) {
  const { siteId } = await params;
  const document = await getPreviewDocument(siteId);
  if (!document) {
    notFound();
  }
  return renderShareImage(document, {
    origin: new URL(request.url).origin,
    siteLabel: "Prévia do rascunho",
    cacheSeconds: 0,
  });
}
