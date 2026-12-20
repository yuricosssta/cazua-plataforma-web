// FrontEnd/src/components/landing/PricingSection.tsx
import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import {
  WHATSAPP_ENTERPRISE_URL,
  WHATSAPP_PRO_URL,
} from "./landingConstants";

interface IPricingTier {
  id: string;
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  ctaLabel: string;
  href: string;
  external: boolean;
  featured: boolean;
}

const TIERS: IPricingTier[] = [
  {
    id: "tier-free",
    name: "FREE",
    price: "R$ 0",
    period: "/mês",
    description:
      "Para validar o fluxo em pequenas operações ou projetos piloto.",
    features: [
      "Até 2 obras ou demandas ativas",
      "500 MB de Acervo Digital em nuvem",
      "1 empresa com papel timbrado próprio",
      "Protocolo automático, Matriz GUT e Parecer PDF",
      "Almoxarifado Central, RM e Custo Direto por Obra",
    ],
    ctaLabel: "Criar conta gratuita",
    href: "/signup",
    external: false,
    featured: false,
  },
  {
    id: "tier-pro",
    name: "PRO",
    price: "Sob consulta",
    description:
      "Para construtoras e escritórios de projetos com múltiplas obras simultâneas e equipe completa.",
    features: [
      "Obras e demandas ilimitadas",
      "50 GB de Acervo Digital em nuvem",
      "Gestão completa de equipe (permissões por perfil + Almoxarifado)",
      "Publicações com organização de texto por IA",
      "Base SINAPI (+65 mil composições) e importação por planilha (CSV)",
      "Suporte técnico prioritário",
    ],
    ctaLabel: "Falar sobre o Plano PRO",
    href: WHATSAPP_PRO_URL,
    external: true,
    featured: true,
  },
  {
    id: "tier-enterprise",
    name: "ENTERPRISE",
    price: "Sob consulta",
    description:
      "Para grupos empresariais, consultorias multi-clientes e secretarias públicas.",
    features: [
      "Tudo do Plano PRO",
      "500 GB de Acervo Digital em nuvem",
      "Gestão Multi-Empresas (múltiplos CNPJs ou órgãos)",
      "Integração dedicada (API) com outros sistemas",
      "Papel timbrado independente por empresa e implantação acompanhada",
    ],
    ctaLabel: "Falar com consultor",
    href: WHATSAPP_ENTERPRISE_URL,
    external: true,
    featured: false,
  },
];

export function PricingSection() {
  return (
    <section
      id="planos"
      className="scroll-mt-2 bg-background border-b border-border py-20 lg:py-24 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Planos
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Comece grátis e escale conforme sua operação cresce
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            Toda conta nasce com acesso real à plataforma, sem cartão de crédito e sem burocracia de implantação.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-6 max-w-6xl mx-auto items-stretch">
          {TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative rounded-md bg-card p-6 sm:p-8 flex flex-col justify-between ${tier.featured
                  ? "border-2 border-primary shadow-sm"
                  : "border border-border"
                }`}
            >
              {tier.featured && (
                <span className="absolute -top-3 left-6 rounded-md bg-primary text-primary-foreground px-2.5 py-1 text-xs font-semibold">
                  Mais popular
                </span>
              )}

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-primary">
                  {tier.name}
                </h3>

                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-sm font-medium text-muted-foreground">
                      {tier.period}
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {tier.description}
                </p>

                <ul className="mt-6 pt-6 border-t border-border space-y-3">
                  {tier.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2.5 text-sm text-foreground/90 leading-snug"
                    >
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                {tier.external ? (
                  <a
                    href={tier.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`min-h-[44px] w-full px-4 inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${tier.featured
                        ? "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80"
                        : "border border-border bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70"
                      }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {tier.ctaLabel}
                      <span className="sr-only"> (abre em nova aba)</span>
                    </span>
                  </a>
                ) : (
                  <Link
                    href={tier.href}
                    className="min-h-[44px] w-full px-4 inline-flex items-center justify-center rounded-md border border-border bg-secondary text-sm font-semibold text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/70 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {tier.ctaLabel}
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
