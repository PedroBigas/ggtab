import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { parseEnv } from '../env.js';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const { DATABASE_URL } = parseEnv(process.env);

    super({ adapter: new PrismaPg({ connectionString: DATABASE_URL }) });
  }

  /** Consulta o banco na subida: sem ele, a API falha aqui, e não na primeira requisição. */
  async onModuleInit(): Promise<void> {
    try {
      await this.$queryRaw`SELECT 1`;
    } catch (cause) {
      throw new Error('Não foi possível conectar ao Postgres. Ele está ligado (pnpm db:up)?', {
        cause,
      });
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
