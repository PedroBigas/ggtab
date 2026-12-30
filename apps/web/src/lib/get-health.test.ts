import { afterEach, describe, expect, it, vi } from 'vitest';
import { getHealth } from './get-health';

function mockFetch(implementation: typeof fetch) {
  vi.stubGlobal('fetch', vi.fn(implementation));
}

describe('getHealth', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('devolve os dados quando a API responde no formato esperado', async () => {
    const health = { status: 'ok', timestamp: '2026-01-01T12:00:00.000Z' };
    mockFetch(() => Promise.resolve(Response.json(health)));

    await expect(getHealth()).resolves.toEqual(health);
  });

  it('devolve null quando a resposta foge do schema', async () => {
    mockFetch(() => Promise.resolve(Response.json({ status: 'outra coisa' })));

    await expect(getHealth()).resolves.toBeNull();
  });

  it('devolve null quando a API responde com erro', async () => {
    const health = { status: 'ok', timestamp: '2026-01-01T12:00:00.000Z' };
    mockFetch(() => Promise.resolve(Response.json(health, { status: 503 })));

    await expect(getHealth()).resolves.toBeNull();
  });

  it('devolve null quando a API está fora do ar', async () => {
    mockFetch(() => Promise.reject(new TypeError('fetch failed')));

    await expect(getHealth()).resolves.toBeNull();
  });
});
