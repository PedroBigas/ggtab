import type { Health } from '@ggtab/shared';

export function ApiStatus({ health }: { health: Health | null }) {
  return <p role="status">{health ? 'API no ar' : 'API fora do ar'}</p>;
}
