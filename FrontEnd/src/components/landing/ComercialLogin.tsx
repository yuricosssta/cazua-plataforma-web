// FrontEnd/src/components/landing/ComercialLogin.tsx
import { ClipboardList, Database, PackageCheck } from "lucide-react";
import LogoBloco from "@/components/LogoBloco";

const HIGHLIGHTS = [
  {
    icon: ClipboardList,
    title: "Governança Técnica & Matriz GUT",
    description:
      "Protocolo automático, linha do tempo auditável e parecer oficial em PDF timbrado com GPS e múltiplos assinantes.",
  },
  {
    icon: PackageCheck,
    title: "Almoxarifado & Custo Direto Real",
    description:
      "Entradas por NF, aprovação de RMs, devolução de sobras e estorno contábil imutável com apropriação automática por obra.",
  },
  {
    icon: Database,
    title: "Base SINAPI & Multiempresa",
    description:
      "+65 mil composições pesquisáveis por UF/competência, Publicações com IA e controle de permissões por empresa.",
  },
];

export function ComercialLogin() {
  const year = new Date().getFullYear();

  return (
    <aside className="relative hidden lg:flex h-full flex-col justify-between bg-muted/40 border-l border-border text-foreground p-10 xl:p-14">
      <div className="relative z-10">
        <LogoBloco href="/" />
      </div>

      <div className="relative z-10 my-auto max-w-lg py-10 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Sistema em nuvem para engenharia · Multiempresa
          </p>
          <h2 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-foreground">
            Governança de obras, almoxarifado rastreável e custos reais.
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Plataforma única para construtoras, escritórios de projetos e setor público saírem das planilhas e do WhatsApp.
          </p>
        </div>

        <div className="space-y-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-4 rounded-md border border-border bg-card p-4"
              >
                <div className="p-2 rounded-md bg-primary-bg text-primary border border-primary-border shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p
        suppressHydrationWarning
        className="relative z-10 text-xs text-muted-foreground font-medium"
      >
        © {year} Cazuá - Gestão inteligente de projetos
      </p>
    </aside>
  );
}
