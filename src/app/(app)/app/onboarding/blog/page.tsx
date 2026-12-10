import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { updateBlogSettings } from "@/app/(admin)/admin/sites/blog-actions";
import { BlogSettingsForm } from "@/app/(admin)/admin/sites/blog-settings-form";
import { PageTour } from "@/components/portal/beta-guide";
import {
  OnboardingNextStep,
  OnboardingSkipLink,
} from "@/components/portal/onboarding-next-step";
import { markOnboardingProgress } from "@/lib/onboarding/actions";
import { loadOnboardingSite } from "@/lib/onboarding/load";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";
import { blogSettingsFromSiteSeo, listSitePosts } from "@/lib/sites/post-queries";
import { getPreviewDocument } from "@/lib/sites/preview";
import { BlogMenuNotice } from "@/components/portal/blog-menu-notice";

/** Tour da página: cada passo aponta para um trecho marcado com `data-tour`. */
const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "blog-titulo",
    title: "O nome do seu blog",
    body: "Aparece em letras grandes no topo da página de artigos. Em branco, o site usa “Textos sobre saúde mental”.",
  },
  {
    target: "blog-imagem",
    title: "Imagem do topo",
    body: "Por padrão, a sua foto do perfil. Você pode enviar outra (uma foto sua trabalhando ou lendo funciona bem) ou deixar sem imagem.",
  },
  {
    target: "blog-apresentacao",
    title: "Texto de apresentação",
    body: "Duas ou três frases dizendo sobre o que você escreve e para quem. É o que a pessoa lê antes de escolher um artigo.",
  },
  {
    target: "blog-previa",
    title: "Prévia ao vivo",
    body: "Mostra a página do blog com o visual do seu site enquanto você escreve. Os artigos entram na lista quando você começar a escrever.",
  },
  {
    target: "blog-salvar",
    title: "Salvar",
    body: "Salva sozinho poucos segundos depois de cada mudança (ou toque em Salvar). Tudo fica no rascunho até o envio, e dá para mudar depois no menu Blog.",
  },
  {
    target: "continuar",
    title: "Último passo antes do envio",
    body: "Com a página do blog pronta, continue para enviar o site à equipe MindCare.",
  },
];

export const instant = false;

export const metadata: Metadata = {
  title: "Blog · Onboarding · MindCare",
};

export default async function OnboardingBlogPage() {
  const { site } = await loadOnboardingSite("blog");
  const previewDocument = await getPreviewDocument(site.id);
  if (!previewDocument) notFound();

  const settings = blogSettingsFromSiteSeo(site.seo);
  // Rascunhos não entram no documento da prévia; contamos à parte.
  const draftCount = (await listSitePosts(site.id)).filter(
    (post) => post.status !== "published",
  ).length;
  const continueAction = markOnboardingProgress.bind(
    null,
    { blog: true },
    "/app/onboarding/publicar",
  );

  return (
    <>
      <header className="mc-onboarding-hero">
        <h1>Prepare o seu blog</h1>
        <p>
          A página que recebe quem chega pelos seus artigos no Google. Deixe pronta agora:
          ela aparece no site junto com o seu primeiro artigo, que você escreve depois do
          envio.
        </p>
        <div className="mc-onboarding-hero-tour">
          <PageTour slug="onboarding-blog" title="Página do blog" steps={TOUR_STEPS} />
          <OnboardingSkipLink action={continueAction} nextLabel="Enviar" />
        </div>
      </header>
      <BlogMenuNotice
        publishedCount={previewDocument.blog.posts.length}
        draftCount={draftCount}
      />
      <BlogSettingsForm
        action={updateBlogSettings.bind(null, site.id, "app")}
        siteId={site.id}
        initialTitle={settings.title}
        initialIntro={settings.intro}
        initialImage={settings.image}
        initialImageUrl={settings.imageUrl}
        initialLook={settings.look}
        previewDocument={previewDocument}
        previewBasePath={`/preview/${site.id}`}
      />
      <OnboardingNextStep
        action={continueAction}
        nextLabel="Enviar"
        hint="A página do blog salva sozinha no rascunho."
      />
    </>
  );
}
