import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteThemeForm } from "@/app/(admin)/admin/sites/site-theme-form";
import {
  suggestSiteTheme,
  updateSiteTheme,
} from "@/app/(admin)/admin/sites/theme-actions";
import {
  switchDirectionOnboarding,
  switchTemplateOnboarding,
} from "@/app/(app)/app/onboarding/visual/actions";
import { DirectionStrip } from "@/app/(app)/app/onboarding/visual/direction-strip";
import { PageTour } from "@/components/portal/beta-guide";
import {
  OnboardingNextStep,
  OnboardingSkipLink,
} from "@/components/portal/onboarding-next-step";
import { listActiveAiDocuments } from "@/lib/ai-content/documents";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import { getPreviewDocument } from "@/lib/sites/preview";
import { parseSiteTheme } from "@/lib/sites/theme";
import { hasThemeSourceDocuments } from "@/lib/sites/theme-suggestion";
import { currentDirectionId, loadSiteDirections } from "@/lib/templates/site-directions";
import { templateKeys, templateLabel } from "@/lib/templates/registry";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";

/** Tour da página: cada passo aponta para um trecho marcado com `data-tour`. */
const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "direcoes",
    title: "Combinações prontas",
    body: "Seu site já chega com a recomendada aplicada: modelo, cores, fontes e formato das seções. Toque em outra para trocar tudo de uma vez; textos, fotos e logo ficam.",
  },
  {
    target: "modelos",
    title: "Ou escolha só o modelo",
    body: "Prefere decidir você? Escolha um dos 5 modelos e ele entra com as cores e fontes originais. Depois ajuste o que quiser logo abaixo.",
  },
  {
    target: "estilos",
    title: "Estilos rápidos",
    body: "Atalhos que mudam cor, fontes, formato e fundo juntos, dentro do modelo atual. Bom para experimentar sem mexer item por item.",
  },
  {
    target: "logo",
    title: "Seu logo",
    body: "Opcional. Se tiver, envie de preferência em PNG com fundo transparente. Sem logo, o topo do site mostra o seu nome.",
  },
  {
    target: "fotos",
    title: "Suas fotos",
    body: "Uma foto para a abertura e outra para a seção Sobre. Fotos grandes são reduzidas sozinhas, e você marca o rosto para os recortes ficarem certos.",
  },
  {
    target: "cor",
    title: "Cor da marca",
    body: "Aparece nos botões, links e detalhes do site. Logo abaixo ficam as fontes e o formato dos cantos e do fundo.",
  },
  {
    target: "previa",
    title: "Prévia ao vivo",
    body: "Mostra cada mudança na hora, no computador ou no celular. Use Tela cheia para ver o site inteiro numa aba própria.",
  },
  {
    target: "salvar",
    title: "Salvamento automático",
    body: "Suas mudanças são salvas sozinhas em instantes, no rascunho. Nada vai ao ar antes do envio para a equipe MindCare.",
  },
  {
    target: "continuar",
    title: "Seguir para os textos",
    body: "Quando o visual estiver do seu jeito, continue. Dá para voltar aqui e trocar até a primeira publicação.",
  },
];

const TEMPLATE_DESCRIPTIONS: Record<(typeof templateKeys)[number], string> = {
  acolhedor: "Tons quentes, tipografia editorial e leitura tranquila.",
  minimalista: "Limpo e direto, com hierarquia clara e tipografia moderna.",
  premium: "Fundo escuro, composição sofisticada e tipografia refinada.",
  assinatura: "A sua marca no centro: logo em destaque e cores da sua identidade.",
  revista: "Como uma matéria de revista: foto em destaque, títulos marcantes e seus artigos.",
};

export const instant = false;

export const metadata: Metadata = {
  title: "Visual · Onboarding · MindCare",
};

export default async function OnboardingVisualPage() {
  const { site } = await loadOnboardingSite("visual");
  // Direções prontas no topo (a recomendada já vem aplicada) e o ajuste fino abaixo.
  const [baseDocument, aiDocuments, loadedDirections] = await Promise.all([
    getPreviewDocument(site.id),
    listActiveAiDocuments(site.id),
    loadSiteDirections(site.id),
  ]);
  if (!baseDocument) notFound();

  const directions = loadedDirections?.directions ?? [];
  const saveTheme = updateSiteTheme.bind(null, site.id, "app");
  const suggestTheme = hasThemeSourceDocuments(aiDocuments)
    ? suggestSiteTheme.bind(null, site.id)
    : undefined;

  const homeSections = site.home_page?.sections ?? [];
  const photoOf = (module: string) => {
    const section = homeSections.find((item) => item.module_key === module);
    if (!section) return null;
    const imageUrl =
      typeof section.content.image_url === "string"
        ? section.content.image_url
        : "";
    const focus = section.settings.focus as
      | { x?: unknown; y?: unknown }
      | undefined;
    return {
      imageUrl,
      focus:
        focus && typeof focus.x === "number" && typeof focus.y === "number"
          ? { x: focus.x, y: focus.y }
          : null,
    };
  };
  const heroPhoto = photoOf("hero");
  const aboutPhoto = photoOf("about");
  const profilePhotoUrl = baseDocument.professional.photo_url?.trim() ?? "";

  const continueAction = markOnboardingProgress.bind(
    null,
    { visual: true },
    "/app/onboarding/textos",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Escolha o visual do seu site</h1>
        <p>
          Seu site já começa com uma combinação pensada para você. Troque por outra direção, se
          quiser, e ajuste cores, fontes e fotos logo abaixo.
        </p>
        <div className="mc-onboarding-hero-tour">
          <PageTour slug="onboarding-visual" title="Visual" steps={TOUR_STEPS} />
          <OnboardingSkipLink action={continueAction} nextLabel="Seus textos" />
        </div>
      </header>
      {directions.length > 0 ? (
        <DirectionStrip
          directions={directions}
          currentId={currentDirectionId(directions, site.template_key, site.theme)}
          action={switchDirectionOnboarding.bind(null, site.id)}
          templates={templateKeys.map((key) => ({
            key,
            name: templateLabel(key),
            description: TEMPLATE_DESCRIPTIONS[key],
          }))}
          currentTemplate={site.template_key}
          templateAction={switchTemplateOnboarding.bind(null, site.id)}
        />
      ) : null}
      <div className="theme-page">
        <SiteThemeForm
          key={`${site.template_key}:${JSON.stringify(site.theme ?? {})}`}
          action={saveTheme}
          initial={parseSiteTheme(site.theme)}
          templateKey={site.template_key}
          baseDocument={baseDocument}
          siteId={site.id}
          previewHref={`/preview/${site.id}`}
          suggestAction={suggestTheme}
          aiHref="/app/onboarding/ia"
          photos={{
            hero: heroPhoto,
            about: aboutPhoto,
            profilePhotoUrl,
            profileHref: "/app/onboarding/cadastro",
          }}
        />
      </div>
      <OnboardingNextStep
        action={continueAction}
        nextLabel="Seus textos"
        hint="Dá para voltar e trocar o visual até a primeira publicação."
      />
    </>
  );
}
