import type { Metadata } from "next";

import { PortalPage, PortalPageHeader } from "@/components/portal";
import { FinanceiroDashboard } from "@/components/gestao/financeiro-dashboard";
import { PageTour } from "@/components/portal/beta-guide";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";

export const metadata: Metadata = { title: "Financeiro · MindCare" };
export const instant = false;

const TOUR_STEPS: BetaGuideStep[] = [
  {
    target: "fin-modo",
    title: "Exemplos ou seus dados",
    body: "Você começa vendo um consultório de exemplo, para conhecer tudo. Quando quiser usar de verdade, toque em Começar do zero: seus lançamentos ficam separados dos exemplos.",
  },
  {
    target: "fin-lancar",
    title: "Lançar é o principal",
    body: "Toda vez que entrar ou sair dinheiro, lance aqui: valor, descrição e data. Em poucos segundos o painel inteiro se atualiza. No celular, o botão + fica sempre no canto da tela.",
    example: "Recebeu o pacote mensal de um paciente? Entrou → Pacote → R$ 1.200.",
  },
  {
    target: "fin-mes",
    title: "Escolha o mês",
    body: "As setas mudam o mês. Ao lado, veja o mês sozinho, os últimos 3 meses ou o ano até agora.",
  },
  {
    target: "fin-destaque",
    title: "Quanto ficou com você",
    body: "O número grande é o líquido: o que sobra depois de impostos e despesas. Toque numa barra do gráfico para abrir aquele mês.",
  },
  {
    target: "fin-despesas",
    title: "Para onde vai o dinheiro",
    body: "Equipe, clínica e carreira, cada uma com quanto pesa no que você fatura. Toque num cartão para ver os lançamentos dela.",
  },
  {
    target: "fin-alertas",
    title: "Alertas do mês",
    body: "Avisos tirados dos seus números: meta, gastos acima da média e contas com valor estimado para confirmar.",
    example: "A conta de luz entrou estimada? Toque em Confirmar e ajuste o valor quando ela chegar.",
  },
  {
    target: "fin-meta",
    title: "Meta e previsão",
    body: "Defina quanto quer que fique com você por mês. Ao lado, a previsão do próximo mês pela média recente e pelas despesas fixas.",
  },
  {
    target: "fin-abas",
    title: "O resto está nas abas",
    body: "Lançamentos para procurar e corrigir, Despesas fixas que entram sozinhas todo mês, Impostos e recibos com o carnê-leão estimado, e Relatório com os gráficos e o PDF do mês.",
  },
];

export default async function Page() {
  const profile = await requireProfessionalProfile();
  return (
    <PortalPage wide className="gestao-page">
      <PortalPageHeader
        compact
        title="Financeiro"
        lead="Quanto entra, quanto sai e o que sobra no consultório."
        actions={<PageTour slug="financeiro" title="Financeiro" steps={TOUR_STEPS} />}
      />
      <FinanceiroDashboard professional={profile.fullName} storageKey={`mindcare:financeiro:v1:${profile.professionalId}`} />
    </PortalPage>
  );
}
