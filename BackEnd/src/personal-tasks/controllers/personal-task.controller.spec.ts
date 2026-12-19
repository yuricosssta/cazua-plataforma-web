import { ExecutionContext, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { PersonalTaskController } from './personal-task.controller';
import { PersonalTaskService } from '../services/personal-task.service';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { TenantGuard } from '../../organization/guards/tenant.guard';

describe('PersonalTaskController', () => {
  let controller: PersonalTaskController;
  let app: INestApplication;

  const orgId = '507f1f77bcf86cd799439011';
  const otherOrgId = '507f1f77bcf86cd799439099';
  const userId = '507f1f77bcf86cd799439022';
  const taskId = '507f1f77bcf86cd799439033';

  const mockPersonalTaskService = {
    listTasks: jest.fn(),
    createTask: jest.fn(),
    syncTasks: jest.fn(),
    toggleTask: jest.fn(),
    deleteTask: jest.fn(),
    restoreTask: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PersonalTaskController],
      providers: [
        { provide: PersonalTaskService, useValue: mockPersonalTaskService },
      ],
    })
      .overrideGuard(AuthGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.user = { sub: userId };
          return true;
        },
      })
      .overrideGuard(TenantGuard)
      .useValue({
        canActivate: (context: ExecutionContext) => {
          const req = context.switchToHttp().getRequest();
          req.organizationId = req.headers['x-org-id'] || orgId;
          req.userRole = 'MEMBER';
          return true;
        },
      })
      .compile();

    controller = module.get<PersonalTaskController>(PersonalTaskController);
    app = module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('GET /organizations/:orgId/personal-tasks should list tasks', async () => {
    mockPersonalTaskService.listTasks.mockResolvedValue([
      { _id: taskId, text: 'Comprar café', completed: false },
    ]);

    const res = await request(app.getHttpServer())
      .get(`/organizations/${orgId}/personal-tasks`)
      .set('x-org-id', orgId)
      .expect(200);

    expect(res.body).toEqual([
      { _id: taskId, text: 'Comprar café', completed: false },
    ]);
    expect(mockPersonalTaskService.listTasks).toHaveBeenCalledWith(
      orgId,
      userId,
    );
  });

  it('GET should return 403 when route orgId diverges from x-org-id', async () => {
    await request(app.getHttpServer())
      .get(`/organizations/${otherOrgId}/personal-tasks`)
      .set('x-org-id', orgId)
      .expect(403);

    expect(mockPersonalTaskService.listTasks).not.toHaveBeenCalled();
  });

  it('POST /organizations/:orgId/personal-tasks should validate only body and create task', async () => {
    mockPersonalTaskService.createTask.mockResolvedValue({
      _id: taskId,
      text: 'Nova tarefa',
      clientId: 'client-1',
      completed: false,
    });

    const res = await request(app.getHttpServer())
      .post(`/organizations/${orgId}/personal-tasks`)
      .set('x-org-id', orgId)
      .send({ text: '  Nova tarefa  ', clientId: 'client-1' })
      .expect(201);

    expect(res.body._id).toBe(taskId);
    expect(mockPersonalTaskService.createTask).toHaveBeenCalledWith(
      orgId,
      userId,
      { text: 'Nova tarefa', clientId: 'client-1' },
    );
  });

  it('POST should return 400 when text is empty', async () => {
    const res = await request(app.getHttpServer())
      .post(`/organizations/${orgId}/personal-tasks`)
      .set('x-org-id', orgId)
      .send({ text: '   ' })
      .expect(400);

    expect(res.body.message).toContain('Falha na validação: text:');
    expect(mockPersonalTaskService.createTask).not.toHaveBeenCalled();
  });

  it('POST /organizations/:orgId/personal-tasks/sync should sync tasks', async () => {
    mockPersonalTaskService.syncTasks.mockResolvedValue({
      importedCount: 1,
      tasks: [{ _id: taskId, text: 'Migrada', completed: true }],
    });

    const res = await request(app.getHttpServer())
      .post(`/organizations/${orgId}/personal-tasks/sync`)
      .set('x-org-id', orgId)
      .send({
        tasks: [
          {
            clientId: 'legacy-1',
            text: 'Migrada',
            completed: true,
            createdAt: 1734600000000,
          },
        ],
      })
      .expect(201);

    expect(res.body.importedCount).toBe(1);
    expect(mockPersonalTaskService.syncTasks).toHaveBeenCalledWith(
      orgId,
      userId,
      {
        tasks: [
          {
            clientId: 'legacy-1',
            text: 'Migrada',
            completed: true,
            createdAt: 1734600000000,
          },
        ],
      },
    );
  });

  it('PATCH /organizations/:orgId/personal-tasks/:taskId should toggle completion', async () => {
    mockPersonalTaskService.toggleTask.mockResolvedValue({
      _id: taskId,
      text: 'Atualizada',
      completed: true,
    });

    const res = await request(app.getHttpServer())
      .patch(`/organizations/${orgId}/personal-tasks/${taskId}`)
      .set('x-org-id', orgId)
      .send({ completed: true })
      .expect(200);

    expect(res.body.completed).toBe(true);
    expect(mockPersonalTaskService.toggleTask).toHaveBeenCalledWith(
      orgId,
      userId,
      taskId,
      { completed: true },
    );
  });

  it('PATCH should return 400 when completed is missing', async () => {
    await request(app.getHttpServer())
      .patch(`/organizations/${orgId}/personal-tasks/${taskId}`)
      .set('x-org-id', orgId)
      .send({})
      .expect(400);

    expect(mockPersonalTaskService.toggleTask).not.toHaveBeenCalled();
  });

  it('DELETE /organizations/:orgId/personal-tasks/:taskId should soft delete task', async () => {
    mockPersonalTaskService.deleteTask.mockResolvedValue({
      success: true,
      id: taskId,
    });

    const res = await request(app.getHttpServer())
      .delete(`/organizations/${orgId}/personal-tasks/${taskId}`)
      .set('x-org-id', orgId)
      .expect(200);

    expect(res.body).toEqual({ success: true, id: taskId });
    expect(mockPersonalTaskService.deleteTask).toHaveBeenCalledWith(
      orgId,
      userId,
      taskId,
    );
  });

  it('POST /organizations/:orgId/personal-tasks/:taskId/restore should restore task', async () => {
    mockPersonalTaskService.restoreTask.mockResolvedValue({
      _id: taskId,
      text: 'Restaurada',
      completed: false,
      isActive: true,
    });

    const res = await request(app.getHttpServer())
      .post(`/organizations/${orgId}/personal-tasks/${taskId}/restore`)
      .set('x-org-id', orgId)
      .expect(201);

    expect(res.body._id).toBe(taskId);
    expect(mockPersonalTaskService.restoreTask).toHaveBeenCalledWith(
      orgId,
      userId,
      taskId,
    );
  });
});
