import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthGuard } from '../auth/guards/auth.guard';
import { SummaryController } from './summary.controller';
import SummaryService from './summary.service';

describe('SummaryController (HTTP pipeline)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let validToken: string;

  const JWT_SECRET = 'test-secret-key';

  const mockSummaryService = {
    summarizeText: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: JWT_SECRET,
          signOptions: {
            expiresIn: '1h',
            issuer: 'cazua',
            audience: 'cazua-api',
          },
        }),
      ],
      controllers: [SummaryController],
      providers: [
        AuthGuard,
        { provide: SummaryService, useValue: mockSummaryService },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) =>
              key === 'JWT_SECRET' ? JWT_SECRET : undefined,
          },
        },
      ],
    }).compile();

    jwtService = module.get<JwtService>(JwtService);
    validToken = jwtService.sign({ sub: 'user-123' });

    app = module.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /summary/text deve retornar 401 sem token', async () => {
    await request(app.getHttpServer())
      .post('/summary/text')
      .send({ text: 'Texto válido para organização.' })
      .expect(401);

    expect(mockSummaryService.summarizeText).not.toHaveBeenCalled();
  });

  it('POST /summary/text deve retornar 400 quando text está ausente ou vazio', async () => {
    await request(app.getHttpServer())
      .post('/summary/text')
      .set('Authorization', `Bearer ${validToken}`)
      .send({})
      .expect(400);

    await request(app.getHttpServer())
      .post('/summary/text')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ text: '   ' })
      .expect(400);

    expect(mockSummaryService.summarizeText).not.toHaveBeenCalled();
  });

  it('POST /summary/text deve retornar 200 com texto organizado quando autenticado e válido', async () => {
    mockSummaryService.summarizeText.mockResolvedValue(
      '## Procedimento\n\nTexto organizado.',
    );

    const res = await request(app.getHttpServer())
      .post('/summary/text')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ text: '  Texto bruto do comunicado interno.  ' })
      .expect(200);

    expect(res.text).toBe('## Procedimento\n\nTexto organizado.');
    expect(mockSummaryService.summarizeText).toHaveBeenCalledWith(
      'Texto bruto do comunicado interno.',
    );
  });

  it('POST /summary/reels/generate deve retornar 404 após remoção do módulo de Reels', async () => {
    await request(app.getHttpServer())
      .post('/summary/reels/generate')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ tema: 'Teste' })
      .expect(404);
  });
});
