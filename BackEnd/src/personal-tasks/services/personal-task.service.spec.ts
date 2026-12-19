import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { PersonalTaskService } from './personal-task.service';
import {
  IPersonalTaskRepository,
  PERSONAL_TASK_REPOSITORY,
} from '../repositories/personal-task.repository';

describe('PersonalTaskService', () => {
  let service: PersonalTaskService;
  let repository: jest.Mocked<IPersonalTaskRepository>;

  const orgId = '507f1f77bcf86cd799439011';
  const userId = '507f1f77bcf86cd799439022';
  const taskId = '507f1f77bcf86cd799439033';

  beforeEach(async () => {
    repository = {
      findVisibleByUserAndOrg: jest.fn(),
      findByClientId: jest.fn(),
      findExistingClientIds: jest.fn(),
      create: jest.fn(),
      bulkInsert: jest.fn(),
      updateCompletion: jest.fn(),
      softDelete: jest.fn(),
      restore: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PersonalTaskService,
        { provide: PERSONAL_TASK_REPOSITORY, useValue: repository },
      ],
    }).compile();

    service = module.get<PersonalTaskService>(PersonalTaskService);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  describe('listTasks', () => {
    it('should query visible tasks using a 30-day completed retention window and ObjectIds', async () => {
      const now = new Date('2026-12-19T12:00:00.000Z');
      jest.useFakeTimers().setSystemTime(now);
      const expectedSince = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      const expectedTasks = [
        {
          _id: taskId,
          organizationId: orgId,
          userId,
          text: 'Revisar orçamento',
          completed: false,
          isActive: true,
        },
      ];
      repository.findVisibleByUserAndOrg.mockResolvedValue(expectedTasks);

      const result = await service.listTasks(orgId, userId);

      expect(result).toEqual(expectedTasks);
      expect(repository.findVisibleByUserAndOrg).toHaveBeenCalledTimes(1);
      const [passedOrgId, passedUserId, passedSince] =
        repository.findVisibleByUserAndOrg.mock.calls[0];
      expect(passedOrgId).toBeInstanceOf(Types.ObjectId);
      expect(passedOrgId.toString()).toBe(orgId);
      expect(passedUserId).toBeInstanceOf(Types.ObjectId);
      expect(passedUserId.toString()).toBe(userId);
      expect(passedSince.toISOString()).toBe(expectedSince.toISOString());
    });

    it('should reject invalid orgId or userId', async () => {
      await expect(service.listTasks('invalid', userId)).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.listTasks(orgId, 'invalid')).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('createTask', () => {
    it('should create a new task with clientId', async () => {
      const created = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        clientId: 'uuid-1',
        text: 'Nova tarefa',
        completed: false,
        completedAt: null,
        isActive: true,
      };
      repository.findByClientId.mockResolvedValue(null);
      repository.create.mockResolvedValue(created);

      const result = await service.createTask(orgId, userId, {
        text: 'Nova tarefa',
        clientId: 'uuid-1',
      });

      expect(result).toEqual(created);
      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          clientId: 'uuid-1',
          text: 'Nova tarefa',
          completed: false,
          completedAt: null,
          isActive: true,
        }),
      );
    });

    it('should return existing active task idempotently when clientId matches', async () => {
      const existing = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        clientId: 'uuid-dup',
        text: 'Já existente',
        completed: false,
        isActive: true,
      };
      repository.findByClientId.mockResolvedValue(existing);

      const result = await service.createTask(orgId, userId, {
        text: 'Já existente',
        clientId: 'uuid-dup',
      });

      expect(result).toEqual(existing);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('should recover from duplicate key race condition on clientId', async () => {
      const existing = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        clientId: 'uuid-race',
        text: 'Concorrente',
        completed: false,
        isActive: true,
      };
      repository.findByClientId
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(existing);
      repository.create.mockRejectedValueOnce({ code: 11000 });

      const result = await service.createTask(orgId, userId, {
        text: 'Concorrente',
        clientId: 'uuid-race',
      });

      expect(result).toEqual(existing);
    });
  });

  describe('syncTasks', () => {
    it('should deduplicate items, skip existing (including soft-deleted), and inherit createdAt as completedAt for completed items', async () => {
      const tsPending = new Date('2026-12-10T10:00:00.000Z').getTime();
      const tsCompleted = new Date('2026-11-01T08:00:00.000Z').getTime();

      repository.findExistingClientIds.mockResolvedValue(['deleted-or-exists']);
      repository.bulkInsert.mockResolvedValue(undefined);
      repository.findVisibleByUserAndOrg.mockResolvedValue([]);

      const result = await service.syncTasks(orgId, userId, {
        tasks: [
          {
            clientId: 'deleted-or-exists',
            text: 'Não deve ressuscitar',
            completed: false,
            createdAt: tsPending,
          },
          {
            clientId: 'new-pending',
            text: 'Primeira ocorrência',
            completed: false,
            createdAt: tsPending,
          },
          {
            clientId: 'new-pending',
            text: 'Segunda ocorrência duplicada',
            completed: true,
            createdAt: tsCompleted,
          },
          {
            clientId: 'new-completed',
            text: 'Já concluída',
            completed: true,
            createdAt: tsCompleted,
          },
        ],
      });

      expect(repository.findExistingClientIds).toHaveBeenCalledWith(
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        ['deleted-or-exists', 'new-pending', 'new-completed'],
      );
      expect(repository.bulkInsert).toHaveBeenCalledTimes(1);
      const inserted = repository.bulkInsert.mock.calls[0][0];
      expect(inserted).toHaveLength(2);

      const pendingItem = inserted.find((t) => t.clientId === 'new-pending');
      expect(pendingItem?.text).toBe('Primeira ocorrência');
      expect(pendingItem?.completed).toBe(false);
      expect(pendingItem?.completedAt).toBeNull();
      expect(pendingItem?.createdAt?.toISOString()).toBe(
        new Date(tsPending).toISOString(),
      );

      const completedItem = inserted.find(
        (t) => t.clientId === 'new-completed',
      );
      expect(completedItem?.completed).toBe(true);
      expect(completedItem?.completedAt?.toISOString()).toBe(
        new Date(tsCompleted).toISOString(),
      );
      expect(completedItem?.createdAt?.toISOString()).toBe(
        new Date(tsCompleted).toISOString(),
      );

      expect(result).toEqual({ importedCount: 2, tasks: [] });
    });

    it('should not call bulkInsert when all items already exist', async () => {
      repository.findExistingClientIds.mockResolvedValue(['existing-1']);
      repository.findVisibleByUserAndOrg.mockResolvedValue([]);

      const result = await service.syncTasks(orgId, userId, {
        tasks: [
          {
            clientId: 'existing-1',
            text: 'Já salva',
            completed: false,
          },
        ],
      });

      expect(repository.bulkInsert).not.toHaveBeenCalled();
      expect(result).toEqual({ importedCount: 0, tasks: [] });
    });
  });

  describe('toggleTask', () => {
    it('should set completedAt when marking as completed', async () => {
      const now = new Date('2026-12-19T14:00:00.000Z');
      jest.useFakeTimers().setSystemTime(now);
      const updated = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        text: 'Feita',
        completed: true,
        completedAt: now,
        isActive: true,
      };
      repository.updateCompletion.mockResolvedValue(updated);

      const result = await service.toggleTask(orgId, userId, taskId, {
        completed: true,
      });

      expect(result).toEqual(updated);
      expect(repository.updateCompletion).toHaveBeenCalledWith(
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        true,
        now,
      );
    });

    it('should clear completedAt when reopening task', async () => {
      const updated = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        text: 'Reaberta',
        completed: false,
        completedAt: null,
        isActive: true,
      };
      repository.updateCompletion.mockResolvedValue(updated);

      await service.toggleTask(orgId, userId, taskId, { completed: false });

      expect(repository.updateCompletion).toHaveBeenCalledWith(
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        false,
        null,
      );
    });

    it('should throw NotFoundException when task does not exist', async () => {
      repository.updateCompletion.mockResolvedValue(null);

      await expect(
        service.toggleTask(orgId, userId, taskId, { completed: true }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException when taskId is invalid', async () => {
      await expect(
        service.toggleTask(orgId, userId, 'invalid-id', { completed: true }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('deleteTask', () => {
    it('should soft delete task and return success payload', async () => {
      repository.softDelete.mockResolvedValue({
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        text: 'Removida',
        completed: false,
        isActive: false,
      });

      const result = await service.deleteTask(orgId, userId, taskId);

      expect(result).toEqual({ success: true, id: taskId });
      expect(repository.softDelete).toHaveBeenCalledWith(
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
      );
    });

    it('should throw NotFoundException when task is not found', async () => {
      repository.softDelete.mockResolvedValue(null);

      await expect(service.deleteTask(orgId, userId, taskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('restoreTask', () => {
    it('should restore a soft-deleted task', async () => {
      const restored = {
        _id: new Types.ObjectId(taskId),
        organizationId: new Types.ObjectId(orgId),
        userId: new Types.ObjectId(userId),
        text: 'Restaurada',
        completed: false,
        isActive: true,
      };
      repository.restore.mockResolvedValue(restored);

      const result = await service.restoreTask(orgId, userId, taskId);

      expect(result).toEqual(restored);
      expect(repository.restore).toHaveBeenCalledWith(
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
        expect.any(Types.ObjectId),
      );
    });

    it('should throw NotFoundException when task cannot be restored', async () => {
      repository.restore.mockResolvedValue(null);

      await expect(service.restoreTask(orgId, userId, taskId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
