import React from 'react';
import { CUSTOMER_FIELDS, SYNTHETIC_PRESETS } from './sampleCustomers.js';

export default function CustomerDetailsStep({
  data,
  onChange,
  onFillPreset,
  onBack,
  onSaveAndContinue,
  hasAccount,
  saving,
}) {
  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Enter customer KYC details</h2>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Fill in your details below. Next, you will upload documents and Gemini AI will compare every field.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="muted" style={{ fontSize: 13, fontWeight: 600, alignSelf: 'center' }}>Presets:</span>
          {SYNTHETIC_PRESETS.map((preset) => (
            <button
              type="button"
              key={preset.label}
              className="chip"
              onClick={() => onFillPreset(preset.data)}
            >
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: preset.dot, display: 'inline-block' }} />
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14 }}>
        {CUSTOMER_FIELDS.map((field) => (
          <label
            key={field.name}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 5,
              gridColumn: field.full ? '1 / -1' : undefined,
            }}
          >
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--mut)' }}>
              {field.label}
              {field.required && <span style={{ color: 'var(--bad)', marginLeft: 2 }}>*</span>}
            </span>
            <input
              name={field.name}
              type={field.type || 'text'}
              value={data[field.name] || ''}
              placeholder={field.placeholder || ''}
              onChange={(event) => onChange(field.name, event.target.value)}
              className="input"
            />
          </label>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between', flexWrap: 'wrap', paddingTop: 6 }}>
        <button type="button" className="btn btn-ghost" onClick={onBack} disabled={saving}>
          ← Back
        </button>
        <button type="button" className="btn btn-cust" onClick={onSaveAndContinue} disabled={saving}>
          {saving ? 'Saving…' : hasAccount ? 'Save & Continue to Documents →' : 'Create Application & Continue →'}
        </button>
      </div>
    </div>
  );
}
