// src/components/posts/UnsavedChangesModal.tsx
"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, X } from "lucide-react";

interface UnsavedChangesModalProps {
  isOpen: boolean;
  onContinueEditing: () => void;
  onDiscard: () => void;
}

export function UnsavedChangesModal({
  isOpen,
  onContinueEditing,
  onDiscard,
}: UnsavedChangesModalProps) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const continueButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    continueButtonRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onContinueEditing();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onContinueEditing]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unsaved-changes-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onContinueEditing();
        }
      }}
      className="fixed inset-0 z-[200] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
    >
      <div className="bg-card w-full max-w-md rounded-md shadow-2xl border border-border p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-md bg-destructive/10 text-destructive shrink-0 mt-0.5">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h2
                id="unsaved-changes-modal-title"
                className="text-lg font-bold tracking-tight text-foreground"
              >
                Descartar alterações?
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Você possui alterações não salvas nesta publicação. Se sair agora, elas serão perdidas.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Fechar modal"
            onClick={onContinueEditing}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center -mr-2 -mt-2 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
          <button
            ref={continueButtonRef}
            type="button"
            onClick={onContinueEditing}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground border border-border hover:bg-muted h-11 sm:h-10 px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Continuar editando
          </button>
          <button
            type="button"
            onClick={onDiscard}
            className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-destructive text-destructive-foreground hover:bg-destructive/90 h-11 sm:h-10 px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Descartar e sair
          </button>
        </div>
      </div>
    </div>
  );
}
