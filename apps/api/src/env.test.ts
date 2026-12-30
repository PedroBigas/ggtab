import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

const DATABASE_URL = 'postgresql://user:password@localhost:5432/database';

describe('parseEnv', () => {
  it('usa a porta 3001 quando PORT não foi definida', () => {
    expect(parseEnv({ DATABASE_URL }).PORT).toBe(3001);
  });

  it('converte PORT para número', () => {
    expect(parseEnv({ DATABASE_URL, PORT: '4000' }).PORT).toBe(4000);
  });

  it('recusa uma porta inválida', () => {
    expect(() => parseEnv({ DATABASE_URL, PORT: 'abc' })).toThrow('PORT');
  });

  it.each([
    ['ausente', undefined],
    ['de outro banco', 'mysql://user:password@localhost:3306/database'],
  ])('recusa DATABASE_URL %s', (_caso, value) => {
    expect(() => parseEnv({ DATABASE_URL: value })).toThrow('DATABASE_URL');
  });
});
