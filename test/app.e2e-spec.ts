import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('AlertsController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/alerts/process (POST)', async () => {
    await request(app.getHttpServer())
      .post('/alerts/process')
      .expect(201) // Nest por defecto responde 201 en POST si no cambiaste
      .expect((res) => {
        expect(res.body).toHaveProperty(
          'message',
          'Procesamiento de alertas completado',
        );
      });
  });

  it('/alerts (GET)', async () => {
    await request(app.getHttpServer())
      .get('/alerts')
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });
});
