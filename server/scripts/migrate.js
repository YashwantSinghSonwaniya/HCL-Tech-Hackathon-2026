import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { db } from '../src/db/client.js';

const migrationPath = fileURLToPath(new URL('../migrations/001_initial_schema.sql', import.meta.url));

try {
  const migration = await readFile(migrationPath, 'utf8');
  const statements = migration
    .split(/;\s*\r?\n/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const sql of statements) {
    await db.execute(sql);
  }
  console.log('Applied migration 001_initial_schema.sql to libSQL database');
} catch (error) {
  console.error('Migration failed:', error.message);
  process.exitCode = 1;
} finally {
  db.close();
}
