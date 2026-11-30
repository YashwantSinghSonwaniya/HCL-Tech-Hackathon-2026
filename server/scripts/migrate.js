import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { pool } from '../src/db/pool.js';

const migrationPath = fileURLToPath(new URL('../migrations/001_initial_schema.sql', import.meta.url));

try {
  const migration = await readFile(migrationPath, 'utf8');
  await pool.query(migration);
  console.log('Applied migration 001_initial_schema.sql');
} catch (error) {
  console.error('Migration failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
