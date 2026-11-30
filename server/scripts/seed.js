import 'dotenv/config';
import { db, ensureDbReady } from '../src/db/client.js';

const syntheticAadhaar = [
  {
    aadhaar: '999900001111',
    fullName: 'Aarav Mehta',
    dob: '1993-04-12',
    mobile: '9876543210',
    email: 'aarav.mehta@example.test',
    pan: 'ABCDE1234F',
    address: '42 MG Road, Camp',
    city: 'Pune',
    state: 'Maharashtra',
    pincode: '411001',
  },
  {
    aadhaar: '999900002222',
    fullName: 'Priya Nair',
    dob: '1989-11-03',
    mobile: '9822001122',
    email: 'priya.nair@example.test',
    pan: 'FGHIJ5678K',
    address: '18 MI Road, Ashok Nagar',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302001',
  },
];

const syntheticAccounts = [
  {
    accountId: 'ACC-20261128-1001',
    aadhaar: '999900001111',
    serviceType: 'Savings Account',
    status: 'APPROVED',
    overallResult: 'PASS',
    decisionNote: 'All customer details matched PAN Card and Aadhaar extracted by Gemini AI.',
    enteredData: {
      fullName: 'Aarav Mehta',
      gender: 'Male',
      aadhaarNumber: '999900001111',
      panNumber: 'ABCDE1234F',
      mobile: '9876543210',
      email: 'aarav.mehta@example.test',
      dob: '1993-04-12',
      address: '42 MG Road, Camp',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
    },
    documents: [
      { type: 'PAN Card', original_name: 'aarav_pan.pdf', mime: 'application/pdf', size: 128400 },
      { type: 'Aadhaar', original_name: 'aarav_aadhaar.pdf', mime: 'application/pdf', size: 214200 },
    ],
    extractedData: {
      merged: {
        fullName: 'Aarav Mehta',
        aadhaarNumber: '999900001111',
        panNumber: 'ABCDE1234F',
        dob: '1993-04-12',
        address: '42 MG Road, Camp',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
      },
      perDocument: [],
    },
    fieldResults: {
      overallResult: 'PASS',
      summary: 'All 6 compared fields matched uploaded documents (100%).',
      fields: [
        { field: 'fullName', label: 'Full Name', enteredValue: 'Aarav Mehta', extractedValue: 'Aarav Mehta', sourceDocument: 'PAN Card, Aadhaar', status: 'MATCH', similarity: 100, detail: 'Exact match across customer input and documents.' },
        { field: 'panNumber', label: 'PAN Number', enteredValue: 'ABCDE1234F', extractedValue: 'ABCDE1234F', sourceDocument: 'PAN Card', status: 'MATCH', similarity: 100, detail: 'PAN number matches PAN Card.' },
        { field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: '999900001111', extractedValue: '999900001111', sourceDocument: 'Aadhaar', status: 'MATCH', similarity: 100, detail: '12-digit Aadhaar matches Aadhaar card.' },
        { field: 'dob', label: 'Date of Birth', enteredValue: '1993-04-12', extractedValue: '1993-04-12', sourceDocument: 'PAN Card, Aadhaar', status: 'MATCH', similarity: 100, detail: 'Date of birth matches documents.' },
      ],
      stages: [],
    },
    reviewHistory: [
      { id: 'h-1001-1', at: '2026-11-28T09:10:00.000Z', actor: 'customer', action: 'DRAFT_CREATED', status: 'DRAFT', summary: 'Customer started Savings Account application' },
      { id: 'h-1001-2', at: '2026-11-28T09:12:00.000Z', actor: 'customer', action: 'DOCUMENT_UPLOADED', status: 'DRAFT', summary: 'Uploaded PAN Card and Aadhaar documents' },
      { id: 'h-1001-3', at: '2026-11-28T09:13:15.000Z', actor: 'gemini_ai', action: 'AI_COMPARISON_COMPLETED', status: 'APPROVED', summary: 'Gemini AI comparison passed all checks (100% match)' },
    ],
    createdAt: '2026-11-28T09:10:00.000Z',
    updatedAt: '2026-11-28T09:13:15.000Z',
  },
  {
    accountId: 'ACC-20261129-1002',
    aadhaar: '999900002222',
    serviceType: 'Current Account',
    status: 'PENDING_REVIEW',
    overallResult: 'REVIEW_NEEDED',
    decisionNote: 'Middle initial difference between entered name and PAN card (86% similarity).',
    enteredData: {
      fullName: 'Priya S Nair',
      gender: 'Female',
      aadhaarNumber: '999900002222',
      panNumber: 'FGHIJ5678K',
      mobile: '9822001122',
      email: 'priya.nair@example.test',
      dob: '1989-11-03',
      address: '18 MI Road, Ashok Nagar',
      city: 'Jaipur',
      state: 'Rajasthan',
      pincode: '302001',
    },
    documents: [
      { type: 'PAN Card', original_name: 'priya_pan.png', mime: 'image/png', size: 185000 },
      { type: 'Aadhaar', original_name: 'priya_aadhaar.jpg', mime: 'image/jpeg', size: 196400 },
    ],
    extractedData: {
      merged: {
        fullName: 'Priya Nair',
        aadhaarNumber: '999900002222',
        panNumber: 'FGHIJ5678K',
        dob: '1989-11-03',
        pincode: '302001',
      },
      perDocument: [],
    },
    fieldResults: {
      overallResult: 'REVIEW_NEEDED',
      summary: '1 field needs manual review (Full Name partial match).',
      fields: [
        { field: 'fullName', label: 'Full Name', enteredValue: 'Priya S Nair', extractedValue: 'Priya Nair', sourceDocument: 'PAN Card', status: 'PARTIAL', similarity: 86, detail: 'Name is close (86%) but middle initial differs.' },
        { field: 'panNumber', label: 'PAN Number', enteredValue: 'FGHIJ5678K', extractedValue: 'FGHIJ5678K', sourceDocument: 'PAN Card', status: 'MATCH', similarity: 100, detail: 'PAN number matches PAN Card.' },
        { field: 'aadhaarNumber', label: 'Aadhaar Number', enteredValue: '999900002222', extractedValue: '999900002222', sourceDocument: 'Aadhaar', status: 'MATCH', similarity: 100, detail: 'Aadhaar matches document.' },
      ],
      stages: [],
    },
    reviewHistory: [
      { id: 'h-1002-1', at: '2026-11-29T11:20:00.000Z', actor: 'customer', action: 'DRAFT_CREATED', status: 'DRAFT', summary: 'Customer started Current Account application' },
      { id: 'h-1002-2', at: '2026-11-29T11:22:30.000Z', actor: 'gemini_ai', action: 'AI_COMPARISON_COMPLETED', status: 'PENDING_REVIEW', summary: 'Gemini AI flagged Full Name middle initial difference for employee review' },
    ],
    createdAt: '2026-11-29T11:20:00.000Z',
    updatedAt: '2026-11-29T11:22:30.000Z',
  },
  {
    accountId: 'ACC-20261130-1003',
    aadhaar: null,
    serviceType: 'Savings Account',
    status: 'ACTION_REQUIRED',
    overallResult: 'FAIL',
    decisionNote: 'PAN number and DOB on uploaded PAN Card do not match the customer form.',
    enteredData: {
      fullName: 'Rohan Verma',
      gender: 'Male',
      aadhaarNumber: '888811112222',
      panNumber: 'LMNOP9999Q',
      mobile: '9811122233',
      email: 'rohan.verma@example.test',
      dob: '1995-07-19',
      address: '7 Park Street',
      city: 'Kolkata',
      state: 'West Bengal',
      pincode: '700016',
    },
    documents: [
      { type: 'PAN Card', original_name: 'rohan_pan.jpg', mime: 'image/jpeg', size: 152000 },
      { type: 'Aadhaar', original_name: 'rohan_aadhaar.pdf', mime: 'application/pdf', size: 175000 },
    ],
    extractedData: {
      merged: {
        fullName: 'Rohan Verma',
        aadhaarNumber: '888811112222',
        panNumber: 'LMNOP4321Q',
        dob: '1994-07-19',
      },
      perDocument: [],
    },
    fieldResults: {
      overallResult: 'FAIL',
      summary: '2 mismatches detected: PAN Number and Date of Birth.',
      fields: [
        { field: 'fullName', label: 'Full Name', enteredValue: 'Rohan Verma', extractedValue: 'Rohan Verma', sourceDocument: 'PAN Card', status: 'MATCH', similarity: 100, detail: 'Name matches.' },
        { field: 'panNumber', label: 'PAN Number', enteredValue: 'LMNOP9999Q', extractedValue: 'LMNOP4321Q', sourceDocument: 'PAN Card', status: 'MISMATCH', similarity: 60, detail: 'Entered PAN LMNOP9999Q does not match LMNOP4321Q on PAN Card.' },
        { field: 'dob', label: 'Date of Birth', enteredValue: '1995-07-19', extractedValue: '1994-07-19', sourceDocument: 'PAN Card', status: 'MISMATCH', similarity: 0, detail: 'Entered year 1995 differs from 1994 on document.' },
      ],
      stages: [],
    },
    reviewHistory: [
      { id: 'h-1003-1', at: '2026-11-30T08:05:00.000Z', actor: 'customer', action: 'DRAFT_CREATED', status: 'DRAFT', summary: 'Customer started Savings Account application' },
      { id: 'h-1003-2', at: '2026-11-30T08:08:40.000Z', actor: 'gemini_ai', action: 'AI_COMPARISON_COMPLETED', status: 'ACTION_REQUIRED', summary: 'Gemini AI detected PAN and DOB mismatches against uploaded PAN Card' },
    ],
    createdAt: '2026-11-30T08:05:00.000Z',
    updatedAt: '2026-11-30T08:08:40.000Z',
  },
];

