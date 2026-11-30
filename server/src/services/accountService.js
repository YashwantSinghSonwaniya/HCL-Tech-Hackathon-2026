import { pool } from '../db/pool.js';
import { getServiceConfig } from '../utils/servicesConfig.js';
import { generateAccountId } from '../utils/accountId.js';

const editableStatuses = ['DRAFT', 'ACTION_REQUIRED', 'MORE_INFO_REQUESTED'];

function toAccount(row) {
  return row;
}

export async function getAccount(accountId) {
  const { rows } = await pool.query('SELECT * FROM accounts WHERE account_id = $1', [accountId]);
  return rows[0] ?? null;
}

export async function createAccount({ serviceType, enteredData }) {
  if (!getServiceConfig(serviceType)) {
    const error = new Error('Unknown service type');
    error.status = 400;
    throw error;
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const accountId = generateAccountId();
    try {
      const { rows } = await pool.query(
        `INSERT INTO accounts (account_id, service_type, entered_data)
         VALUES ($1, $2, $3::jsonb)
         RETURNING *`,
        [accountId, serviceType, JSON.stringify(enteredData)],
      );
      return toAccount(rows[0]);
    } catch (error) {
      if (error.code !== '23505' || attempt === 2) throw error;
    }
  }
}

export async function updateAccount(accountId, updates) {
  const { rows } = await pool.query('SELECT * FROM accounts WHERE account_id = $1', [accountId]);
  const account = rows[0];
  if (!account) {
    const error = new Error('Account not found');
    error.status = 404;
    throw error;
  }
  if (!editableStatuses.includes(account.status)) {
    const error = new Error('Account cannot be edited in its current status');
    error.status = 409;
    throw error;
  }
  const enteredData = updates.enteredData ?? account.entered_data ?? {};
  const serviceType = updates.serviceType ?? account.service_type;
  if (!getServiceConfig(serviceType)) {
    const error = new Error('Unknown service type');
    error.status = 400;
    throw error;
  }
  const result = await pool.query(
    `UPDATE accounts
     SET service_type = $2, entered_data = $3::jsonb, updated_at = NOW()
     WHERE account_id = $1 AND status = ANY($4::text[])
     RETURNING *`,
    [accountId, serviceType, JSON.stringify(enteredData), editableStatuses],
  );
  return toAccount(result.rows[0]);
}

export async function appendDocument(accountId, document) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query('SELECT * FROM accounts WHERE account_id = $1 FOR UPDATE', [accountId]);
    const account = result.rows[0];
    if (!account) {
      const error = new Error('Account not found');
      error.status = 404;
      throw error;
    }
    if (!editableStatuses.includes(account.status)) {
      const error = new Error('Documents cannot be added in the current status');
      error.status = 409;
      throw error;
    }
    const documents = Array.isArray(account.documents) ? account.documents : [];
    documents.push(document);
    const updated = await client.query(
      `UPDATE accounts SET documents = $2::jsonb, updated_at = NOW()
       WHERE account_id = $1 RETURNING *`,
      [accountId, JSON.stringify(documents)],
    );
    await client.query('COMMIT');
    return updated.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
