import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { parseEnv } from './env.js';
import { setupSwagger } from './swagger.js';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const env = parseEnv(process.env);
const app = await NestFactory.create(AppModule);

app.enableShutdownHooks();
setupSwagger(app);

await app.listen(env.PORT);
