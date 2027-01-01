import pg from 'pg';

const globalForDb = globalThis as unknown as { pool?: pg.Pool };

export const hasDb = () => Boolean(process.env.DATABASE_URL);

export function pool() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL manquante');
  return (globalForDb.pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 10_000, idleTimeoutMillis: 10_000 }));
}

/** Requête paramétrée : les valeurs passent toujours par $1, $2… */
export async function q<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await pool().query(sql, params)).rows as T[];
}
