//src/transcription/transcription.controller.ts
import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import { TranscriptionService } from './transcription.service';

@Controller('transcription')
@UseGuards(AuthGuard)
export class TranscriptionController {
  constructor(private readonly transcriptionService: TranscriptionService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async transcribeFromFile(@UploadedFile() file: Express.Multer.File) {
    return this.transcriptionService.transcribeFromFile(file);
  }
}
