//src/transcription/transcription.service.ts
import {
  Injectable,
  BadRequestException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import OpenAI from 'openai';
import type { Express } from 'express';

@Injectable()
export class TranscriptionService {
  private readonly tempDir = os.tmpdir();
  private readonly logger = new Logger(TranscriptionService.name);

  constructor(private readonly configService: ConfigService) {}

  async transcribeFromFile(
    file: Express.Multer.File,
  ): Promise<{ text: string }> {
    if (!file) {
      throw new BadRequestException('Nenhum arquivo foi enviado.');
    }

    const safeFileName = path.basename(file.originalname || 'audio.mp3');
    const filePath = path.join(this.tempDir, `${Date.now()}-${safeFileName}`);
    fs.writeFileSync(filePath, file.buffer);

    try {
      const transcription = await this.sendToWhisper(filePath);
      return { text: transcription };
    } catch (error) {
      this.logger.error(
        `Erro ao transcrever arquivo enviado: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Falha ao transcrever o áudio enviado.',
      );
    } finally {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  }

  private async sendToWhisper(filePath: string): Promise<string> {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new InternalServerErrorException(
        'Chave da API da OpenAI não configurada.',
      );
    }

    const openai = new OpenAI({ apiKey });

    try {
      const response = await openai.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: 'whisper-1',
      });
      return response.text;
    } catch (error) {
      this.logger.error(
        `Erro ao chamar a API de transcrição: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException(
        'Falha na comunicação com a API de transcrição.',
      );
    }
  }
}
