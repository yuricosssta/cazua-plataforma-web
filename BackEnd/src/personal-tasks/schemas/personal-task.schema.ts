import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PersonalTaskDocument = PersonalTask & Document;

@Schema({ timestamps: true })
export class PersonalTask {
  @Prop({
    type: Types.ObjectId,
    ref: 'Organization',
    required: true,
    index: true,
  })
  organizationId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  })
  userId: Types.ObjectId;

  @Prop({ type: String, required: false, trim: true })
  clientId?: string;

  @Prop({ type: String, required: true, trim: true, maxlength: 500 })
  text: string;

  @Prop({ type: Boolean, required: true, default: false })
  completed: boolean;

  @Prop({ type: Date, required: false, default: null })
  completedAt?: Date | null;

  @Prop({ type: Boolean, required: true, default: true })
  isActive: boolean;
}

export const PersonalTaskSchema = SchemaFactory.createForClass(PersonalTask);

PersonalTaskSchema.index({
  organizationId: 1,
  userId: 1,
  isActive: 1,
  completed: 1,
  createdAt: -1,
});

PersonalTaskSchema.index(
  { organizationId: 1, userId: 1, clientId: 1 },
  {
    unique: true,
    partialFilterExpression: { clientId: { $type: 'string' } },
  },
);
