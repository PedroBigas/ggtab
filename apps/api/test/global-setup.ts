import { execFile } from 'node:child_process';
import { createRequire } from 'node:module';
import { promisify } from 'node:util';
import { TEST_DATABASE_URL } from './test-database.js';

const prismaCli = createRequire(import.meta.url).resolve('prisma/build/index.js');

/** Aplica as migrations no banco de testes, criando-o se ainda não existir. */
export default async function setup(): Promise<void> {
  try {
    await promisify(execFile)(process.execPath, [prismaCli, 'migrate', 'deploy'], {
      env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    });
  } catch (error) {
    const output = String((error as { stderr?: string }).stderr ?? error);

    if (output.includes('P1001')) {
      throw new Error('Postgres desligado. Rode "pnpm db:up" antes dos testes.', { cause: error });
    }

    throw new Error(`Falha ao preparar o banco de testes:\n${output}`, { cause: error });
  }
}
