// FrontEnd/src/components/landing/SegmentsSection.tsx
"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  HardHat,
  Landmark,
  MessageCircle,
  ShieldQuestion,
} from "lucide-react";
import { buildWhatsAppUrl } from "./landingConstants";

interface ISegment {
  id: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
  pain: string;
  pitch: string;
  modules: string[];
  objection: string;
  answer: string;
  whatsappMessage: string;
}

const SEGMENTS: ISegment[] = [
  {
    id: "construtoras",
    label: "Construtoras e Empreiteiras",
    shortLabel: "Construtoras",
    icon: HardHat,
    pain: "Desperdício e descontrole de material entre o pátio central e múltiplas obras simultâneas, dificultando enxergar o custo real de cada empreendimento.",
    pitch:
      "Saia das planilhas de estoque e das requisições pelo WhatsApp. Controle entradas por NF, aprove solicitações de campo com baixa automática e acompanhe o custo direto acumulado de cada obra em tempo real.",
    modules: [
      "Almoxarifado Central (RM, envio direto, devolução e estorno auditável)",
      "Custo Direto Acumulado por Obra e categoria",
      "Obras, demandas e Publicações (procedimentos e avisos)",
      "Acervo Digital em nuvem e consulta à base SINAPI",
    ],
    objection: "Meus almoxarifes não vão se adaptar a um ERP complexo.",
    answer:
      "Interface minimalista, busca rápida de obra sem acentos e fluxo direto de requisição, aprovação e baixa no pátio central.",
    whatsappMessage:
      "Olá! Represento uma construtora/empreiteira e gostaria de conhecer o Sistema Cazuá.",
  },
  {
    id: "pmos",
    label: "Escritórios de Projetos e Gestoras",
    shortLabel: "Gestoras e Projetos",
    icon: Briefcase,
    pain: "Grande volume de demandas técnicas dispersas, dificuldade em justificar prioridades para clientes e retrabalho na emissão de pareceres formais com evidências.",
    pitch:
      "Centralize toda a carteira de demandas com protocolo único, priorize com Matriz GUT e emita pareceres técnicos timbrados com geolocalização, fotos e histórico auditável em minutos.",
    modules: [
      "Projetos e demandas (6 status + Matriz GUT 1–125)",
      "Parecer Técnico com mapa/GPS e PDF multi-assinantes",
      "Linha do tempo unificada e Publicações normativas",
      "Permissões por equipe e Minhas Tarefas sincronizadas",
    ],
    objection: "Cada cliente exige um papel timbrado diferente.",
    answer:
      "Ambiente separado por empresa com identidade visual (logo, cabeçalho e rodapé) própria e aplicada automaticamente nos PDFs.",
    whatsappMessage:
      "Olá! Atuo em escritório de projetos / gestora de engenharia e gostaria de conhecer o Sistema Cazuá.",
  },
  {
    id: "setor-publico",
    label: "Setor Público e Prefeituras",
    shortLabel: "Setor Público",
    icon: Landmark,
    pain: "Exigência de rastreabilidade para auditoria e órgãos de controle, padronização de protocolos oficiais, priorização transparente e referência em tabelas SINAPI.",
    pitch:
      "Governança, transparência e trilha de auditoria pronta para prestação de contas: protocolo automático, parecer técnico oficial em papel timbrado, consulta a composições por UF/competência e almoxarifado sem exclusão definitiva de registros.",
    modules: [
      "Protocolo automático (ex.: OBR.2026120001) e importação em lote via planilha (CSV)",
      "Histórico permanente (sem exclusão definitiva) e estorno contábil imutável",
      "PDF oficial timbrado com múltiplos assinantes",
      "Base de composições SINAPI por UF/competência e Publicações",
    ],
    objection: "E se alguém apagar um lançamento ou parecer importante?",
    answer:
      "O sistema proíbe a exclusão definitiva de registros em todo o fluxo. Correções ocorrem apenas por estorno contábil imutável com autor, data e justificativa obrigatória.",
    whatsappMessage:
      "Olá! Represento um órgão público / prefeitura e gostaria de conversar sobre o Sistema Cazuá.",
  },
];

export function SegmentsSection() {
  const [activeId, setActiveId] = useState<string>(SEGMENTS[0].id);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeSegment =
    SEGMENTS.find((segment) => segment.id === activeId) ?? SEGMENTS[0];
  const ActiveIcon = activeSegment.icon;

  function handleTabKeyDown(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % SEGMENTS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + SEGMENTS.length) % SEGMENTS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = SEGMENTS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveId(SEGMENTS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <section
      id="segmentos"
      className="scroll-mt-2 bg-muted/30 border-b border-border py-20 lg:py-24 px-4 sm:px-6"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Para quem é
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            Feito sob medida para quem responde por obra, custo e auditoria
          </h2>
          <p className="text-base text-muted-foreground leading-relaxed">
            Selecione o perfil da sua operação para ver como o Cazuá se encaixa na rotina do seu time.
          </p>
        </div>

        {/* Seletor de abas acessível */}
        <div
          role="tablist"
          aria-label="Segmentos atendidos pelo Sistema Cazuá"
          className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-2 max-w-3xl mx-auto p-1.5 rounded-md border border-border bg-card"
        >
          {SEGMENTS.map((segment, index) => {
            const Icon = segment.icon;
            const isSelected = segment.id === activeSegment.id;
            return (
              <button
                key={segment.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`tab-${segment.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${segment.id}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveId(segment.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`min-h-[44px] px-4 inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${isSelected
                    ? "bg-primary text-primary-foreground active:bg-primary/80"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted active:bg-muted/80"
                  }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{segment.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Painel do segmento selecionado */}
        <div
          key={activeSegment.id}
          role="tabpanel"
          id={`panel-${activeSegment.id}`}
          aria-labelledby={`tab-${activeSegment.id}`}
          tabIndex={0}
          className="mt-8 rounded-md border border-border bg-card p-6 sm:p-8 lg:p-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2.5">
                <div className="rounded-md bg-primary-bg text-primary border border-primary-border p-2">
                  <ActiveIcon className="w-5 h-5" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-foreground">
                  {activeSegment.label}
                </h3>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Dor central
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {activeSegment.pain}
                </p>
              </div>

              <blockquote className="rounded-md border border-primary-border bg-primary-bg p-4 sm:p-5">
                <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
                  “{activeSegment.pitch}”
                </p>
              </blockquote>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <Link
                  href="/signup"
                  className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:bg-primary/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Começar gratuitamente
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={buildWhatsAppUrl(activeSegment.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-5 inline-flex items-center justify-center gap-2 rounded-md border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted active:bg-muted/80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <MessageCircle className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    Falar com especialista
                    <span className="sr-only"> (abre em nova aba)</span>
                  </span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="rounded-md border border-border bg-background p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  Módulos-chave para este perfil
                </p>
                <ul className="space-y-2.5">
                  {activeSegment.modules.map((mod) => (
                    <li
                      key={mod}
                      className="flex items-start gap-2.5 text-sm text-foreground/90 leading-snug"
                    >
                      <CheckCircle2 className="w-4 h-4 text-st-completed shrink-0 mt-0.5" />
                      <span>{mod}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-md border border-border bg-muted/40 p-5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                  <ShieldQuestion className="w-4 h-4 text-primary shrink-0" />
                  Dúvida comum respondida
                </div>
                <p className="text-sm font-semibold text-foreground">
                  “{activeSegment.objection}”
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {activeSegment.answer}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
