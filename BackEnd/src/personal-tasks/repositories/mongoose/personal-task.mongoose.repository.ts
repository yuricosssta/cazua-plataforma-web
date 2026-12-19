import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { IPersonalTaskRepository } from '../personal-task.repository';
import {
  PersonalTask,
  PersonalTaskDocument,
} from '../../schemas/personal-task.schema';
import { IPersonalTask } from '../../schemas/models/personal-task.interface';

interface IMongoWriteError {
  code?: number;
}

interface IMongoBulkError {
  code?: number;
  writeErrors?: IMongoWriteError[];
}

function isOnlyDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as IMongoBulkError;
  if (Array.isArray(err.writeErrors) && err.writeErrors.length > 0) {
    return err.writeErrors.every((we) => we?.code === 11000);
  }
  return err.code === 11000;
}

@Injectable()
export class PersonalTaskMongooseRepository
  implements IPersonalTaskRepository
{
  constructor(
    @InjectModel(PersonalTask.name)
    private readonly taskModel: Model<PersonalTaskDocument>,
  ) {}

  async findVisibleByUserAndOrg(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    completedSince: Date,
  ): Promise<IPersonalTask[]> {
    const orgObjectId = new Types.ObjectId(organizationId);
    const userObjectId = new Types.ObjectId(userId);

    return this.taskModel
      .find({
        organizationId: orgObjectId,
        userId: userObjectId,
        isActive: true,
        $or: [
          { completed: false },
          { completed: true, completedAt: { $gte: completedSince } },
        ],
      })
      .sort({ completed: 1, createdAt: -1 })
      .lean<IPersonalTask[]>()
      .exec();
  }

  async findByClientId(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    clientId: string,
  ): Promise<IPersonalTask | null> {
    const orgObjectId = new Types.ObjectId(organizationId);
    const userObjectId = new Types.ObjectId(userId);

    const task = await this.taskModel
      .findOne({
        organizationId: orgObjectId,
        userId: userObjectId,
        clientId,
      })
      .lean<IPersonalTask>()
      .exec();

    return task || null;
  }

  async findExistingClientIds(
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    clientIds: string[],
  ): Promise<string[]> {
    if (clientIds.length === 0) return [];
    const orgObjectId = new Types.ObjectId(organizationId);
    const userObjectId = new Types.ObjectId(userId);

    const docs = await this.taskModel
      .find({
        organizationId: orgObjectId,
        userId: userObjectId,
        clientId: { $in: clientIds },
      })
      .select('clientId')
      .lean<Array<{ clientId?: string }>>()
      .exec();

    return docs
      .map((doc) => doc.clientId)
      .filter((id): id is string => typeof id === 'string' && id.length > 0);
  }

  async create(data: Partial<IPersonalTask>): Promise<IPersonalTask> {
    const payload: Partial<IPersonalTask> = {
      organizationId: new Types.ObjectId(data.organizationId),
      userId: new Types.ObjectId(data.userId),
      text: data.text,
      completed: data.completed ?? false,
      completedAt: data.completedAt ?? null,
      isActive: data.isActive ?? true,
    };

    if (data.clientId && data.clientId.trim().length > 0) {
      payload.clientId = data.clientId.trim();
    }

    const created = new this.taskModel(payload);
    const saved = await created.save();
    return saved.toObject() as unknown as IPersonalTask;
  }

  async bulkInsert(tasks: Partial<IPersonalTask>[]): Promise<void> {
    if (tasks.length === 0) return;

    try {
      await this.taskModel.insertMany(tasks, { ordered: false });
    } catch (error) {
      if (isOnlyDuplicateKeyError(error)) {
        return;
      }
      throw error;
    }
  }

  async updateCompletion(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
    completed: boolean,
    completedAt: Date | null,
  ): Promise<IPersonalTask | null> {
    const updated = await this.taskModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          organizationId: new Types.ObjectId(organizationId),
          userId: new Types.ObjectId(userId),
          isActive: true,
        },
        { $set: { completed, completedAt } },
        { new: true },
      )
      .lean<IPersonalTask>()
      .exec();

    return updated || null;
  }

  async softDelete(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
  ): Promise<IPersonalTask | null> {
    const deleted = await this.taskModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          organizationId: new Types.ObjectId(organizationId),
          userId: new Types.ObjectId(userId),
          isActive: true,
        },
        { $set: { isActive: false } },
        { new: true },
      )
      .lean<IPersonalTask>()
      .exec();

    return deleted || null;
  }

  async restore(
    id: Types.ObjectId,
    organizationId: Types.ObjectId,
    userId: Types.ObjectId,
  ): Promise<IPersonalTask | null> {
    const restored = await this.taskModel
      .findOneAndUpdate(
        {
          _id: new Types.ObjectId(id),
          organizationId: new Types.ObjectId(organizationId),
          userId: new Types.ObjectId(userId),
          isActive: false,
        },
        { $set: { isActive: true } },
        { new: true },
      )
      .lean<IPersonalTask>()
      .exec();

    return restored || null;
  }
}
