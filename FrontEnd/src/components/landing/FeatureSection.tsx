// FrontEnd/src/components/landing/FeatureSection.tsx
import {
  BookOpenText,
  Check,
  ClipboardList,
  Database,
  FileCheck2,
  PackageCheck,
  ShieldCheck,
} from "lucide-react";

const PILLARS = [
  {
    icon: ClipboardList,
    title: "Obras, Demandas e Matriz GUT",
    description:
      "Centralize toda a carteira técnica com governança clara desde a entrada da demanda até a conclusão.",
    bullets: [
      "Ciclo de vida com 6 status e protocolo automático (ex.: OBR.2026120001)",
      "Priorização objetiva pela Matriz GUT (pontuação de 1 a 125)",
      "Linha do tempo cronológica auditável e importação em lote via planilha (CSV)",
    ],
  },
  {
    icon: FileCheck2,
    title: "Parecer Técnico e PDF Timbrado",
    description:
      "Emita laudos e pareceres padronizados direto no sistema, sem retrabalho manual em editores de texto.",
    bullets: [
      "Código único de parecer, GPS e mapa interativo",
      "Rascunho salvo automaticamente e anexos salvos em nuvem",
      "PDF oficial timbrado com fotos e múltiplos assinantes",
    ],
  },
  {
    icon: PackageCheck,
    title: "Almoxarifado Central e Custo Direto",
    description:
      "Controle entradas, requisições e devoluções com precisão decimal e rastreabilidade contábil real.",
    bullets: [
      "Entradas por NF com rastreio da última entrada ativa e estornada",
      "Fluxo de RM (total, parcial ou recusa), envio direto e devolução",
      "Estorno imutável e Custo Direto Acumulado por Obra",
    ],
  },
  {
    icon: Database,
    title: "Planejamento e Base SINAPI",
    description:
      "Base de consulta e referência técnica para apoiar a equipe com composições e insumos padronizados.",
    bullets: [
      "Mais de 65 mil registros padrão SINAPI já em operação",
      "Busca por várias palavras com filtros por UF, mês e ano",
      "Expansão instantânea dos itens e coeficientes da composição",
    ],
  },
  {
    icon: BookOpenText,
    title: "Publicações com IA Corporativa",
    description:
      "Canal oficial da organização para manter comunicados, procedimentos e normas sempre acessíveis.",
    bullets: [
      "Publicação de POPs, instruções normativas e avisos internos",
      "Editor formatado com prévia e busca por título ou autor",
      "Organização de texto técnico assistida por IA corporativa",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Multiempresa, Permissões e Acervo Digital",
    description:
      "Estrutura segura para operar equipes, arquivos e múltiplas empresas com dados totalmente separados.",
    bullets: [
      "Permissões por perfil (Diretor, Gestor, Equipe, Consulta) e equipe de almoxarifado",
      "Acervo Digital com armazenamento seguro em nuvem",
      "Minhas Tarefas sincronizadas e backups diários automatizados",
    ],
  },
];

export function FeatureSection() {
  return (
    <section
      id="recursos"
      className="scroll-mt-2 bg-background border-b border-border py-20 lg:py-24 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Módulos em Operação
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Tudo o que a engenharia e o almoxarifado usam no dia a dia
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            Seis pilares já disponíveis com implantação leve, tema claro e escuro e foco em rastreabilidade — sem o peso e a complexidade de ERPs legados.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.title}
                className="rounded-md border border-border bg-card p-6 flex flex-col gap-4"
              >
                <div className="rounded-md bg-primary-bg text-primary border border-primary-border p-2.5 w-fit">
                  <Icon className="w-5 h-5" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-lg font-semibold text-foreground leading-snug">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {pillar.description}
                  </p>
                </div>

                <ul className="mt-auto pt-4 border-t border-border space-y-2.5">
                  {pillar.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-start gap-2.5 text-sm text-foreground/90 leading-snug"
                    >
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
