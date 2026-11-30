import { IconCheck } from "@/components/portal/icons";
import { professionalDisplayName, type SiteDocument } from "@/lib/sites/document";
import {
  documentFaqItems,
  seoFromDocument,
  socialProfileUrls,
} from "@/lib/sites/seo";

/**
 * "Como o Google entende você": a mesma informação que o site entrega ao
 * Google em dados estruturados (json-ld.tsx), em linguagem simples. Lê do
 * rascunho; o Google vê depois da publicação.
 */

function networkName(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("linkedin")) return "LinkedIn";
    if (host.includes("facebook")) return "Facebook";
    if (host.includes("youtube")) return "YouTube";
    if (host.includes("tiktok")) return "TikTok";
    if (host.includes("doctoralia")) return "Doctoralia";
    if (host.includes("g.page") || host.includes("google")) return "Google Meu Negócio";
    return host;
  } catch {
    return url;
  }
}

type Row = { label: string; value: string; missing?: boolean };

export function SeoGoogleSummary({ document }: { document: SiteDocument }) {
  const seo = seoFromDocument(document);
  const pro = document.professional;
  const name = professionalDisplayName(pro);
  const networks = [
    ...socialProfileUrls(document),
    ...(seo.googleBusinessUrl ? [seo.googleBusinessUrl] : []),
  ].map(networkName);
  const faqCount = documentFaqItems(document).length;
  const modes = (pro.attendance_modes ?? []).map((mode) =>
    mode === "online" ? "Online" : mode === "in_person" ? "Presencial" : mode,
  );
  const place =
    seo.serviceScope === "online"
      ? `Todo o Brasil, online${seo.locality ? ` (base em ${seo.locality})` : ""}`
      : seo.serviceScope === "hybrid"
        ? `${[seo.locality, seo.region].filter(Boolean).join(", ") || "Sua cidade"} e online em todo o Brasil`
        : [seo.locality, seo.region].filter(Boolean).join(", ") || "";
  // O modo escolhido no SEO não bate com as modalidades do perfil.
  const hasOnline = (pro.attendance_modes ?? []).includes("online");
  const hasInPerson = (pro.attendance_modes ?? []).includes("in_person");
  const scopeConflict =
    seo.serviceScope === "online" && hasInPerson
      ? "presencial"
      : seo.serviceScope === "local" && hasOnline
        ? "online"
        : null;
  const registration =
    pro.council && pro.registration_number
      ? `${pro.council.toUpperCase()} ${pro.registration_number}`
      : null;

  const rows: Row[] = [
    {
      label: "Quem é",
      value: [name, pro.specialty?.trim()].filter(Boolean).join(" · "),
    },
    {
      label: "Registro",
      value: registration ?? "Sem registro no perfil",
      missing: !registration,
    },
    {
      label: "Onde atende",
      value: scopeConflict
        ? `${place}. Mas o seu perfil diz que você também atende ${scopeConflict}: ajuste em “Onde atende”.`
        : place || "Cidade não informada",
      missing: !place || Boolean(scopeConflict),
    },
    {
      label: "Como atende",
      value: modes.length > 0 ? modes.join(" e ") : "Modalidade não informada",
      missing: modes.length === 0,
    },
    {
      label: "Contato",
      value:
        [pro.phone ? "Telefone" : null, pro.email ? "E-mail" : null]
          .filter(Boolean)
          .join(" e ") || "Sem telefone ou e-mail no perfil",
      missing: !(pro.phone || pro.email),
    },
    {
      label: "Redes ligadas",
      value: networks.length > 0 ? [...new Set(networks)].join(", ") : "Nenhuma",
      missing: networks.length === 0,
    },
    {
      label: "Perguntas frequentes",
      value:
        faqCount > 0
          ? `${faqCount} ${faqCount === 1 ? "pergunta pode" : "perguntas podem"} aparecer direto na busca`
          : "Nenhuma pergunta visível no site",
      missing: faqCount === 0,
    },
  ];

  return (
    <div className="seo-google">
      <div className="mc-group">
        {rows.map((row) => (
          <div key={row.label} className="mc-row seo-google-row">
            <span className="seo-google-label">{row.label}</span>
            <span className="seo-google-value" data-missing={row.missing ? "true" : undefined}>
              {row.value}
            </span>
            {row.missing ? null : <IconCheck size={14} className="mc-row-check" />}
          </div>
        ))}
      </div>
      <p className="seo-google-foot">
        É o que o site informa ao Google e às buscas com inteligência artificial
        para mostrar você nos resultados. Corrija no seu perfil, no editor ou
        nas abas acima. Vale depois da próxima publicação.
      </p>
    </div>
  );
}
