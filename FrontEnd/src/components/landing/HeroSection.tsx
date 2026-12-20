// FrontEnd/src/components/landing/HeroSection.tsx
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Database,
  FileCheck2,
  MapPin,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";

const PROOF_ITEMS = [
  {
    value: "+65 mil",
    label: "Composições e insumos SINAPI consultáveis por UF e competência",
  },
  {
    value: "100% imutável",
    label: "Nenhum registro é apagado: correções feitas apenas por estorno contábil auditável",
  },
  {
    value: "PDF Timbrado",
    label: "Parecer técnico com GPS, mapa interativo, fotos e múltiplos assinantes",
  },
  {
    value: "Multiempresa",
    label: "Dados separados por empresa, papel timbrado próprio e permissões por perfil",
  },
];

const COST_BREAKDOWN = [
  { label: "Material", pct: 62, barClass: "bg-primary" },
  { label: "Mão de Obra", pct: 24, barClass: "bg-st-planning" },
  { label: "Equipamento", pct: 14, barClass: "bg-st-execution" },
];

export function HeroSection() {
  return (
    <section className="bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 lg:py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Coluna esquerda: Proposta de valor e CTAs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-md bg-primary-bg text-primary border border-primary-border px-3 py-1 text-xs font-semibold">
              <Building2 className="w-3.5 h-3.5 shrink-0" />
              Sistema em nuvem para engenharia · Multiempresa
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight">
              Governança de obras, almoxarifado rastreável e custos reais em um só sistema.
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-muted-foreground max-w-2xl">
              Tire sua operação do caos de WhatsApp, Excel e pastas soltas. Da triagem técnica com Matriz GUT e parecer PDF timbrado ao controle de estoque com estorno imutável — feito para construtoras, escritórios de projetos e setor público.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <Link
                href="/signup"
                className="min-h-[44px] px-6 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:bg-primary/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Criar conta gratuita
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="#recursos"
                className="min-h-[44px] px-6 inline-flex items-center justify-center rounded-md border border-border bg-card text-sm font-semibold text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                Explorar módulos
              </Link>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground">
              Plano gratuito para até 2 obras/demandas · Sem cartão de crédito · Implantação imediata
            </p>
          </div>

          {/* Coluna direita: Prévia visual da plataforma em UI real */}
          <div className="lg:col-span-6" aria-hidden="true">
            <div className="rounded-md border border-border bg-card shadow-sm overflow-hidden">
              {/* Barra superior simulada */}
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border bg-muted/40">
                <div className="flex items-center gap-2 min-w-0">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-xs font-semibold text-foreground truncate">
                    cazuá.tech / Painel Operacional
                  </span>
                </div>
                <span className="shrink-0 rounded-md border border-primary-border bg-primary-bg px-2 py-0.5 text-xs font-semibold text-primary">
                  Multiempresa
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Cabeçalho da obra/demanda */}
                <div className="rounded-md border border-border bg-background p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded-md border border-border">
                      OBR.2026120042
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-md border border-st-execution-border bg-st-execution-bg px-2 py-0.5 text-xs font-semibold text-st-execution">
                        Em Execução
                      </span>
                      <span className="inline-flex items-center rounded-md border border-pri-critical-border bg-pri-critical-bg px-2 py-0.5 text-xs font-semibold text-pri-critical">
                        Matriz GUT 100 · Crítica
                      </span>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-foreground">
                    Reforma Estrutural — Unidade Centro
                  </p>
                </div>

                {/* Grid de 2 cards internos */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Custo Direto Acumulado */}
                  <div className="rounded-md border border-border bg-background p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-muted-foreground">
                        Custo Direto Acumulado
                      </span>
                    </div>
                    <p className="text-xl font-bold tracking-tight text-foreground">
                      R$ 148.920,00
                    </p>
                    <div className="space-y-2">
                      {COST_BREAKDOWN.map((item) => (
                        <div key={item.label} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">{item.label}</span>
                            <span className="font-semibold text-foreground">{item.pct}%</span>
                          </div>
                          <div className="h-1.5 w-full rounded-md bg-muted overflow-hidden">
                            <div
                              className={`h-full rounded-md ${item.barClass}`}
                              style={{ width: `${item.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Almoxarifado & RMs */}
                  <div className="rounded-md border border-border bg-background p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                      <PackageCheck className="w-4 h-4 text-primary shrink-0" />
                      Almoxarifado & RMs
                    </div>

                    <div className="space-y-2.5">
                      <div className="rounded-md border border-st-completed-border bg-st-completed-bg p-2.5 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-st-completed shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-st-completed">
                            RM #108 · Aprovada
                          </p>
                          <p className="text-xs text-st-completed">
                            Baixa automática no pátio central
                          </p>
                        </div>
                      </div>

                      <div className="rounded-md border border-border bg-muted/40 p-2.5 flex items-start gap-2">
                        <ReceiptText className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground">
                            NF 44912 · Entrada ativa
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Custo histórico da entrada e trilha imutável
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rodapé da prévia */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-border text-xs text-muted-foreground">
                  <span className="inline-flex flex-wrap items-center gap-1.5 font-medium text-foreground">
                    <FileCheck2 className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Parecer PRC-2026-042 ·</span>
                    <MapPin className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                    <span>GPS + PDF Timbrado (2 assinantes)</span>
                  </span>
                  <span className="inline-flex flex-wrap items-center gap-1.5 font-medium">
                    <Database className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span>Base SINAPI · +65 mil composições</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Barra de provas concretas */}
        <div className="mt-14 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PROOF_ITEMS.map((item) => (
            <div key={item.value} className="space-y-1">
              <p className="text-2xl font-bold tracking-tight text-foreground">
                {item.value}
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
