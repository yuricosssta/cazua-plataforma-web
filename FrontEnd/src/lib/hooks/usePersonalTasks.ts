// src/lib/hooks/usePersonalTasks.ts
import { useEffect, useState } from "react";
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createPersonalTask,
  deletePersonalTask,
  listPersonalTasks,
  restorePersonalTask,
  syncPersonalTasks,
  updatePersonalTask,
} from "@/lib/services/personalTaskService";
import type {
  ILegacyLocalTask,
  IPersonalTask,
  ISyncPersonalTaskItemPayload,
} from "@/types/personalTask";

const MAX_TASK_TEXT_LENGTH = 500;
const SYNC_BATCH_SIZE = 500;

export const PERSONAL_TASKS_QUERY_KEY = (orgId: string, userId: string) =>
  ["personal-tasks", orgId, userId] as const;

export const getLegacyStorageKey = (orgId: string, userId: string) =>
  `@cazua:tasks_${orgId}_${userId}`;

export const getCacheStorageKey = (orgId: string, userId: string) =>
  `@cazua:tasks_cache_${orgId}_${userId}`;

export const getMigratedFlagKey = (orgId: string, userId: string) =>
  `@cazua:tasks_migrated_${orgId}_${userId}`;

function safeReadJson<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeCache(orgId: string, userId: string, tasks: IPersonalTask[]) {
  if (typeof window === "undefined" || !orgId || !userId) return;
  try {
    const persisted = tasks.filter((t) => !t.isPendingSync);
    localStorage.setItem(
      getCacheStorageKey(orgId, userId),
      JSON.stringify(persisted),
    );
  } catch {
    // Ignore quota or storage unavailability errors
  }
}

function readLegacyTasks(orgId: string, userId: string): ILegacyLocalTask[] {
  const parsed = safeReadJson<unknown>(getLegacyStorageKey(orgId, userId));
  return Array.isArray(parsed) ? (parsed as ILegacyLocalTask[]) : [];
}

function sanitizeLegacyTasks(
  items: ILegacyLocalTask[],
): ISyncPersonalTaskItemPayload[] {
  const result: ISyncPersonalTaskItemPayload[] = [];
  for (const item of items) {
    const rawText = typeof item?.text === "string" ? item.text.trim() : "";
    if (!rawText) continue;

    const text = rawText.slice(0, MAX_TASK_TEXT_LENGTH);
    const clientId =
      typeof item?.id === "string" && item.id.trim().length > 0
        ? item.id.trim().slice(0, 128)
        : crypto.randomUUID();

    let createdAt: number | string | undefined;
    if (typeof item?.createdAt === "number" && Number.isFinite(item.createdAt) && item.createdAt > 0) {
      createdAt = Math.trunc(item.createdAt);
    } else if (typeof item?.createdAt === "string") {
      const date = new Date(item.createdAt);
      if (!Number.isNaN(date.getTime())) {
        createdAt = date.toISOString();
      }
    }

    result.push({
      clientId,
      text,
      completed: Boolean(item?.completed),
      ...(createdAt !== undefined ? { createdAt } : {}),
    });
  }
  return result;
}

function readInitialCache(orgId: string, userId: string): IPersonalTask[] | undefined {
  if (typeof window === "undefined" || !orgId || !userId) return undefined;

  const cached = safeReadJson<unknown>(getCacheStorageKey(orgId, userId));
  if (Array.isArray(cached)) {
    return cached as IPersonalTask[];
  }

  const migrated = localStorage.getItem(getMigratedFlagKey(orgId, userId)) === "1";
  if (!migrated) {
    const legacy = readLegacyTasks(orgId, userId);
    if (legacy.length > 0) {
      return legacy
        .filter((item) => typeof item?.text === "string" && item.text.trim().length > 0)
        .map((item) => ({
          _id: item.id || crypto.randomUUID(),
          clientId: item.id,
          text: String(item.text).trim().slice(0, MAX_TASK_TEXT_LENGTH),
          completed: Boolean(item.completed),
          createdAt: item.createdAt
            ? new Date(item.createdAt).toISOString()
            : new Date().toISOString(),
          isPendingSync: true,
        }));
    }
  }

  return undefined;
}

/**
 * Opções compartilhadas do React Query para listar/sincronizar tarefas pessoais.
 */
