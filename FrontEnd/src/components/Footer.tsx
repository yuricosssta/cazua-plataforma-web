// FrontEnd/src/components/Footer.tsx
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import LogoBloco from "./LogoBloco";
import { WHATSAPP_COMMERCIAL_URL } from "./landing/landingConstants";

const NAV_LINKS = [
  { href: "#comparativo", label: "Comparativo" },
  { href: "#recursos", label: "Recursos" },
  { href: "#segmentos", label: "Segmentos" },
  { href: "#planos", label: "Planos" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card py-12 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Coluna 1: Marca */}
          <div className="space-y-3">
            <LogoBloco href="/" />
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Sistema em nuvem para governança de obras, almoxarifado rastreável e controle de custos.
            </p>
          </div>

          {/* Coluna 2: Navegação */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Navegação
            </h3>
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="min-h-[44px] min-w-[44px] px-2 -mx-2 inline-flex items-center rounded-md text-sm text-muted-foreground hover:text-foreground active:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coluna 3: Acesso & Comercial */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Acesso e Comercial
            </h3>
            <ul className="flex flex-col">
              <li>
                <Link
                  href="/login"
                  className="min-h-[44px] min-w-[44px] px-2 -mx-2 inline-flex items-center rounded-md text-sm text-muted-foreground hover:text-foreground active:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Entrar na plataforma
                </Link>
              </li>
              <li>
                <Link
                  href="/signup"
                  className="min-h-[44px] min-w-[44px] px-2 -mx-2 inline-flex items-center rounded-md text-sm text-muted-foreground hover:text-foreground active:text-foreground transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Criar conta gratuita
                </Link>
              </li>
              <li>
                <a
                  href={WHATSAPP_COMMERCIAL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] min-w-[44px] px-2 -mx-2 inline-flex items-center gap-2 rounded-md text-sm font-medium text-primary hover:underline active:opacity-80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>
                    Falar no WhatsApp comercial
                    <span className="sr-only"> (abre em nova aba)</span>
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {year} Grupo Cazuá. Todos os direitos reservados.</p>
          <p>Ambiente seguro multiempresa · Backups diários automatizados</p>
        </div>
      </div>
    </footer>
  );
}
