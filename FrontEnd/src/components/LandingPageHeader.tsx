// FrontEnd/src/components/LandingPageHeader.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import LogoBloco from "./LogoBloco";

const NAV_LINKS = [
  { href: "#comparativo", label: "Comparativo" },
  { href: "#recursos", label: "Recursos" },
  { href: "#segmentos", label: "Segmentos" },
  { href: "#planos", label: "Planos" },
];

export function LandingPageHeader() {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handlePointerDown(event: MouseEvent | TouchEvent) {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setMobileMenuOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    window.addEventListener("resize", handleResize);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  function toggleTheme() {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <LogoBloco href="/" />

        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-1"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="min-h-[44px] px-3 inline-flex items-center rounded-md text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/login"
            className="hidden min-[420px]:inline-flex sm:hidden whitespace-nowrap min-h-[44px] px-3 items-center justify-center rounded-md border border-border bg-background text-sm font-medium text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Entrar
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            aria-label="Alternar tema"
            title={
              mounted
                ? resolvedTheme === "dark"
                  ? "Ativar tema claro"
                  : "Ativar tema escuro"
                : "Alternar tema"
            }
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {mounted ? (
              resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )
            ) : (
              <Sun className="w-4 h-4 opacity-50" />
            )}
          </button>

          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/login"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-md border border-border bg-background text-sm font-medium text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Entrar
            </Link>
            <Link
              href="/signup"
              className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:bg-primary/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Criar conta grátis
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
            className="md:hidden min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-md border border-border bg-card text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          id="landing-mobile-menu"
          className="md:hidden border-t border-border bg-background px-4 py-4 space-y-2"
        >
          <nav aria-label="Menu móvel" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMobileMenu}
                className="min-h-[44px] px-3 inline-flex items-center rounded-md text-sm font-medium text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="pt-3 border-t border-border flex flex-col gap-2 sm:hidden">
            <Link
              href="/login"
              onClick={closeMobileMenu}
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-md border border-border bg-card text-sm font-medium text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Entrar
            </Link>
            <Link
              href="/signup"
              onClick={closeMobileMenu}
              className="min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:bg-primary/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Criar conta grátis
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
