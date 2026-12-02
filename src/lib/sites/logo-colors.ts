/**
 * Sugere cores a partir do logo (ou de uma foto), no navegador (sem backend): reduz a imagem,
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

type ExtractOptions = {
  /** Saturação mínima para o tom contar (logos: 0.15; fotos: mais alto). */
  minSaturation: number;
  /** Fotos: ignora tons de pele, que não servem como cor de marca. */
  skipSkin: boolean;
};

function hueOf(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max === min) return 0;
  const d = max - min;
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Converte HSL (h em graus, s e l de 0 a 1) para RGB. */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const [r, g, b] =
    h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

export async function extractLogoColors(src: string): Promise<string[]> {
  return extractImageColors(src, { minSaturation: 0.15, skipSkin: false });
}

/**
 * Cores de marca tiradas de uma foto (roupa, fundo, plantas, objetos):
 * ignora pele e cinzas e ajusta o tom para funcionar como cor de destaque
 * (nem clara nem escura demais). A correção de contraste do tema cuida do resto.
 */
export async function extractPhotoColors(src: string): Promise<string[]> {
  const colors = await extractImageColors(src, { minSaturation: 0.22, skipSkin: true });
  const picked: Array<{ hue: number; hex: string }> = [];
  for (const hex of colors) {
    const [r, g, b] = [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
    const { saturation } = saturationAndLightness(r, g, b);
    const hue = hueOf(r, g, b);
    // Tons que, ajustados, ficariam quase iguais a um já escolhido saem.
    const near = picked.some((item) => {
      const diff = Math.abs(item.hue - hue);
      return Math.min(diff, 360 - diff) < 30;
    });
    if (near) continue;
    const [nr, ng, nb] = hslToRgb(hue, Math.min(0.62, Math.max(0.35, saturation)), 0.4);
    picked.push({ hue, hex: toHex(nr, ng, nb) });
  }
  return picked.map((item) => item.hex);
}

async function extractImageColors(src: string, options: ExtractOptions): Promise<string[]> {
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
      if (lightness > 0.93 || lightness < 0.08 || saturation < options.minSaturation) {
        continue;
      }
      if (options.skipSkin) {
        const hue = hueOf(r, g, b);
        // Pele e bege (tons quentes claros) não servem como cor de marca;
        // quentes escuros (madeira, terracota, caramelo) ficam.
        if (hue >= 8 && hue <= 50 && lightness > 0.45) {
          continue;
        }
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
