import { createClient } from '@libsql/client';
import { env } from '../config/env.js';

const clientConfig = {
  url: env.tursoDatabaseUrl,
};

if (env.tursoAuthToken && !env.tursoDatabaseUrl.startsWith('file:')) {
  clientConfig.authToken = env.tursoAuthToken;
}

export const db = createClient(clientConfig);

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS aadhaar_records (
    aadhaar_number TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    mobile TEXT,
    email TEXT,
    pan_number TEXT,
    address TEXT,
    city TEXT,
    state TEXT,
    pincode TEXT,
    update_requests TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  `CREATE TABLE IF NOT EXISTS accounts (
    account_id TEXT PRIMARY KEY,
    aadhaar_number TEXT REFERENCES aadhaar_records(aadhaar_number) ON DELETE SET NULL,
    entered_aadhaar TEXT,
    service_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
      'DRAFT', 'SUBMITTED', 'AI_PROCESSING', 'ACTION_REQUIRED',
      'PENDING_REVIEW', 'MORE_INFO_REQUESTED', 'APPROVED', 'REJECTED',
      'VERIFICATION_ERROR'
    )),
    entered_data TEXT NOT NULL DEFAULT '{}',
    documents TEXT NOT NULL DEFAULT '[]',
    extracted_data TEXT,
    field_results TEXT,
    overall_result TEXT,
    review_history TEXT NOT NULL DEFAULT '[]',
    decision_note TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  )`,
  'CREATE INDEX IF NOT EXISTS accounts_status_idx ON accounts(status)',
  'CREATE INDEX IF NOT EXISTS accounts_aadhaar_number_idx ON accounts(aadhaar_number)',
  'CREATE INDEX IF NOT EXISTS accounts_entered_aadhaar_idx ON accounts(entered_aadhaar)',
  'CREATE INDEX IF NOT EXISTS accounts_created_at_idx ON accounts(created_at DESC)',
];

let readyPromise = null;

/** Idempotently ensure the libSQL/SQLite schema exists before executing queries. */
export function ensureDbReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      for (const sql of SCHEMA_STATEMENTS) {
        await db.execute(sql);
      }
    })().catch((error) => {
      readyPromise = null;
      throw error;
    });
  }
  return readyPromise;
}

/** Safely parse a stored JSON text column into an object or array. */
export function parseJson(value, fallback = null) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}
