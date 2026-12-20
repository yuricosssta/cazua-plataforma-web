//src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import { Inter } from 'next/font/google';
import { ReduxProvider } from "@/providers/ReduxProvider";
import { ThemeProvider } from "../providers/ThemeProvider";
import AuthInitializer from "@/providers/AuthInitializer";
import { SonnerToaster } from "@/components/ui/SonnerToaster";

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: {
    template: '%s | Cazuá',
    default: 'Cazuá - Gestão inteligente de projetos',
  },
  description: "Sistema online em nuvem para construtoras, escritórios de projetos e setor público. Governança de obras e demandas, parecer técnico em PDF timbrado, almoxarifado rastreável com estorno imutável, custo direto por obra e base SINAPI.",
  keywords: ['gestão de obras', 'governança de obras', 'almoxarifado central', 'custo direto por obra', 'parecer técnico pdf', 'matriz gut', 'composições sinapi', 'software para construtoras', 'pmo engenharia', 'setor público'],
  openGraph: {
    title: 'Cazuá - Gestão inteligente de projetos',
    description: 'Da triagem técnica com Matriz GUT e parecer PDF timbrado ao controle de estoque com estorno imutável e base SINAPI — feito para construtoras, escritórios de projetos e setor público.',
    url: 'https://grupocazua.com.br',
    siteName: 'Cazuá',
    locale: 'pt_BR',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider>
          <ReduxProvider>
            <AuthInitializer>
              {children}
              <SonnerToaster />
            </AuthInitializer>
          </ReduxProvider>
        </ThemeProvider>
      </body>

    </html>
  );
}