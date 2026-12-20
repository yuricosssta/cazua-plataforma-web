//src/summary/summary.service.ts
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import OpenAI from 'openai';
import { ConfigService } from '@nestjs/config';
import { summaryInstructions } from './instructions/summary.instructions';

@Injectable()
export default class SummaryService {
  private client: OpenAI;
  private readonly logger = new Logger(SummaryService.name);

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');

    if (!apiKey) {
      throw new InternalServerErrorException(
        'OPENAI_API_KEY não está configurada no .env',
      );
    }

    this.client = new OpenAI({ apiKey });
  }

  async summarizeText(text: string): Promise<string> {
    try {
      const response = await this.client.responses.create({
        model: 'gpt-4o-mini',
        input: text,
        instructions: summaryInstructions,
      });

      return response.output_text;
    } catch (error) {
      this.logger.error(
        `Erro ao chamar o agente de organização de texto: ${error.message}`,
        error.stack,
      );

      if (error.status === 429) {
        throw new HttpException(
          'O sistema de IA está temporariamente indisponível (Cota excedida). Tente novamente mais tarde.',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
      throw new HttpException(
        'Erro ao processar o texto. Entre em contato com o suporte.',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
