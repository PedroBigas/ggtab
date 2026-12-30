import { connection } from 'next/server';
import { ApiStatus } from '@/components/api-status';
import { getHealth } from '@/lib/get-health';

export default async function HomePage() {
  // Consulta a API a cada visita, e não durante o build.
  await connection();
  const health = await getHealth();

  return (
    <main>
      <h1>GGTab</h1>
      <p>O placar de tudo o que você jogou.</p>
      <ApiStatus health={health} />
    </main>
  );
}