try {
  await ensureDbReady();

  for (const record of syntheticAadhaar) {
    await db.execute({
      sql: `INSERT INTO aadhaar_records
              (aadhaar_number, full_name, dob, mobile, email, pan_number, address, city, state, pincode)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (aadhaar_number) DO UPDATE SET
              full_name = excluded.full_name,
              updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`,
      args: [
        record.aadhaar,
        record.fullName,
        record.dob,
        record.mobile,
        record.email,
        record.pan,
        record.address,
        record.city,
        record.state,
        record.pincode,
      ],
    });
  }

  for (const account of syntheticAccounts) {
    await db.execute({
      sql: `INSERT INTO accounts
              (account_id, aadhaar_number, entered_aadhaar, service_type, status,
               entered_data, documents, extracted_data, field_results, overall_result,
               review_history, decision_note, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT (account_id) DO NOTHING`,
      args: [
        account.accountId,
        account.aadhaar,
        account.enteredData.aadhaarNumber,
        account.serviceType,
        account.status,
        JSON.stringify(account.enteredData),
        JSON.stringify(account.documents),
        JSON.stringify(account.extractedData),
        JSON.stringify(account.fieldResults),
        account.overallResult,
        JSON.stringify(account.reviewHistory),
        account.decisionNote,
        account.createdAt,
        account.updatedAt,
      ],
    });
  }

  console.log(`Seeded ${syntheticAadhaar.length} Aadhaar records and ${syntheticAccounts.length} synthetic KYC applications.`);
} catch (error) {
  console.error('Seed failed:', error);
  process.exitCode = 1;
} finally {
  db.close();
}
