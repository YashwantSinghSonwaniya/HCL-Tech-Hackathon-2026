CREATE TABLE IF NOT EXISTS aadhaar_records (
  aadhaar_number VARCHAR(12) PRIMARY KEY,
  full_name TEXT NOT NULL,
  dob DATE NOT NULL,
  mobile VARCHAR(20),
  email TEXT,
  pan_number VARCHAR(10),
  address TEXT,
  city TEXT,
  state TEXT,
  pincode VARCHAR(10),
  update_requests JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accounts (
  account_id VARCHAR(18) PRIMARY KEY,
  aadhaar_number VARCHAR(12) REFERENCES aadhaar_records(aadhaar_number) ON DELETE SET NULL,
  entered_aadhaar VARCHAR(12),
  service_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
    'DRAFT', 'SUBMITTED', 'AI_PROCESSING', 'ACTION_REQUIRED',
    'PENDING_REVIEW', 'MORE_INFO_REQUESTED', 'APPROVED', 'REJECTED',
    'VERIFICATION_ERROR'
  )),
  entered_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  documents JSONB NOT NULL DEFAULT '[]'::jsonb,
  extracted_data JSONB,
  field_results JSONB,
  overall_result TEXT,
  review_history JSONB NOT NULL DEFAULT '[]'::jsonb,
  decision_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS accounts_status_idx ON accounts(status);
CREATE INDEX IF NOT EXISTS accounts_aadhaar_number_idx ON accounts(aadhaar_number);
CREATE INDEX IF NOT EXISTS accounts_entered_aadhaar_idx ON accounts(entered_aadhaar);
