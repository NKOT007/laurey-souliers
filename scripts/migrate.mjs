import { readFile } from 'node:fs/promises';
import pg from 'pg';

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.log('DATABASE_URL absente : migration ignorée.');
  process.exit(0);
}
const client = new pg.Client({ connectionString: url });
await client.connect();
await client.query(await readFile(new URL('../db/schema.sql', import.meta.url), 'utf8'));
await (await import('./seed.mjs')).seed(client);
await client.end();
console.log('Schéma Neon à jour.');
