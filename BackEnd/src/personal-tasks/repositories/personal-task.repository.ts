import { Types } from 'mongoose';
import { IPersonalTask } from '../schemas/models/personal-task.interface';

export interface IPersonalTaskRepository {
  findVisibleByUserAndOrg(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    completedSince: Date,
  ): Promise<IPersonalTask[]>;
  findByClientId(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    clientId: string,
  ): Promise<IPersonalTask | null>;
  findExistingClientIds(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    clientIds: string[],
  ): Promise<string[]>;
  create(data: Partial<IPersonalTask>): Promise<IPersonalTask>;
  bulkInsert(tasks: Partial<IPersonalTask>[]): Promise<void>;
  updateCompletion(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    completed: boolean,
    completedAt: Date | null,
  ): Promise<IPersonalTask | null>;
  softDelete(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
  ): Promise<IPersonalTask | null>;
  restore(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
  ): Promise<IPersonalTask | null>;
}

export const PERSONAL_TASK_REPOSITORY = 'IPersonalTaskRepository';
