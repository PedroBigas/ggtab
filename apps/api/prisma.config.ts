import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  engine: 'classic',
  datasource: {
    // Vazia só ao gerar o client, que não usa o banco. As migrations falham sem ela.
    url: process.env.DATABASE_URL ?? '',
  },
});
