import 'dotenv/config';
import { pool } from '../src/db/pool.js';

const records = [
  {
    aadhaar: '999900001111', fullName: 'Synthetic Customer One', dob: '1990-01-15', mobile: '9000000001',
    email: 'customer.one@example.test', pan: 'SYNTH0001A', address: '1 Example Street', city: 'Pune', state: 'Maharashtra', pincode: '411001',
    accountId: 'ACC-20260101-0001',
  },
  {
    aadhaar: '999900002222', fullName: 'Synthetic Customer Two', dob: '1985-06-22', mobile: '9000000002',
    email: 'customer.two@example.test', pan: 'SYNTH0002B', address: '2 Example Avenue', city: 'Jaipur', state: 'Rajasthan', pincode: '302001',
    accountId: 'ACC-20260101-0002',
  },
];

try {
  await pool.query('BEGIN');
  for (const record of records) {
    await pool.query(
      `INSERT INTO aadhaar_records
        (aadhaar_number, full_name, dob, mobile, email, pan_number, address, city, state, pincode)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (aadhaar_number) DO UPDATE SET updated_at = NOW()`,
      [record.aadhaar, record.fullName, record.dob, record.mobile, record.email, record.pan, record.address, record.city, record.state, record.pincode],
    );
    await pool.query(
      `INSERT INTO accounts
        (account_id, aadhaar_number, entered_aadhaar, service_type, status, entered_data, documents, extracted_data, field_results, overall_result, decision_note)
       VALUES ($1,$2,$2,'Savings Account','APPROVED',$3::jsonb,$4::jsonb,$3::jsonb,$5::jsonb,'PASS','Synthetic seed record approved for demo')
       ON CONFLICT (account_id) DO NOTHING`,
      [
        record.accountId,
        record.aadhaar,
        JSON.stringify({ fullName: record.fullName, dob: record.dob, panNumber: record.pan }),
        JSON.stringify([{ type: 'PAN Card', status: 'RECEIVED' }, { type: 'Aadhaar', status: 'RECEIVED' }]),
        JSON.stringify({ fullName: 'MATCH', dob: 'MATCH', panNumber: 'MATCH' }),
      ],
    );
  }
  await pool.query('COMMIT');
  console.log(`Seeded ${records.length} synthetic approved records`);
} catch (error) {
  await pool.query('ROLLBACK');
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
