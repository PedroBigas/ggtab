import { defineConfig } from 'vitest/config';
import { TEST_DATABASE_URL } from './test/test-database.js';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    setupFiles: ['reflect-metadata'],
    globalSetup: ['test/global-setup.ts'],
    env: { DATABASE_URL: TEST_DATABASE_URL },
    // Os arquivos de teste dividem o mesmo banco, então rodam um de cada vez.
    fileParallelism: false,
  },
});
