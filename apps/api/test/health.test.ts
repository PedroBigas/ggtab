import { healthSchema } from '@ggtab/shared';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { Server } from 'node:http';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { setupSwagger } from '../src/swagger.js';

describe('API', () => {
  let app: INestApplication<Server>;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = module.createNestApplication();
    setupSwagger(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /health responde no formato do schema compartilhado', async () => {
    const response = await request(app.getHttpServer()).get('/health').expect(200);

    expect(healthSchema.safeParse(response.body).success).toBe(true);
  });

  it('o Swagger documenta /health a partir do schema compartilhado', async () => {
    const response = await request(app.getHttpServer()).get('/docs-json').expect(200);

    expect(response.body).toHaveProperty(
      ['paths', '/health', 'get', 'responses', '200', 'content', 'application/json', 'schema'],
      expect.objectContaining({ required: ['status', 'timestamp'] }),
    );
  });
});
