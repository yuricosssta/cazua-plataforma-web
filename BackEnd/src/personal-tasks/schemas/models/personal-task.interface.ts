import { Types } from 'mongoose';

export interface IPersonalTask {
  _id?: Types.ObjectId | string;
  organizationId: Types.ObjectId | string;
  userId: Types.ObjectId | string;
  clientId?: string;
  text: string;
  completed: boolean;
  completedAt?: Date | null;
  isActive: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
