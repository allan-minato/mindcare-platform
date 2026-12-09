import { isAllowedImageType, MAX_IMAGE_BYTES } from "@/lib/media/constants";

/** Maior lado da imagem depois de reduzir: nítida em tela grande, leve no celular. */
const MAX_SIDE = 2400;
/** Abaixo disso (e já num formato aceito e no tamanho certo), envia como está. */
const KEEP_AS_IS_BYTES = 1.5 * 1024 * 1024;
/** Arquivo grande demais até para tentar reduzir no navegador. */
const MAX_SOURCE_BYTES = 40 * 1024 * 1024;

export type PreparedImage =
  | { ok: true; file: File; reduced: boolean }
  | { ok: false; error: string };

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Prepara a foto para envio, no próprio navegador: fotos grandes de celular
 * ou câmera são reduzidas (até 2400 px no maior lado, WebP) para caber no
 * limite de 5 MB sem a pessoa precisar fazer nada.
 */
export async function prepareImageForUpload(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "Escolha uma imagem (JPEG, PNG ou WebP)." };
  }
  if (file.size > MAX_SOURCE_BYTES) {
    return { ok: false, error: "Esta imagem é grande demais (mais de 40 MB). Tente outra foto." };
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    return {
      ok: false,
      error: isAllowedImageType(file.type)
        ? "Não foi possível abrir esta imagem. Tente outra foto."
        : "Este formato não abre no navegador. Use JPEG, PNG ou WebP.",
    };
  }

  const longest = Math.max(bitmap.width, bitmap.height);
  if (isAllowedImageType(file.type) && file.size <= KEEP_AS_IS_BYTES && longest <= MAX_SIDE) {
    bitmap.close();
    return { ok: true, file, reduced: false };
  }

  const scale = Math.min(1, MAX_SIDE / longest);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    return { ok: false, error: "Não foi possível preparar a imagem neste navegador." };
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  // WebP mantém a transparência de logos; navegadores sem WebP devolvem PNG.
  for (const quality of [0.86, 0.76, 0.64]) {
    let blob = await canvasToBlob(canvas, "image/webp", quality);
    if (!blob || blob.type !== "image/webp") {
      blob = await canvasToBlob(canvas, "image/jpeg", quality);
    }
    if (blob && blob.size <= MAX_IMAGE_BYTES) {
      const extension = blob.type === "image/webp" ? "webp" : "jpg";
      const name = `${file.name.replace(/\.[^.]+$/, "") || "imagem"}.${extension}`;
      return { ok: true, file: new File([blob], name, { type: blob.type }), reduced: true };
    }
  }
  return { ok: false, error: "Não foi possível reduzir esta imagem para 5 MB. Tente outra foto." };
}
