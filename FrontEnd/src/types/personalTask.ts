// src/types/personalTask.ts
export interface IPersonalTask {
  _id: string;
  organizationId?: string;
  userId?: string;
  clientId?: string;
  text: string;
  completed: boolean;
  completedAt?: string | null;
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
  isPendingSync?: boolean;
}

export interface ILegacyLocalTask {
  id?: string;
  text?: string;
  completed?: boolean;
  createdAt?: number | string;
}

export interface ISyncPersonalTaskItemPayload {
  clientId: string;
  text: string;
  completed: boolean;
  createdAt?: number | string;
}

export interface ISyncPersonalTasksResponse {
  importedCount: number;
  tasks: IPersonalTask[];
}
