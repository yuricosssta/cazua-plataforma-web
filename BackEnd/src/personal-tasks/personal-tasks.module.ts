import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrganizationModule } from '../organization/organization.module';
import {
  PersonalTask,
  PersonalTaskSchema,
} from './schemas/personal-task.schema';
import { PERSONAL_TASK_REPOSITORY } from './repositories/personal-task.repository';
import { PersonalTaskMongooseRepository } from './repositories/mongoose/personal-task.mongoose.repository';
import { PersonalTaskService } from './services/personal-task.service';
import { PersonalTaskController } from './controllers/personal-task.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PersonalTask.name, schema: PersonalTaskSchema },
    ]),
    OrganizationModule,
  ],
  controllers: [PersonalTaskController],
  providers: [
    {
      provide: PERSONAL_TASK_REPOSITORY,
      useClass: PersonalTaskMongooseRepository,
    },
    PersonalTaskService,
  ],
  exports: [PersonalTaskService],
})
export class PersonalTasksModule {}
