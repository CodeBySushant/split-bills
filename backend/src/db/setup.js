// Creates the tables and demo users. Safe to run more than once.
import { readFile } from 'node:fs/promises';
import bcrypt from 'bcryptjs';
import { pool } from './pool.js';

const schema = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
await pool.query(schema);

const passwordHash = await bcrypt.hash('demo1234', 10);
for (const name of ['Amit', 'Riya', 'Karan']) {
  await pool.query(
    `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)
     ON CONFLICT (email) DO NOTHING`,
    [name, `${name.toLowerCase()}@example.com`, passwordHash]
  );
}

console.log('Database ready');
await pool.end();
