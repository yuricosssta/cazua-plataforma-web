import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Types } from 'mongoose';
import {
  IPersonalTaskRepository,
  PERSONAL_TASK_REPOSITORY,
} from '../repositories/personal-task.repository';
import { IPersonalTask } from '../schemas/models/personal-task.interface';
import {
  CreatePersonalTaskDto,
  SyncPersonalTasksDto,
  UpdatePersonalTaskDto,
} from '../dto/personal-task.zod';

const COMPLETED_RETENTION_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}

function parseTaskDate(raw?: number | string): Date {
  if (raw === undefined || raw === null) {
    return new Date();
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return new Date();
  }
  return parsed;
}

@Injectable()
export class PersonalTaskService {
  constructor(
    @Inject(PERSONAL_TASK_REPOSITORY)
    private readonly taskRepository: IPersonalTaskRepository,
  ) {}

  private toObjectId(id: string, label: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`${label} inválido.`);
    }
    return new Types.ObjectId(id);
  }

  async listTasks(orgId: string, userId: string): Promise<IPersonalTask[]> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');
    const completedSince = new Date(
      Date.now() - COMPLETED_RETENTION_DAYS * MS_PER_DAY,
    );

    return this.taskRepository.findVisibleByUserAndOrg(
      organizationId,
      ownerId,
      completedSince,
    );
  }

  async createTask(
    orgId: string,
    userId: string,
    dto: CreatePersonalTaskDto,
  ): Promise<IPersonalTask> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');

    let clientId = dto.clientId?.trim() || undefined;
    if (clientId) {
      const existing = await this.taskRepository.findByClientId(
        organizationId,
        ownerId,
        clientId,
      );
      if (existing) {
        if (existing.isActive) {
          return existing;
        }
        clientId = undefined;
      }
    }

    try {
      return await this.taskRepository.create({
        organizationId,
        userId: ownerId,
        clientId,
        text: dto.text,
        completed: false,
        completedAt: null,
        isActive: true,
      });
    } catch (error) {
      if (clientId && isDuplicateKeyError(error)) {
        const existing = await this.taskRepository.findByClientId(
          organizationId,
          ownerId,
          clientId,
        );
        if (existing && existing.isActive) {
          return existing;
        }
      }
      throw error;
    }
  }

  async syncTasks(
    orgId: string,
    userId: string,
    dto: SyncPersonalTasksDto,
  ): Promise<{ importedCount: number; tasks: IPersonalTask[] }> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');

    const uniqueByClientId = new Map<
      string,
      SyncPersonalTasksDto['tasks'][number]
    >();
    for (const item of dto.tasks) {
      if (!uniqueByClientId.has(item.clientId)) {
        uniqueByClientId.set(item.clientId, item);
      }
    }

    const clientIds = Array.from(uniqueByClientId.keys());
    const existingIds = new Set(
      await this.taskRepository.findExistingClientIds(
        organizationId,
        ownerId,
        clientIds,
      ),
    );

    const toInsert: Partial<IPersonalTask>[] = [];
    for (const [clientId, item] of uniqueByClientId.entries()) {
      if (existingIds.has(clientId)) continue;

      const createdAt = parseTaskDate(item.createdAt);
      const completed = Boolean(item.completed);

      toInsert.push({
        organizationId,
        userId: ownerId,
        clientId,
        text: item.text,
        completed,
        completedAt: completed ? createdAt : null,
        isActive: true,
        createdAt,
      });
    }

    if (toInsert.length > 0) {
      await this.taskRepository.bulkInsert(toInsert);
    }

    const tasks = await this.listTasks(orgId, userId);
    return {
      importedCount: toInsert.length,
      tasks,
    };
  }

  async toggleTask(
    orgId: string,
    userId: string,
    taskId: string,
    dto: UpdatePersonalTaskDto,
  ): Promise<IPersonalTask> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');
    const id = this.toObjectId(taskId, 'ID da tarefa');

    const completedAt = dto.completed ? new Date() : null;
    const updated = await this.taskRepository.updateCompletion(
      id,
      organizationId,
      ownerId,
      dto.completed,
      completedAt,
    );

    if (!updated) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return updated;
  }

  async deleteTask(
    orgId: string,
    userId: string,
    taskId: string,
  ): Promise<{ success: true; id: string }> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');
    const id = this.toObjectId(taskId, 'ID da tarefa');

    const deleted = await this.taskRepository.softDelete(
      id,
      organizationId,
      ownerId,
    );

    if (!deleted) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return { success: true, id: taskId };
  }

  async restoreTask(
    orgId: string,
    userId: string,
    taskId: string,
  ): Promise<IPersonalTask> {
    const organizationId = this.toObjectId(orgId, 'ID da organização');
    const ownerId = this.toObjectId(userId, 'ID do usuário');
    const id = this.toObjectId(taskId, 'ID da tarefa');

    const restored = await this.taskRepository.restore(
      id,
      organizationId,
      ownerId,
    );

    if (!restored) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return restored;
  }
}
