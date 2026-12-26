import pg from 'pg';
import { DATABASE_URL } from '../config.js';

// A pool keeps a few connections open and reuses them between requests.
export const pool = new pg.Pool({ connectionString: DATABASE_URL });

// Without this, losing an idle connection would crash the server.
pool.on('error', (err) => console.error('Database connection lost:', err.message));

// Runs several queries as one unit: either all of them are saved or none are.
export async function withTransaction(work) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
