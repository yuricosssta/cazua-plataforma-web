// src/lib/services/personalTaskService.ts
import { fetchBff } from '@/lib/api/fetchBff';
import type {
  IPersonalTask,
  ISyncPersonalTaskItemPayload,
  ISyncPersonalTasksResponse,
} from '@/types/personalTask';

function buildOrgHeaders(orgId: string, orgRole?: string): Record<string, string> {
  return {
    'x-org-id': orgId,
    ...(orgRole ? { 'x-org-role': orgRole } : {}),
  };
}

function normalizeTask(raw: Partial<IPersonalTask> & { id?: string }): IPersonalTask {
  const id = String(raw._id || raw.id || raw.clientId || '');
  const createdAt = raw.createdAt
    ? new Date(raw.createdAt).toISOString()
    : new Date().toISOString();

  return {
    _id: id,
    organizationId: raw.organizationId ? String(raw.organizationId) : undefined,
    userId: raw.userId ? String(raw.userId) : undefined,
    clientId: raw.clientId,
    text: String(raw.text ?? ''),
    completed: Boolean(raw.completed),
    completedAt: raw.completedAt ? new Date(raw.completedAt).toISOString() : null,
    isActive: raw.isActive ?? true,
    createdAt,
    updatedAt: raw.updatedAt ? new Date(raw.updatedAt).toISOString() : undefined,
    isPendingSync: false,
  };
}

export const listPersonalTasks = async (
  orgId: string,
  orgRole?: string,
): Promise<IPersonalTask[]> => {
  const data = await fetchBff<IPersonalTask[]>(
    `/api/organizations/${orgId}/personal-tasks`,
    {
      headers: buildOrgHeaders(orgId, orgRole),
    },
  );
  return Array.isArray(data) ? data.map(normalizeTask) : [];
};

export const createPersonalTask = async (
  orgId: string,
  payload: { text: string; clientId: string },
  orgRole?: string,
): Promise<IPersonalTask> => {
  const data = await fetchBff<IPersonalTask>(
    `/api/organizations/${orgId}/personal-tasks`,
    {
      method: 'POST',
      headers: buildOrgHeaders(orgId, orgRole),
      body: JSON.stringify(payload),
    },
  );
  return normalizeTask(data);
};

export const syncPersonalTasks = async (
  orgId: string,
  tasks: ISyncPersonalTaskItemPayload[],
  orgRole?: string,
): Promise<ISyncPersonalTasksResponse> => {
  const data = await fetchBff<ISyncPersonalTasksResponse>(
    `/api/organizations/${orgId}/personal-tasks/sync`,
    {
      method: 'POST',
      headers: buildOrgHeaders(orgId, orgRole),
      body: JSON.stringify({ tasks }),
    },
  );
  return {
    importedCount: Number(data?.importedCount ?? 0),
    tasks: Array.isArray(data?.tasks) ? data.tasks.map(normalizeTask) : [],
  };
};

export const updatePersonalTask = async (
  orgId: string,
  taskId: string,
  payload: { completed: boolean },
  orgRole?: string,
): Promise<IPersonalTask> => {
  const data = await fetchBff<IPersonalTask>(
    `/api/organizations/${orgId}/personal-tasks/${taskId}`,
    {
      method: 'PATCH',
      headers: buildOrgHeaders(orgId, orgRole),
      body: JSON.stringify(payload),
    },
  );
  return normalizeTask(data);
};

export const deletePersonalTask = async (
  orgId: string,
  taskId: string,
  orgRole?: string,
): Promise<{ success: boolean; id: string }> => {
  return fetchBff<{ success: boolean; id: string }>(
    `/api/organizations/${orgId}/personal-tasks/${taskId}`,
    {
      method: 'DELETE',
      headers: buildOrgHeaders(orgId, orgRole),
    },
  );
};

export const restorePersonalTask = async (
  orgId: string,
  taskId: string,
  orgRole?: string,
): Promise<IPersonalTask> => {
  const data = await fetchBff<IPersonalTask>(
    `/api/organizations/${orgId}/personal-tasks/${taskId}/restore`,
    {
      method: 'POST',
      headers: buildOrgHeaders(orgId, orgRole),
    },
  );
  return normalizeTask(data);
};
