//src/components/dashboard/PersonalTasksPanel.tsx
"use client";

import React, { useMemo, useState } from "react";
import {
  Trash2,
  Plus,
  ListTodo,
  CalendarClock,
  CheckSquare,
  Square,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { useSelector } from "react-redux";
import { RootState } from "@/lib/redux/store";
import { selectCurrentOrg } from "@/lib/redux/slices/organizationSlice";
import { usePersonalTasks } from "@/lib/hooks/usePersonalTasks";
import type { IPersonalTask } from "@/types/personalTask";

const MAX_TASK_LENGTH = 500;
const COUNTER_THRESHOLD = 400;

export function PersonalTasksPanel() {
  const [newTaskText, setNewTaskText] = useState("");
  const [pasteTruncated, setPasteTruncated] = useState(false);
  const [userToggledCompleted, setUserToggledCompleted] = useState<boolean | null>(null);

  const currentOrg = useSelector(selectCurrentOrg);
  const user = useSelector((state: RootState) => state.auth.user);

  const userId =
    user?.sub ||
    (user as { _id?: string; id?: string } | null)?._id ||
    (user as { id?: string } | null)?.id;
  const orgId =
    typeof currentOrg?.organizationId === "object"
      ? currentOrg.organizationId?._id
      : (currentOrg?.organizationId as string | undefined);
  const orgRole = currentOrg?.role;

  const {
    tasks,
    isLoading,
    isError,
    errorMessage,
    isRefetching,
    refetch,
    addTask,
    toggleTask,
    deleteTask,
  } = usePersonalTasks(orgId, userId, orgRole);

  const { pendingTasks, completedTasks } = useMemo(() => {
    const byNewest = (a: IPersonalTask, b: IPersonalTask) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();

    const pending: IPersonalTask[] = [];
    const completed: IPersonalTask[] = [];

    for (const task of tasks) {
      if (task.completed) {
        completed.push(task);
      } else {
        pending.push(task);
      }
    }

    pending.sort(byNewest);
    completed.sort(byNewest);

    return { pendingTasks: pending, completedTasks: completed };
  }, [tasks]);

  const activeTasksCount = pendingTasks.length;
  const isCompletedOpen =
    userToggledCompleted ?? (pendingTasks.length === 0 || tasks.length <= 5);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    addTask(newTaskText);
    setNewTaskText("");
    setPasteTruncated(false);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData.getData("text");
    const normalizedPaste = pastedText.replace(/[\r\n]+/g, "");
    const input = e.currentTarget;
    const selectionLength =
      (input.selectionEnd ?? 0) - (input.selectionStart ?? 0);
    const projectedLength =
      newTaskText.length - selectionLength + normalizedPaste.length;

    setPasteTruncated(projectedLength > MAX_TASK_LENGTH);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setNewTaskText(value);
    if (value.length < MAX_TASK_LENGTH && pasteTruncated) {
      setPasteTruncated(false);
    }
  };

  const renderTaskItem = (task: IPersonalTask) => (
    <div
      key={task._id}
      className={`group flex items-center gap-2 rounded-md border transition-all ${
        task.completed
          ? "border-transparent"
          : "bg-background border-border hover:border-muted-foreground/30 shadow-sm"
      }`}
    >
      <button
        type="button"
        onClick={() => toggleTask(task)}
        disabled={task.isPendingSync}
        aria-label={
          task.isPendingSync
            ? `Sincronizando tarefa: ${task.text}`
            : task.completed
              ? `Desmarcar tarefa: ${task.text}`
              : `Marcar tarefa como concluída: ${task.text}`
        }
        className="flex flex-1 min-w-0 min-h-11 items-start gap-3 px-2.5 py-2.5 text-left rounded-md focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary active:bg-muted/50 transition-colors disabled:cursor-not-allowed"
      >
        <span className="mt-0.5 flex-shrink-0 text-muted-foreground group-hover:text-foreground transition-colors">
          {task.completed ? (
            <CheckSquare className="w-4 h-4" />
          ) : (
            <Square className="w-4 h-4" />
          )}
        </span>

        <span
          className={`flex-1 min-w-0 text-xs leading-relaxed break-words transition-all ${
            task.completed
              ? "text-muted-foreground line-through"
              : "text-foreground"
          }`}
        >
          {task.text}
        </span>
      </button>

      {task.isPendingSync ? (
        <div
          role="status"
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center text-muted-foreground"
          title="Sincronizando..."
          aria-label="Sincronizando tarefa"
        >
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => deleteTask(task)}
          aria-label={`Excluir tarefa: ${task.text}`}
          className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-60 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 hover:opacity-100 hover:text-destructive focus-visible:opacity-100 focus-visible:text-destructive focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary active:scale-[0.98] transition-all"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );

  if (isLoading) {
    return (
      <div
        className="h-[350px] bg-card border border-border rounded-md shadow-sm flex flex-col overflow-hidden animate-pulse"
        aria-busy="true"
        aria-label="Carregando tarefas"
      >
        <div className="px-5 py-4 border-b border-border bg-muted/10 space-y-2">
          <div className="h-4 w-32 bg-muted rounded-md" />
          <div className="h-3 w-24 bg-muted rounded-md" />
        </div>
        <div className="p-3 bg-background flex items-center gap-2">
          <div className="h-11 flex-1 bg-muted rounded-md" />
          <div className="h-11 w-11 bg-muted rounded-md" />
        </div>
        <div className="flex-1 p-3 bg-muted/5 space-y-2">
          <div className="h-11 w-full bg-muted rounded-md" />
          <div className="h-11 w-full bg-muted rounded-md" />
          <div className="h-11 w-5/6 bg-muted rounded-md" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-md shadow-sm flex flex-col h-[350px] overflow-hidden">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-muted/10">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-foreground flex items-center gap-2 uppercase">
            <ListTodo className="w-4 h-4 text-muted-foreground" />
            Minhas Tarefas
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            {activeTasksCount === 0
              ? "Nenhuma pendência ativa."
              : `${activeTasksCount} pendência${activeTasksCount > 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* Aviso contextual apenas se a sincronização falhar */}
      {isError && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-border bg-muted/20 text-xs text-muted-foreground">
          <span className="min-w-0 leading-snug">
            {errorMessage || "Falha ao sincronizar com o servidor."}
            {tasks.length > 0 ? " Exibindo dados locais." : ""}
          </span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isRefetching}
            aria-label="Tentar novamente"
            className="inline-flex min-h-11 sm:min-h-9 flex-shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1 text-xs font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefetching ? "animate-spin" : ""}`}
            />
            Tentar novamente
          </button>
        </div>
      )}

      {/* Input de Nova Tarefa */}
      <div className="p-3 bg-background">
        <form onSubmit={handleAddTask} className="relative flex items-center gap-2">
          <label htmlFor="personal-task-input" className="sr-only">
            Nova tarefa
          </label>
          <input
            id="personal-task-input"
            type="text"
            placeholder="Nova tarefa..."
            maxLength={MAX_TASK_LENGTH}
            value={newTaskText}
            onChange={handleInputChange}
            onPaste={handlePaste}
            className="flex h-11 sm:h-10 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base sm:text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary shadow-sm"
          />
          <button
            type="submit"
            disabled={!newTaskText.trim()}
            aria-label="Adicionar tarefa"
            className="flex h-11 w-11 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center bg-secondary text-secondary-foreground border border-border rounded-md hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
        {(pasteTruncated || newTaskText.length >= COUNTER_THRESHOLD) && (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>
              {pasteTruncated
                ? `Texto ajustado para o limite de ${MAX_TASK_LENGTH} caracteres.`
                : ""}
            </span>
            <span className="tabular-nums flex-shrink-0">
              {newTaskText.length}/{MAX_TASK_LENGTH}
            </span>
          </div>
        )}
      </div>

      {/* Lista de Tarefas agrupada (Pendentes / Concluídas) */}
      <div className="flex-1 overflow-y-auto p-3 bg-muted/5 space-y-3 scrollbar-thin">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2 pb-5">
            <CalendarClock className="w-8 h-8 stroke-[1.5]" />
            <p className="text-xs font-medium">Lista vazia.</p>
          </div>
        ) : (
          <>
            {pendingTasks.length > 0 && (
              <section aria-label="Tarefas pendentes" className="space-y-1.5">
                {completedTasks.length > 0 && (
                  <h3 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Pendentes ({pendingTasks.length})
                  </h3>
                )}
                {pendingTasks.map(renderTaskItem)}
              </section>
            )}

            {completedTasks.length > 0 && (
              <section aria-label="Tarefas concluídas" className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setUserToggledCompleted(!isCompletedOpen)}
                  aria-expanded={isCompletedOpen}
                  className="flex min-h-11 sm:min-h-9 w-full items-center gap-1.5 rounded-md px-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary active:bg-muted/60 transition-colors"
                >
                  {isCompletedOpen ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5" />
                  )}
                  <span>Concluídas ({completedTasks.length})</span>
                </button>
                {isCompletedOpen && (
                  <div className="space-y-1.5">
                    {completedTasks.map(renderTaskItem)}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
