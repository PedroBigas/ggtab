import { describe, expect, it } from 'vitest';
import { parseEnv } from './env.js';

describe('parseEnv', () => {
  it('usa a porta 3001 quando PORT não foi definida', () => {
    expect(parseEnv({}).PORT).toBe(3001);
  });

  it('converte PORT para número', () => {
    expect(parseEnv({ PORT: '4000' }).PORT).toBe(4000);
  });

  it('recusa uma porta inválida', () => {
    expect(() => parseEnv({ PORT: 'abc' })).toThrow('Variáveis de ambiente inválidas');
  });
});
