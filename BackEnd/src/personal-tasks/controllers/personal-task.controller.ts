import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { AuthGuard } from '../../auth/guards/auth.guard';
import { TenantGuard } from '../../organization/guards/tenant.guard';
import { ZodValidationPipe } from '../../shared/pipe/zod-validation.pipe';
import { PersonalTaskService } from '../services/personal-task.service';
import {
  CreatePersonalTaskDto,
  SyncPersonalTasksDto,
  UpdatePersonalTaskDto,
  createPersonalTaskSchema,
  syncPersonalTasksSchema,
  updatePersonalTaskSchema,
} from '../dto/personal-task.zod';

interface ITenantRequest extends Request {
  user?: {
    sub?: string;
    userId?: string;
    _id?: string;
    id?: string;
  };
  organizationId: string;
  userRole: string;
}

@Controller('organizations/:orgId/personal-tasks')
@UseGuards(AuthGuard, TenantGuard)
export class PersonalTaskController {
  constructor(private readonly personalTaskService: PersonalTaskService) {}

  private assertTenantContext(orgId: string, req: ITenantRequest): string {
    if (req.organizationId !== orgId) {
      throw new ForbiddenException(
        'Organização da rota diverge do cabeçalho x-org-id.',
      );
    }

    const userId =
      req.user?.sub || req.user?.userId || req.user?._id || req.user?.id;

    if (!userId) {
      throw new ForbiddenException('Usuário não identificado na requisição.');
    }

    return userId;
  }

  @Get()
  async listTasks(@Param('orgId') orgId: string, @Req() req: ITenantRequest) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.listTasks(orgId, userId);
  }

  @Post('sync')
  async syncTasks(
    @Param('orgId') orgId: string,
    @Body(new ZodValidationPipe(syncPersonalTasksSchema))
    body: SyncPersonalTasksDto,
    @Req() req: ITenantRequest,
  ) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.syncTasks(orgId, userId, body);
  }

  @Post()
  async createTask(
    @Param('orgId') orgId: string,
    @Body(new ZodValidationPipe(createPersonalTaskSchema))
    body: CreatePersonalTaskDto,
    @Req() req: ITenantRequest,
  ) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.createTask(orgId, userId, body);
  }

  @Patch(':taskId')
  async updateTask(
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
    @Body(new ZodValidationPipe(updatePersonalTaskSchema))
    body: UpdatePersonalTaskDto,
    @Req() req: ITenantRequest,
  ) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.toggleTask(orgId, userId, taskId, body);
  }

  @Delete(':taskId')
  async deleteTask(
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
    @Req() req: ITenantRequest,
  ) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.deleteTask(orgId, userId, taskId);
  }

  @Post(':taskId/restore')
  async restoreTask(
    @Param('orgId') orgId: string,
    @Param('taskId') taskId: string,
    @Req() req: ITenantRequest,
  ) {
    const userId = this.assertTenantContext(orgId, req);
    return this.personalTaskService.restoreTask(orgId, userId, taskId);
  }
}