export function getPersonalTasksQueryOptions(
  orgId: string,
  userId: string,
  orgRole?: string,
) {
  return queryOptions<IPersonalTask[]>({
    queryKey: PERSONAL_TASKS_QUERY_KEY(orgId, userId),
    queryFn: async () => {
      const migratedKey = getMigratedFlagKey(orgId, userId);
      const legacyKey = getLegacyStorageKey(orgId, userId);
      const isBrowser = typeof window !== "undefined";
      const alreadyMigrated = isBrowser
        ? localStorage.getItem(migratedKey) === "1"
        : true;

      if (isBrowser && !alreadyMigrated) {
        const legacyItems = readLegacyTasks(orgId, userId);
        const sanitized = sanitizeLegacyTasks(legacyItems);

        if (sanitized.length > 0) {
          let latestTasks: IPersonalTask[] = [];
          for (let i = 0; i < sanitized.length; i += SYNC_BATCH_SIZE) {
            const batch = sanitized.slice(i, i + SYNC_BATCH_SIZE);
            const response = await syncPersonalTasks(orgId, batch, orgRole);
            latestTasks = response.tasks;
          }

          localStorage.setItem(migratedKey, "1");
          localStorage.removeItem(legacyKey);
          writeCache(orgId, userId, latestTasks);
          return latestTasks;
        }

        localStorage.setItem(migratedKey, "1");
        localStorage.removeItem(legacyKey);
      }

      const tasks = await listPersonalTasks(orgId, orgRole);
      writeCache(orgId, userId, tasks);
      return tasks;
    },
    staleTime: 60 * 1000,
    gcTime: 15 * 60 * 1000,
  });
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function usePersonalTasks(
  orgId?: string,
  userId?: string,
  orgRole?: string,
) {
  const queryClient = useQueryClient();
  const [isHydrated, setIsHydrated] = useState(false);

  const safeOrgId = orgId ?? "";
  const safeUserId = userId ?? "";
  const enabled = isHydrated && Boolean(safeOrgId && safeUserId);
  const queryKey = PERSONAL_TASKS_QUERY_KEY(safeOrgId, safeUserId);

  // Marca hidratação client-side e pré-popula o cache em memória a partir do localStorage
  useEffect(() => {
    setIsHydrated(true);
    if (!safeOrgId || !safeUserId) return;

    const existing = queryClient.getQueryData<IPersonalTask[]>(queryKey);
    if (existing === undefined) {
      const localCache = readInitialCache(safeOrgId, safeUserId);
      if (localCache !== undefined) {
        queryClient.setQueryData(queryKey, localCache, { updatedAt: 0 });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeOrgId, safeUserId, queryClient]);

  // Sincronização entre abas abertas do mesmo navegador
  useEffect(() => {
    if (!safeOrgId || !safeUserId) return;
    const cacheKey = getCacheStorageKey(safeOrgId, safeUserId);

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== cacheKey) return;
      if (!event.newValue) {
        queryClient.setQueryData(queryKey, []);
        return;
      }
      try {
        const parsed = JSON.parse(event.newValue) as IPersonalTask[];
        if (Array.isArray(parsed)) {
          queryClient.setQueryData(queryKey, parsed);
        }
      } catch {
        // Ignore malformed cross-tab payloads
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [safeOrgId, safeUserId, queryClient]);

  const query = useQuery({
    ...getPersonalTasksQueryOptions(safeOrgId, safeUserId, orgRole),
    enabled,
  });

  const addMutation = useMutation({
    mutationFn: async (vars: { text: string; clientId: string }) => {
      return createPersonalTask(safeOrgId, vars, orgRole);
    },
    onMutate: async (vars) => {
      await queryClient.cancelQueries({ queryKey });
      const optimisticTask: IPersonalTask = {
        _id: vars.clientId,
        clientId: vars.clientId,
        text: vars.text,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString(),
        isPendingSync: true,
      };
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => [
        optimisticTask,
        ...old,
      ]);
      return { clientId: vars.clientId };
    },
    onSuccess: (created, vars) => {
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        const next = old.map((t) =>
          t.clientId === vars.clientId || t._id === vars.clientId ? created : t,
        );
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
    },
    onError: (error, _vars, context) => {
      if (context?.clientId) {
        queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
          const next = old.filter(
            (t) => t.clientId !== context.clientId && t._id !== context.clientId,
          );
          writeCache(safeOrgId, safeUserId, next);
          return next;
        });
      }
      toast.error(getErrorMessage(error, "Não foi possível salvar a tarefa."));
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (vars: { task: IPersonalTask; nextCompleted: boolean }) => {
      return updatePersonalTask(
        safeOrgId,
        vars.task._id,
        { completed: vars.nextCompleted },
        orgRole,
      );
    },
    onMutate: async ({ task, nextCompleted }) => {
      await queryClient.cancelQueries({ queryKey });
      const previousTask = task;
      const nextCompletedAt = nextCompleted ? new Date().toISOString() : null;
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        const next = old.map((t) =>
          t._id === task._id
            ? { ...t, completed: nextCompleted, completedAt: nextCompletedAt }
            : t,
        );
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
      return { previousTask };
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        const next = old.map((t) => (t._id === updated._id ? updated : t));
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
    },
    onError: (error, _vars, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
          const next = old.map((t) =>
            t._id === context.previousTask._id ? context.previousTask : t,
          );
          writeCache(safeOrgId, safeUserId, next);
          return next;
        });
      }
      toast.error(getErrorMessage(error, "Não foi possível atualizar a tarefa."));
    },
  });

  const restoreMutation = useMutation({
    mutationFn: async (vars: { task: IPersonalTask; previousIndex: number }) => {
      return restorePersonalTask(safeOrgId, vars.task._id, orgRole);
    },
    onMutate: async ({ task, previousIndex }) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        if (old.some((t) => t._id === task._id)) return old;
        const next = [...old];
        const insertAt =
          previousIndex >= 0 && previousIndex <= next.length
            ? previousIndex
            : 0;
        next.splice(insertAt, 0, task);
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
      return { taskId: task._id };
    },
    onSuccess: (restored) => {
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        const next = old.map((t) => (t._id === restored._id ? restored : t));
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
    },
    onError: (error, _vars, context) => {
      if (context?.taskId) {
        queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
          const next = old.filter((t) => t._id !== context.taskId);
          writeCache(safeOrgId, safeUserId, next);
          return next;
        });
      }
      toast.error(getErrorMessage(error, "Não foi possível restaurar a tarefa."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (task: IPersonalTask) => {
      return deletePersonalTask(safeOrgId, task._id, orgRole);
    },
    onMutate: async (task) => {
      await queryClient.cancelQueries({ queryKey });
      const current = queryClient.getQueryData<IPersonalTask[]>(queryKey) ?? [];
      const previousIndex = current.findIndex((t) => t._id === task._id);
      queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
        const next = old.filter((t) => t._id !== task._id);
        writeCache(safeOrgId, safeUserId, next);
        return next;
      });
      return { previousTask: task, previousIndex };
    },
    onSuccess: (_res, _task, context) => {
      if (!context?.previousTask) return;
      const { previousTask, previousIndex } = context;
      toast("Tarefa excluída.", {
        action: {
          label: "Desfazer",
          onClick: () => {
            restoreMutation.mutate({
              task: previousTask,
              previousIndex,
            });
          },
        },
      });
    },
    onError: (error, _task, context) => {
      if (context?.previousTask) {
        queryClient.setQueryData<IPersonalTask[]>(queryKey, (old = []) => {
          if (old.some((t) => t._id === context.previousTask._id)) return old;
          const next = [...old];
          const insertAt =
            context.previousIndex >= 0 && context.previousIndex <= next.length
              ? context.previousIndex
              : 0;
          next.splice(insertAt, 0, context.previousTask);
          writeCache(safeOrgId, safeUserId, next);
          return next;
        });
      }
      toast.error(getErrorMessage(error, "Não foi possível excluir a tarefa."));
    },
  });

  const addTask = (rawText: string) => {
    if (!enabled) return;
    const text = rawText.trim().slice(0, MAX_TASK_TEXT_LENGTH);
    if (!text) return;
    addMutation.mutate({ text, clientId: crypto.randomUUID() });
  };

  const toggleTask = (task: IPersonalTask) => {
    if (!enabled || task.isPendingSync) return;
    toggleMutation.mutate({ task, nextCompleted: !task.completed });
  };

  const deleteTask = (task: IPersonalTask) => {
    if (!enabled || task.isPendingSync) return;
    deleteMutation.mutate(task);
  };

  return {
    tasks: query.data ?? [],
    isLoading: !enabled || (query.isLoading && !query.data),
    isError: enabled && query.isError,
    errorMessage:
      enabled && query.isError
        ? getErrorMessage(query.error, "Falha ao sincronizar com o servidor.")
        : null,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
    addTask,
    toggleTask,
    deleteTask,
  };
}
