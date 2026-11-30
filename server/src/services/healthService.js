import { db, ensureDbReady } from '../db/client.js';

export async function getHealth() {
  await ensureDbReady();
  await db.execute('SELECT 1');
  return { status: 'ok', database: 'connected', engine: 'libsql' };
}
