import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AuthGuard } from '../auth/guards/auth.guard';
import { TranscriptionController } from './transcription.controller';
import { TranscriptionService } from './transcription.service';

describe('TranscriptionController (HTTP pipeline)', () => {
  let app: INestApplication;
  let jwtService: JwtService;
  let validToken: string;

  const JWT_SECRET = 'test-secret-key';

  const mockTranscriptionService = {
    transcribeFromFile: jest.fn(),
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
      controllers: [TranscriptionController],
      providers: [
        AuthGuard,
        { provide: TranscriptionService, useValue: mockTranscriptionService },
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

  it('POST /transcription/upload deve retornar 401 sem token', async () => {
    await request(app.getHttpServer())
      .post('/transcription/upload')
      .attach('file', Buffer.from('fake-audio'), 'relato.mp3')
      .expect(401);

    expect(mockTranscriptionService.transcribeFromFile).not.toHaveBeenCalled();
  });

  it('POST /transcription/upload deve retornar 201 quando autenticado com arquivo', async () => {
    mockTranscriptionService.transcribeFromFile.mockResolvedValue({
      text: 'Relato de campo transcrito.',
    });

    const res = await request(app.getHttpServer())
      .post('/transcription/upload')
      .set('Authorization', `Bearer ${validToken}`)
      .attach('file', Buffer.from('fake-audio'), 'relato.mp3')
      .expect(201);

    expect(res.body).toEqual({ text: 'Relato de campo transcrito.' });
    expect(mockTranscriptionService.transcribeFromFile).toHaveBeenCalledTimes(
      1,
    );
  });

  it('POST /transcription deve retornar 404 após remoção da rota legada de YouTube', async () => {
    await request(app.getHttpServer())
      .post('/transcription')
      .set('Authorization', `Bearer ${validToken}`)
      .send({ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })
      .expect(404);
  });
});
