import "server-only";

import { ImageResponse } from "next/og";

import {
  professionalDisplayName,
  type SiteDocument,
} from "@/lib/sites/document";
import { resolveDocumentTheme, type FontPairKey } from "@/lib/sites/theme";

/**
 * Arte automática que aparece quando alguém compartilha o link do site
 * (WhatsApp, Instagram, LinkedIn…). Usa a identidade visual do site: cor,
 * fonte de títulos, fundo, logo e foto. Só é usada quando o profissional não
 * escolheu uma imagem própria no SEO.
 */

export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

/** Família no Google Fonts da fonte de títulos de cada combinação. */
const DISPLAY_FONT: Record<FontPairKey, { family: string; weight: number }> = {
  classica: { family: "Cormorant Garamond", weight: 600 },
  editorial: { family: "Instrument Serif", weight: 400 },
  elegante: { family: "Cormorant Garamond", weight: 600 },
  contemporanea: { family: "DM Serif Display", weight: 400 },
  humanista: { family: "Lora", weight: 500 },
  revista: { family: "Fraunces", weight: 500 },
};

const fontCache = new Map<string, Promise<ArrayBuffer | null>>();

/**
 * Baixa a fonte em TTF (formato aceito pelo gerador). Sem o parâmetro `text`
 * de propósito: nada do site vai na URL. Falhou → usa a fonte padrão.
 */
function loadDisplayFont(family: string, weight: number) {
  const key = `${family}:${weight}`;
  let pending = fontCache.get(key);
  if (!pending) {
    pending = (async () => {
      try {
        const cssUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@${weight}`;
        const css = await (await fetch(cssUrl)).text();
        const fontUrl = css.match(/src: url\((.+?)\) format\('(?:truetype|opentype)'\)/)?.[1];
        if (!fontUrl) {
          return null;
        }
        const response = await fetch(fontUrl);
        return response.ok ? await response.arrayBuffer() : null;
      } catch {
        return null;
      }
    })();
    fontCache.set(key, pending);
  }
  return pending;
}

/** Busca a imagem e devolve data URL; ignora formatos que o gerador não lê. */
async function imageDataUrl(src: string | null | undefined, origin: string) {
  const value = src?.trim();
  if (!value) {
    return null;
  }
  try {
    const url = new URL(value, origin);
    if (url.protocol !== "https:" && url.origin !== origin) {
      return null;
    }
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const type = response.headers.get("content-type") ?? "";
    if (!response.ok || !/^image\/(png|jpe?g)/i.test(type)) {
      return null;
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.byteLength > 4 * 1024 * 1024) {
      return null;
    }
    return `data:${type.split(";")[0]};base64,${bytes.toString("base64")}`;
  } catch {
    return null;
  }
}

function councilLine(
  professional: SiteDocument["professional"],
  includeSpecialty: boolean,
): string {
  const council = professional.council?.trim();
  const registration = professional.registration_number?.trim();
  const credential =
    council && registration ? `${council.toUpperCase()} ${registration}` : null;
  return [includeSpecialty ? professional.specialty?.trim() : null, credential]
    .filter(Boolean)
    .join(" · ");
}

function placeLine(professional: SiteDocument["professional"]): string {
  const office =
    professional.office_address && typeof professional.office_address === "object"
      ? (professional.office_address as Record<string, unknown>)
      : {};
  const city = typeof office.city === "string" ? office.city.trim() : "";
  const state = typeof office.state === "string" ? office.state.trim() : "";
  const modes = (professional.attendance_modes ?? []).map((mode) =>
    mode === "online" ? "Online" : mode === "in_person" ? "Presencial" : mode,
  );
  const place = [city, state].filter(Boolean).join(" · ");
  return [modes.join(" e "), place].filter(Boolean).join(" — ");
}

export async function renderShareImage(
  document: SiteDocument,
  options: { origin: string; siteLabel: string; cacheSeconds?: number },
) {
  const theme = resolveDocumentTheme(document);
  const isDark = theme.templateKey === "premium";
  const ink = isDark ? "#f3ebe0" : "#171717";
  const muted = isDark ? "rgba(243, 235, 224, 0.68)" : "rgba(23, 23, 23, 0.62)";
  const accentText = theme.accentText;
  const font = DISPLAY_FONT[theme.fontPair];

  const professional = document.professional;
  const name = professionalDisplayName(professional);
  const place = placeLine(professional);

  const [fontData, photo, logo] = await Promise.all([
    loadDisplayFont(font.family, font.weight),
    imageDataUrl(professional.photo_url, options.origin),
    theme.logoUrl ? imageDataUrl(theme.logoUrl, options.origin) : Promise.resolve(null),
  ]);

  // Sem logo, a especialidade vai no topo e não se repete na linha do registro.
  const credential = councilLine(professional, Boolean(logo));

  const photoRadius = theme.shapeValues.card === "0" ? 0 : 28;
  const nameSize = name.length > 26 ? 60 : name.length > 18 ? 70 : 80;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: theme.background.surface,
          color: ink,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ width: 14, height: "100%", background: theme.accent }} />
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 56px 56px 64px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", height: 64 }}>
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" height={60} style={{ objectFit: "contain", maxWidth: 360 }} />
            ) : (
              <div
                style={{
                  fontSize: 22,
                  letterSpacing: 4,
                  textTransform: "uppercase",
                  color: accentText,
                }}
              >
                {professional.specialty?.trim() || "Saúde mental"}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontFamily: fontData ? "Display" : "serif",
                fontSize: nameSize,
                lineHeight: 1.05,
                letterSpacing: -1,
              }}
            >
              {name}
            </div>
            {credential ? (
              <div style={{ fontSize: 30, color: muted }}>{credential}</div>
            ) : null}
            {place ? (
              <div style={{ fontSize: 26, color: muted }}>{place}</div>
            ) : null}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 4,
                borderRadius: 4,
                background: theme.accent,
              }}
            />
            <div style={{ fontSize: 24, color: muted }}>{options.siteLabel}</div>
          </div>
        </div>

        {photo ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 470,
              padding: "56px 56px 56px 0",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo}
              alt=""
              width={414}
              height={518}
              style={{
                objectFit: "cover",
                borderRadius: photoRadius,
                border: `6px solid ${theme.background.surfaceAlt}`,
              }}
            />
          </div>
        ) : null}
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: fontData
        ? [{ name: "Display", data: fontData, weight: 400, style: "normal" }]
        : undefined,
      headers: {
        "Cache-Control": options.cacheSeconds === 0
          ? "private, no-store"
          : `public, max-age=${options.cacheSeconds ?? 3600}, s-maxage=${options.cacheSeconds ?? 3600}`,
      },
    },
  );
}

/** Texto curto do endereço do site, mostrado no rodapé da arte. */
export function siteLabelFromUrl(url: string): string {
  try {
    const parsed = new URL(url);
    const path = parsed.pathname.replace(/\/$/, "");
    return `${parsed.host.replace(/^www\./, "")}${path}`;
  } catch {
    return url;
  }
}
