// src/app/(main)/dashboard/settings/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { AppDispatch } from "@/lib/redux/store";
import { logout } from "@/lib/redux/slices/authSlice";
import { clearOrganizationState } from "@/lib/redux/slices/organizationSlice";
import { DataManagement } from "@/components/dashboard/settings/DataManagement";
import { LogOut, Palette, X, Globe } from "lucide-react";
import { BrandingSettings } from "@/components/dashboard/settings/BrandingSettings";
import { LandingPageSettings } from "@/components/dashboard/settings/LandingPageSettings";

export default function GeneralSettingsPage() {
  const dispatch = useDispatch<AppDispatch>();

  const [isBrandingModalOpen, setIsBrandingModalOpen] = useState(false);
  const [isLandingPageModalOpen, setIsLandingPageModalOpen] = useState(false);

  useEffect(() => {
    if (!isBrandingModalOpen && !isLandingPageModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsBrandingModalOpen(false);
        setIsLandingPageModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isBrandingModalOpen, isLandingPageModalOpen]);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearOrganizationState());
    localStorage.removeItem("token");
    window.location.replace("/login");
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col space-y-10 text-foreground pb-10">
      {/* Cabeçalho */}
      <div className="border-b border-border pb-6 pt-2">
        <h1 className="text-2xl font-bold tracking-tight">Configurações Gerais</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Ajustes globais do sistema e gestão de dados sensíveis.
        </p>
      </div>

      <div className="flex flex-col space-y-8">
        {/* Identidade Visual */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Identidade Visual
          </h2>
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border bg-card p-5 rounded-md shadow-sm">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                Papel Timbrado e Logomarca
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Configure o cabeçalho e rodapé para a exportação de Pareceres e Diários de Obra.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsBrandingModalOpen(true)}
              className="h-11 sm:h-10 px-4 py-2 bg-primary text-primary-foreground border border-transparent rounded-md text-sm font-bold hover:bg-primary/90 transition-colors shadow-sm flex items-center justify-center gap-2 w-full sm:w-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Palette className="w-4 h-4" /> Personalizar
            </button>
          </section>
        </div>

        {/* Presença Digital (Landing Page) */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Presença Digital
          </h2>
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border bg-card p-5 rounded-md shadow-sm">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                Site Público (Landing Page)
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Configure o domínio, identidade e formulários de captura do seu site público.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsLandingPageModalOpen(true)}
              className="h-11 sm:h-10 px-4 py-2 bg-secondary text-secondary-foreground border border-border rounded-md text-sm font-bold hover:bg-muted transition-colors shadow-sm flex items-center justify-center gap-2 w-full sm:w-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Globe className="w-4 h-4" /> Configurar Site
            </button>
          </section>
        </div>

        {/* Gestão de Dados (Componente Isolado) */}
        <div className="space-y-3">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Gestão e Importação
          </h2>
          <DataManagement />
        </div>

        {/* Zona de Perigo / Logout */}
        <div className="space-y-3 pt-6 border-t border-border">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
            Acesso
          </h2>
          <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-border bg-card p-5 rounded-md shadow-sm">
            <div>
              <h3 className="text-sm font-semibold flex items-center gap-2">
                Encerrar Sessão
              </h3>
              <p className="text-xs text-muted-foreground mt-1">
                Sair da sua conta global no Cazuá de forma segura.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="h-11 sm:h-10 px-4 py-2 bg-secondary text-secondary-foreground border border-border rounded-md text-sm font-bold hover:bg-muted transition-colors shadow-sm flex items-center justify-center gap-2 w-full sm:w-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </section>
        </div>
      </div>

      {/* --- MODAL DE BRANDING SETTINGS --- */}
      {isBrandingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="branding-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBrandingModalOpen(false);
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
        >
          <div className="bg-background w-full max-w-4xl max-h-[90vh] rounded-md shadow-2xl border border-border flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <h2 id="branding-modal-title" className="text-lg font-bold tracking-tight">
                Configurações de Identidade
              </h2>
              <button
                type="button"
                aria-label="Fechar modal"
                onClick={() => setIsBrandingModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <BrandingSettings />
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL DE LANDING PAGE SETTINGS --- */}
      {isLandingPageModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="landing-page-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsLandingPageModalOpen(false);
          }}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
        >
          <div className="bg-background w-full max-w-4xl max-h-[90vh] rounded-md shadow-2xl border border-border flex flex-col animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <h2 id="landing-page-modal-title" className="text-lg font-bold tracking-tight">
                Configurações do Site Público
              </h2>
              <button
                type="button"
                aria-label="Fechar modal"
                onClick={() => setIsLandingPageModalOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              <LandingPageSettings />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
