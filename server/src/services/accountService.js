import { db, ensureDbReady, parseJson } from '../db/client.js';
import { getServiceConfig } from '../utils/servicesConfig.js';
import { generateAccountId } from '../utils/accountId.js';

export const EDITABLE_STATUSES = ['DRAFT', 'ACTION_REQUIRED', 'MORE_INFO_REQUESTED', 'VERIFICATION_ERROR'];

export function createHistoryEvent({ actor, action, status, summary, details = null }) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    actor,
    action,
    status,
    summary,
    details,
  };
}

export function mapAccountRow(row) {
  if (!row) return null;
  return {
    account_id: String(row.account_id),
    aadhaar_number: row.aadhaar_number ? String(row.aadhaar_number) : null,
    entered_aadhaar: row.entered_aadhaar ? String(row.entered_aadhaar) : null,
    service_type: String(row.service_type),
    status: String(row.status),
    entered_data: parseJson(row.entered_data, {}),
    documents: parseJson(row.documents, []),
    extracted_data: parseJson(row.extracted_data, null),
    field_results: parseJson(row.field_results, null),
    overall_result: row.overall_result ? String(row.overall_result) : null,
    review_history: parseJson(row.review_history, []),
    decision_note: row.decision_note ? String(row.decision_note) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at),
  };
}

function httpError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function getAccount(accountId) {
  await ensureDbReady();
  const result = await db.execute({
    sql: 'SELECT * FROM accounts WHERE account_id = ?',
    args: [accountId],
  });
  return mapAccountRow(result.rows[0]);
}

export async function getAadhaarReference(aadhaarNumber) {
  if (!aadhaarNumber) return null;
  await ensureDbReady();
  const result = await db.execute({
    sql: 'SELECT * FROM aadhaar_records WHERE aadhaar_number = ?',
    args: [aadhaarNumber],
  });
  return result.rows[0] ?? null;
}

export async function createAccount({ serviceType, enteredData }) {
  await ensureDbReady();
  if (!getServiceConfig(serviceType)) throw httpError('Unknown service type', 400);

  const history = [
    createHistoryEvent({
      actor: 'customer',
      action: 'DRAFT_CREATED',
      status: 'DRAFT',
      summary: `Customer started ${serviceType} application`,
    }),
  ];
  const now = new Date().toISOString();
  const enteredAadhaar = enteredData?.aadhaarNumber || null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const accountId = generateAccountId();
    try {
      await db.execute({
        sql: `INSERT INTO accounts (
                account_id, entered_aadhaar, service_type, status,
                entered_data, documents, review_history, created_at, updated_at
              ) VALUES (?, ?, ?, 'DRAFT', ?, '[]', ?, ?, ?)`,
        args: [
          accountId,
          enteredAadhaar,
          serviceType,
          JSON.stringify(enteredData || {}),
          JSON.stringify(history),
          now,
          now,
        ],
      });
      return getAccount(accountId);
    } catch (error) {
      if (!String(error.message).includes('UNIQUE') || attempt === 2) throw error;
    }
  }
}

export async function updateAccount(accountId, updates) {
  const account = await getAccount(accountId);
  if (!account) throw httpError('Account not found', 404);
  if (!EDITABLE_STATUSES.includes(account.status)) {
    throw httpError('Account cannot be edited in its current status', 409);
  }

  const enteredData = updates.enteredData ?? account.entered_data ?? {};
  const serviceType = updates.serviceType ?? account.service_type;
  if (!getServiceConfig(serviceType)) throw httpError('Unknown service type', 400);

  const history = [
    ...account.review_history,
    createHistoryEvent({
      actor: 'customer',
      action: 'DETAILS_UPDATED',
      status: account.status,
      summary: 'Customer updated application form details',
    }),
  ];

  await db.execute({
    sql: `UPDATE accounts
          SET service_type = ?, entered_data = ?, entered_aadhaar = ?, review_history = ?, updated_at = ?
          WHERE account_id = ?`,
    args: [
      serviceType,
      JSON.stringify(enteredData),
      enteredData.aadhaarNumber || null,
      JSON.stringify(history),
      new Date().toISOString(),
      accountId,
    ],
  });
  return getAccount(accountId);
}

export async function appendDocument(accountId, document) {
  const account = await getAccount(accountId);
  if (!account) throw httpError('Account not found', 404);
  if (!EDITABLE_STATUSES.includes(account.status)) {
    throw httpError('Documents cannot be added in the current status', 409);
  }

  // Replace existing document of the same type so re-uploads stay tidy.
  const documents = account.documents.filter((item) => item.type !== document.type);
  documents.push(document);

  const history = [
    ...account.review_history,
    createHistoryEvent({
      actor: 'customer',
      action: 'DOCUMENT_UPLOADED',
      status: account.status,
      summary: `Uploaded ${document.type} (${document.original_name || document.storage_key})`,
    }),
  ];

  await db.execute({
    sql: `UPDATE accounts SET documents = ?, review_history = ?, updated_at = ? WHERE account_id = ?`,
    args: [JSON.stringify(documents), JSON.stringify(history), new Date().toISOString(), accountId],
  });
  return getAccount(accountId);
}

export async function removeDocument(accountId, storageKey) {
  const account = await getAccount(accountId);
  if (!account) throw httpError('Account not found', 404);
  if (!EDITABLE_STATUSES.includes(account.status)) {
    throw httpError('Documents cannot be removed in the current status', 409);
  }

  const target = account.documents.find((item) => item.storage_key === storageKey);
  if (!target) throw httpError('Document not found', 404);

  const documents = account.documents.filter((item) => item.storage_key !== storageKey);
  const history = [
    ...account.review_history,
    createHistoryEvent({
      actor: 'customer',
      action: 'DOCUMENT_REMOVED',
      status: account.status,
      summary: `Removed ${target.type}`,
    }),
  ];

  await db.execute({
    sql: `UPDATE accounts SET documents = ?, review_history = ?, updated_at = ? WHERE account_id = ?`,
    args: [JSON.stringify(documents), JSON.stringify(history), new Date().toISOString(), accountId],
  });
  return getAccount(accountId);
}

export async function saveVerificationResult(accountId, {
  status,
  extractedData,
  fieldResults,
  overallResult,
  decisionNote,
  matchedAadhaar,
  historySummary,
  historyDetails,
}) {
  const account = await getAccount(accountId);
  if (!account) throw httpError('Account not found', 404);

  const history = [
    ...account.review_history,
    createHistoryEvent({
      actor: 'gemini_ai',
      action: 'AI_COMPARISON_COMPLETED',
      status,
      summary: historySummary,
      details: historyDetails,
    }),
  ];

  await db.execute({
    sql: `UPDATE accounts
          SET status = ?, aadhaar_number = ?, extracted_data = ?, field_results = ?,
              overall_result = ?, decision_note = ?, review_history = ?, updated_at = ?
          WHERE account_id = ?`,
    args: [
      status,
      matchedAadhaar ?? account.aadhaar_number,
      JSON.stringify(extractedData),
      JSON.stringify(fieldResults),
      overallResult,
      decisionNote,
      JSON.stringify(history),
      new Date().toISOString(),
      accountId,
    ],
  });
  return getAccount(accountId);
}
