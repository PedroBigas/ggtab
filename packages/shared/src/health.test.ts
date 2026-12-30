import { describe, expect, it } from 'vitest';
import { healthSchema } from './health.js';

describe('healthSchema', () => {
  it('aceita uma resposta válida', () => {
    const health = { status: 'ok', timestamp: '2026-01-01T12:00:00.000Z' };

    expect(healthSchema.parse(health)).toEqual(health);
  });

  it.each([
    ['status desconhecido', { status: 'down', timestamp: '2026-01-01T12:00:00.000Z' }],
    ['data fora do formato ISO', { status: 'ok', timestamp: '01/01/2026' }],
    ['campo faltando', { status: 'ok' }],
  ])('recusa %s', (_caso, value) => {
    expect(healthSchema.safeParse(value).success).toBe(false);
  });
});
