import React, { useState } from 'react';
import { CUSTOMER_FIELDS, SYNTHETIC_PRESETS } from './sampleCustomers.js';

export function getCustomerDetailsErrors(data = {}) {
  const errors = {};

  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = 'Full name is required (minimum 2 characters).';
  }

  if (!data.gender) {
    errors.gender = 'Please select your gender.';
  }

  if (!data.dob) {
    errors.dob = 'Date of birth is required.';
  } else {
    const d = new Date(`${data.dob}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) {
      errors.dob = 'Please enter a valid date of birth.';
    } else {
      const today = new Date();
      let age = today.getUTCFullYear() - d.getUTCFullYear();
      const m = today.getUTCMonth() - d.getUTCMonth();
      if (m < 0 || (m === 0 && today.getUTCDate() < d.getUTCDate())) age -= 1;
      if (age < 18) {
        errors.dob = 'Applicant must be at least 18 years old.';
      }
    }
  }

  if (!data.panNumber) {
    errors.panNumber = 'PAN number is required.';
  } else if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(data.panNumber.trim().toUpperCase())) {
    errors.panNumber = 'Invalid PAN format (e.g. ABCDE1234F).';
  }

  if (!data.aadhaarNumber) {
    errors.aadhaarNumber = 'Aadhaar number is required.';
  } else if (!/^\d{12}$/.test(String(data.aadhaarNumber).replace(/\s+/g, ''))) {
    errors.aadhaarNumber = 'Aadhaar must be exactly 12 digits.';
  }

  return errors;
}

export default function CustomerDetailsStep({
  data,
  onChange,
  onFillPreset,
  onBack,
  onSaveAndContinue,
  hasAccount,
  saving,
}) {
  const [touched, setTouched] = useState(false);
  const errors = getCustomerDetailsErrors(data);
  const isValid = Object.keys(errors).length === 0;

  const handleSubmit = () => {
    setTouched(true);
    if (!isValid) return;
    onSaveAndContinue();
  };

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      {/* Step Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Enter customer KYC details</h2>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            All required fields must be completed before you can proceed to upload documents.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: 13, fontWeight: 600, alignSelf: 'center' }}>Presets:</span>
          {SYNTHETIC_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              className="chip"
              onClick={() => {
                onFillPreset(preset.data);
                setTouched(false);
              }}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: preset.dot, display: 'inline-block' }} />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Validation banner if touched and invalid */}
      {touched && !isValid && (
        <div style={{
          background: 'var(--bad-bg)',
          border: '1.5px solid #fecaca',
          borderRadius: 10,
          padding: '10px 14px',
          color: 'var(--bad)',
          fontSize: 13.5,
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span>⚠️</span>
          <span>Please fill in all mandatory fields correctly before continuing to Document Upload.</span>
        </div>
      )}

      {/* Form Fields Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {CUSTOMER_FIELDS.map((field) => {
          const fieldError = touched ? errors[field.name] : undefined;

          return (
            <label
              key={field.name}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
                gridColumn: field.full ? '1 / -1' : undefined,
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 700, color: fieldError ? 'var(--bad)' : 'var(--mut)' }}>
                {field.label}
                {field.required && <span style={{ color: 'var(--bad)', marginLeft: 2 }}>*</span>}
              </span>

              {field.type === 'select' ? (
                <select
                  name={field.name}
                  value={data[field.name] || ''}
                  onChange={(event) => onChange(field.name, event.target.value)}
                  className="input"
                  style={{
                    borderColor: fieldError ? 'var(--bad)' : undefined,
                    background: fieldError ? 'var(--bad-bg)' : '#fff',
                  }}
                >
                  <option value="">Select {field.label}...</option>
                  {(field.options || []).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  name={field.name}
                  type={field.type || 'text'}
                  value={data[field.name] || ''}
                  placeholder={field.placeholder || ''}
                  onChange={(event) => onChange(field.name, event.target.value)}
                  className="input"
                  style={{
                    borderColor: fieldError ? 'var(--bad)' : undefined,
                    background: fieldError ? 'var(--bad-bg)' : '#fff',
                  }}
                />
              )}

              {fieldError && (
                <span style={{ fontSize: 12, color: 'var(--bad)', fontWeight: 600, marginTop: 2 }}>
                  {fieldError}
                </span>
              )}
            </label>
          );
        })}
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', paddingTop: 6 }}>
        <button type="button" className="btn btn-ghost" onClick={onBack} disabled={saving}>
          ← Back to Service
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {!isValid && (
            <span className="muted" style={{ fontSize: 12.5, fontWeight: 600 }}>
              * Complete required fields to continue
            </span>
          )}
          <button
            type="button"
            className="btn btn-cust"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving
              ? 'Saving…'
              : hasAccount
                ? 'Save & Continue to Documents →'
                : 'Save Details & Continue to Documents →'}
          </button>
        </div>
      </div>
    </div>
  );
}
