/** Banco só dos testes, que apagam os dados. O padrão é o Postgres do compose.yaml. */
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgresql://ggtab:ggtab@localhost:5432/ggtab_test';

// Impede que uma variável errada faça os testes apagarem o banco de desenvolvimento.
if (!new URL(TEST_DATABASE_URL).pathname.endsWith('_test')) {
  throw new Error('O nome do banco em TEST_DATABASE_URL precisa terminar em "_test".');
}
