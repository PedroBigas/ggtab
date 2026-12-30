import { type Health, healthSchema } from '@ggtab/shared';

const DEFAULT_API_URL = 'http://localhost:3001';
const TIMEOUT_MS = 3000;

/** Consulta a API. Devolve null se ela não responder ou responder fora do formato. */
export async function getHealth(): Promise<Health | null> {
  try {
    const url = new URL('/health', process.env.API_URL ?? DEFAULT_API_URL);
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) return null;

    return healthSchema.parse(await response.json());
  } catch {
    return null;
  }
}
