/**
 * Sugere cores a partir do logo, no navegador (sem backend): reduz a imagem,
 * ignora transparência, branco, preto e cinzas, agrupa tons parecidos e
 * devolve as cores mais presentes. Se a imagem não puder ser lida (CORS,
 * formato), devolve lista vazia.
 */

const SAMPLE_SIZE = 64;
const MAX_COLORS = 3;

type Bucket = { r: number; g: number; b: number; count: number };

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

function saturationAndLightness(r: number, g: number, b: number) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const lightness = (max + min) / 2;
  const delta = max - min;
  const saturation =
    delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  return { saturation, lightness };
}

function distance(a: Bucket, b: Bucket): number {
  return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("logo indisponível"));
    image.src = src;
  });
}

export async function extractLogoColors(src: string): Promise<string[]> {
  try {
    const image = await loadImage(src);
    const scale = Math.min(
      1,
      SAMPLE_SIZE / Math.max(image.naturalWidth, image.naturalHeight, 1),
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return [];
    }
    context.drawImage(image, 0, 0, width, height);
    const { data } = context.getImageData(0, 0, width, height);

    // Agrupa em faixas de 16 níveis por canal e soma a média real de cada faixa.
    const buckets = new Map<number, Bucket>();
    for (let index = 0; index < data.length; index += 4) {
      const [r, g, b, alpha] = [
        data[index],
        data[index + 1],
        data[index + 2],
        data[index + 3],
      ];
      if (alpha < 160) {
        continue;
      }
      const { saturation, lightness } = saturationAndLightness(r, g, b);
      if (lightness > 0.93 || lightness < 0.08 || saturation < 0.15) {
        continue;
      }
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const bucket = buckets.get(key) ?? { r: 0, g: 0, b: 0, count: 0 };
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.count += 1;
      buckets.set(key, bucket);
    }

    const totalPixels = width * height;
    const ranked = [...buckets.values()]
      .map((bucket) => ({
        r: bucket.r / bucket.count,
        g: bucket.g / bucket.count,
        b: bucket.b / bucket.count,
        count: bucket.count,
      }))
      .filter((bucket) => bucket.count >= Math.max(2, totalPixels * 0.004))
      .sort((a, b) => b.count - a.count);

    const picked: Bucket[] = [];
    for (const candidate of ranked) {
      if (picked.every((color) => distance(color, candidate) > 60)) {
        picked.push(candidate);
      }
      if (picked.length === MAX_COLORS) {
        break;
      }
    }
    return picked.map((color) => toHex(color.r, color.g, color.b));
  } catch {
    return [];
  }
}
