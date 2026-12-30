import { z } from 'zod';

/** Resposta de GET /health: a API responde neste formato e o site valida com ele. */
export const healthSchema = z.object({
  status: z.literal('ok'),
  timestamp: z.iso.datetime(),
});

export type Health = z.infer<typeof healthSchema>;
