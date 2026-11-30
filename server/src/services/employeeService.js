import { db, ensureDbReady } from '../db/client.js';
import {
  createHistoryEvent,
  getAadhaarReference,
  getAccount,
  mapAccountRow,
} from './accountService.js';

export async function listApplicationsHistory() {
  await ensureDbReady();
  const result = await db.execute('SELECT * FROM accounts ORDER BY created_at DESC LIMIT 500');
  const applications = result.rows.map(mapAccountRow);

  const counts = {
    total: applications.length,
    approved: 0,
    pendingReview: 0,
    actionRequired: 0,
    rejected: 0,
    draft: 0,
  };

  const timeline = [];
  for (const app of applications) {
    if (app.status === 'APPROVED') counts.approved += 1;
    else if (app.status === 'PENDING_REVIEW') counts.pendingReview += 1;
    else if (app.status === 'ACTION_REQUIRED' || app.status === 'MORE_INFO_REQUESTED') counts.actionRequired += 1;
    else if (app.status === 'REJECTED') counts.rejected += 1;
    else counts.draft += 1;

    const applicantName = app.entered_data?.fullName || 'Unnamed Applicant';
    for (const event of app.review_history || []) {
      timeline.push({
        ...event,
        account_id: app.account_id,
        applicant_name: applicantName,
        service_type: app.service_type,
        current_status: app.status,
      });
    }
  }

  timeline.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  return { applications, counts, timeline };
}

export async function getApplicationDetail(accountId) {
  const account = await getAccount(accountId);
  if (!account) {
    const error = new Error('Application not found');
    error.status = 404;
    throw error;
  }
  const aadhaarReference = account.entered_data?.aadhaarNumber
    ? await getAadhaarReference(account.entered_data.aadhaarNumber)
    : null;
  return { account, aadhaarReference };
}

export async function submitEmployeeDecision(accountId, { decision, note, reviewerName = 'Compliance Officer' }) {
  const account = await getAccount(accountId);
  if (!account) {
    const error = new Error('Application not found');
    error.status = 404;
    throw error;
  }

  const history = [
    ...account.review_history,
    createHistoryEvent({
      actor: reviewerName,
      action: `EMPLOYEE_${decision}`,
      status: decision,
      summary: `${decision.replace(/_/g, ' ')} by ${reviewerName}: ${note}`,
      details: { previousStatus: account.status },
    }),
  ];

  await db.execute({
    sql: `UPDATE accounts
          SET status = ?, decision_note = ?, review_history = ?, updated_at = ?
          WHERE account_id = ?`,
    args: [decision, note, JSON.stringify(history), new Date().toISOString(), accountId],
  });

  return getAccount(accountId);
}
