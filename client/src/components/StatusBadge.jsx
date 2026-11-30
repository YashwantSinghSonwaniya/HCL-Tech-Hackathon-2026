import React from 'react';

const LABELS = {
  APPROVED: 'Approved',
  PENDING_REVIEW: 'Pending Review',
  ACTION_REQUIRED: 'Action Required',
  MORE_INFO_REQUESTED: 'More Info Requested',
  REJECTED: 'Rejected',
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  AI_PROCESSING: 'AI Processing',
  VERIFICATION_ERROR: 'Error',
  MATCH: 'Match',
  PARTIAL: 'Partial',
  MISMATCH: 'Mismatch',
  MISSING: 'Missing',
  NOT_EXTRACTED: 'Not Extracted',
  PASS: 'Pass',
  REVIEW_NEEDED: 'Review Needed',
  FAIL: 'Fail',
};

const GREEN_SET  = new Set(['APPROVED', 'MATCH', 'PASS']);
const YELLOW_SET = new Set(['PENDING_REVIEW', 'MORE_INFO_REQUESTED', 'PARTIAL', 'REVIEW_NEEDED', 'SUBMITTED', 'AI_PROCESSING']);
const RED_SET    = new Set(['ACTION_REQUIRED', 'REJECTED', 'MISMATCH', 'MISSING', 'FAIL', 'VERIFICATION_ERROR']);
const BLUE_SET   = new Set(['NOT_EXTRACTED']);

function colorClass(status) {
  if (GREEN_SET.has(status))  return 'badge badge-green';
  if (YELLOW_SET.has(status)) return 'badge badge-yellow';
  if (RED_SET.has(status))    return 'badge badge-red';
  if (BLUE_SET.has(status))   return 'badge badge-blue';
  return 'badge badge-gray';
}

export default function StatusBadge({ status }) {
  const key = String(status || 'DRAFT');
  const label = LABELS[key] || key.replace(/_/g, ' ');
  return <span className={colorClass(key)}>{label}</span>;
}
