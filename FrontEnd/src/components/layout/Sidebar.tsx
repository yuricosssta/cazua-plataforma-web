// src/components/layout/Sidebar.tsx
"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Users,
  BarChart3,
  Settings,
  BookOpenText,
  Menu,
  Archive,
  Package,
  FolderKanban,
  X,
} from "lucide-react";
import { OrgSwitcher } from "@/components/dashboard/OrgSwitcher";
import { usePathname } from "next/navigation";
import LogoBloco from "../LogoBloco";

export function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const dashboardLinks = [
    { name: "Visão Geral", href: "/dashboard", icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
  ];

  const managementLinks = [
    { name: "Almoxarifado Central", href: "/dashboard/resources", icon: <Package className="w-4 h-4 shrink-0" /> },
    { name: "Planejamento", href: "/dashboard/planning", icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
    { name: "Projetos e Demandas", href: "/dashboard/projects", icon: <FolderKanban className="w-4 h-4 shrink-0" /> },
    { name: "Publicações", href: "/dashboard/posts", icon: <BookOpenText className="w-4 h-4 shrink-0" /> },
    { name: "Recursos Humanos", href: "/dashboard/people", icon: <Users className="w-4 h-4 shrink-0" /> },
  ];

  const settingsLinks = [
    { name: "Armazenamento", href: "/dashboard/storage", icon: <Archive className="w-4 h-4 shrink-0" /> },
    { name: "Configurações", href: "/dashboard/settings", icon: <Settings className="w-4 h-4 shrink-0" /> },
  ];

  return (
    <>
      {/* Botão Hamburger (Mobile apenas) */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Abrir menu de navegação"
        aria-expanded={isOpen}
        className="md:hidden fixed top-3 left-3 z-40 min-h-[44px] min-w-[44px] flex items-center justify-center bg-background border border-border rounded-md shadow-sm text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Backdrop (Mobile apenas) */}
      {isOpen && (
        <div
          aria-hidden="true"
          className="md:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar (Gaveta no Mobile / Fixa no Desktop) */}
      <aside
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-50 w-[230px] border-r border-border bg-background flex flex-col h-full flex-shrink-0 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-14 flex items-center justify-between px-6 border-b border-border">
          <LogoBloco />
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Fechar menu de navegação"
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-border">
          <OrgSwitcher />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-6">
          <div className="space-y-1">
            {dashboardLinks.map((link) => (
              <NavItem
                key={link.name}
                href={link.href}
                icon={link.icon}
                label={link.name}
                onClick={() => setIsOpen(false)}
              />
            ))}
          </div>

          <div>
            <p className="px-3 text-xs font-medium text-muted-foreground mb-2">Gerenciamento</p>
            <div className="space-y-1">
              {managementLinks.map((link) => (
                <NavItem
                  key={link.name}
                  href={link.href}
                  icon={link.icon}
                  label={link.name}
                  onClick={() => setIsOpen(false)}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="px-3 text-xs font-medium text-muted-foreground mb-2">Configurações</p>
            <div className="space-y-1">
              {settingsLinks.map((link) => (
                <NavItem
                  key={link.name}
                  href={link.href}
                  icon={link.icon}
                  label={link.name}
                  onClick={() => setIsOpen(false)}
                />
              ))}
            </div>
          </div>
        </nav>
      </aside>
    </>
  );
}

function NavItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/dashboard"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? "page" : undefined}
      className={`flex items-center gap-3 px-3 min-h-[44px] md:min-h-0 py-3 md:py-2 text-sm font-medium rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        isActive
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
