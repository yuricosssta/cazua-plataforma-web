// FrontEnd/src/components/landing/BeforeAfterSection.tsx
import { CheckCircle2, XCircle } from "lucide-react";

const COMPARISON_GROUPS = [
  {
    category: "Governança e Triagem",
    items: [
      {
        painTitle: "Demandas perdidas em conversas e e-mails",
        painDetail:
          "Pedidos e decisões ficam espalhados em grupos de WhatsApp, e-mails e mensagens soltas.",
        solutionTitle: "Protocolo único e linha do tempo auditável",
        solutionDetail:
          "Cada obra ou demanda recebe protocolo único (ex.: OBR.2026120001), histórico cronológico e central de Publicações para comunicados e normas.",
      },
      {
        painTitle: 'Priorização no "quem grita mais alto"',
        painDetail:
          "Sem critério técnico padronizado, fica difícil defender a ordem de atendimento para diretoria ou fiscalização.",
        solutionTitle: "Triagem objetiva por Matriz GUT",
        solutionDetail:
          "Notas de Gravidade, Urgência e Tendência geram pontuação de 1 a 125 registrada junto ao parecer técnico.",
      },
    ],
  },
  {
    category: "Almoxarifado e Custos",
    items: [
      {
        painTitle: "Furos de estoque e perdas sem responsável",
        painDetail:
          "Cadernos e planilhas não mostram quem pediu, quem aprovou nem qual obra recebeu ou devolveu material.",
        solutionTitle: "Almoxarifado com RM e estorno imutável",
        solutionDetail:
          "Aprovação total, parcial ou recusa justificada, devolução de sobras e correções apenas por estorno contábil — sem exclusão definitiva de registros.",
      },
      {
        painTitle: "Custo real só aparece no fechamento",
        painDetail:
          "Entradas e saídas desconectadas impedem enxergar o gasto acumulado por empreendimento durante a execução.",
        solutionTitle: "Custo Direto Acumulado por Obra",
        solutionDetail:
          "Cada lançamento grava o custo unitário da data e a alocação líquida apropria automaticamente Material, Mão de Obra, Equipamento e Capital.",
      },
    ],
  },
  {
    category: "Documentação e Referência",
    items: [
      {
        painTitle: "Horas montando laudos no Word",
        painDetail:
          "Retrabalho manual para inserir fotos, coordenadas, papel timbrado e assinaturas em cada parecer formal.",
        solutionTitle: "Parecer técnico com GPS e PDF timbrado",
        solutionDetail:
          "Rascunho automático, mapa interativo, anexos na nuvem e exportação em PDF oficial com múltiplos assinantes.",
      },
      {
        painTitle: "Planilhas SINAPI soltas em pastas locais",
        painDetail:
          "Equipe perde tempo procurando arquivos antigos e filtrando composições e insumos manualmente.",
        solutionTitle: "Base de composições pesquisável",
        solutionDetail:
          "Consulta por várias palavras por UF, mês e ano com expansão imediata de itens e coeficientes para referência técnica.",
      },
    ],
  },
];

export function BeforeAfterSection() {
  return (
    <section
      id="comparativo"
      className="scroll-mt-2 bg-muted/30 border-b border-border py-20 lg:py-24 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Do improviso à governança
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Por que equipes técnicas trocam WhatsApp, Excel e pastas soltas pelo Cazuá
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            O espaço pragmático entre planilhas informais e ERPs pesados: controle real, trilha auditável e curva de adoção rápida.
          </p>
        </div>

        <div className="mt-12 space-y-8">
          <div className="hidden md:grid md:grid-cols-2 gap-4 px-2 text-xs font-semibold uppercase tracking-wider">
            <span className="text-muted-foreground">Antes — Rotina informal</span>
            <span className="text-primary">Depois — Com o Sistema Cazuá</span>
          </div>

          {COMPARISON_GROUPS.map((group) => (
            <div key={group.category} className="space-y-3">
              <h3 className="px-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                {group.category}
              </h3>

              <div className="grid grid-cols-1 gap-4">
                {group.items.map((item) => (
                  <div
                    key={item.painTitle}
                    className="grid grid-cols-1 md:grid-cols-2 rounded-md border border-border bg-card overflow-hidden"
                  >
                    <div className="p-5 flex items-start gap-3 border-b md:border-b-0 md:border-r border-border bg-background/60">
                      <XCircle className="w-5 h-5 text-st-critical shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground md:hidden">
                          Antes
                        </p>
                        <h4 className="text-sm sm:text-base font-semibold text-foreground">
                          {item.painTitle}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item.painDetail}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 flex items-start gap-3 bg-card">
                      <CheckCircle2 className="w-5 h-5 text-st-completed shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-primary md:hidden">
                          Com o Cazuá
                        </p>
                        <h4 className="text-sm sm:text-base font-semibold text-foreground">
                          {item.solutionTitle}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {item.solutionDetail}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
