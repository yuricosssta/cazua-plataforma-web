//src/summary/summary.controller.ts
import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import SummaryService from './summary.service';
import { ZodValidationPipe } from '../shared/pipe/zod-validation.pipe';
import {
  summarizeTextSchema,
  SummarizeTextDto,
} from './validations/summary.zod';
import { AuthGuard } from '../auth/guards/auth.guard';

@Controller('summary')
@UseGuards(AuthGuard)
export class SummaryController {
  constructor(private readonly summaryService: SummaryService) {}

  @HttpCode(HttpStatus.OK)
  @Post('text')
  summarize(
    @Body(new ZodValidationPipe(summarizeTextSchema)) body: SummarizeTextDto,
  ): Promise<string> {
    return this.summaryService.summarizeText(body.text);
  }
}
