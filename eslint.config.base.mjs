import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

/** Regras comuns. Cada pacote passa a própria pasta para o lint usar os tipos dele. */
export function baseConfig(tsconfigRootDir) {
  return defineConfig(
    globalIgnores(['dist/**', '.next/**', 'coverage/**', 'next-env.d.ts', 'src/generated/**']),
    {
      files: ['**/*.{ts,tsx}'],
      extends: [js.configs.recommended, tseslint.configs.recommendedTypeChecked],
      languageOptions: {
        parserOptions: { projectService: true, tsconfigRootDir },
      },
    },
    prettier,
  );
}
