import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostModule } from './posts/post.module';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/user.module';
import { TranscriptionModule } from './transcription/transcription.module';
import { SummaryModule } from './summary/summary.module';
import { OrganizationModule } from './organization/organization.module';
import { ProjectsModule } from './projects/project.module';
import { StorageModule } from './storage/storage.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ResourcesModule } from './resources/resources.module';
import { SharedModule } from './shared/shared.module';
import { PlanningModule } from './planning/planning.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { LandingPageModule } from './landing-pages/landing-page.module';
import { ApiClientModule } from './api-clients/api-client.module';
import { PersonalTasksModule } from './personal-tasks/personal-tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    MongooseModule.forRoot(process.env.MONGO_URI, {
      dbName: process.env.MONGO_DB_NAME || 'cazua_prod',
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: process.env.JWT_EXPIRES_IN },
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 10000,
        limit: 5,
      },
    ]),
    EventEmitterModule.forRoot(),
    UsersModule,
    AuthModule,
    PostModule,
    TranscriptionModule,
    SummaryModule,
    OrganizationModule,
    ProjectsModule,
    StorageModule,
    ResourcesModule,
    SharedModule,
    PlanningModule,
    LandingPageModule,
    ApiClientModule,
    PersonalTasksModule,
  ],
  controllers: [AppController],
  providers: [AppService], // { provide: APP_GUARD, useClass: AuthGuard }],
})
export class AppModule {}
