import React, { useState } from 'react';

export default function ServiceAndResumeStep({
  services,
  serviceType,
  onSelectService,
  onContinue,
  onResume,
  loading,
}) {
  const [resumeId, setResumeId] = useState('');
  const serviceNames = Object.keys(services);

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <div>
        <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 6 }}>Choose your banking service</h2>
        <p className="muted" style={{ fontSize: 14, margin: 0 }}>
          Select the onboarding product you are applying for. We will guide you through details,
          document upload, and Gemini AI verification.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
        {serviceNames.map((name) => {
          const cfg = services[name];
          const selected = serviceType === name;
          return (
            <button
              type="button"
              key={name}
              onClick={() => onSelectService(name)}
              style={{
                textAlign: 'left',
                cursor: 'pointer',
                padding: 20,
                borderRadius: 14,
                background: selected ? 'var(--cust-bg)' : '#fff',
                border: `2px solid ${selected ? 'var(--cust)' : 'var(--line)'}`,
                boxShadow: selected ? '0 4px 16px rgba(14,165,233,0.12)' : 'var(--shadow-sm)',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <strong style={{ fontSize: 16, fontWeight: 800 }}>{name}</strong>
                {selected && <span className="badge badge-blue">Selected</span>}
              </div>
              <p className="muted" style={{ margin: '0 0 10px', fontSize: 13.5, lineHeight: 1.5 }}>
                {cfg.description || 'Standard KYC onboarding workflow.'}
              </p>
              <div className="muted" style={{ fontSize: 12.5 }}>
                Mandatory docs: <b style={{ color: 'var(--sub)' }}>{cfg.requiredDocuments?.mandatory?.join(', ')}</b>
              </div>
            </button>
          );
        })}
      </div>

      <div>
        <button
          type="button"
          className="btn btn-cust btn-lg"
          disabled={!serviceType || loading}
          onClick={onContinue}
        >
          Continue to Customer Details →
        </button>
      </div>

      <div style={{ borderTop: '1px dashed var(--line)', paddingTop: 20 }}>
        <p style={{ fontWeight: 700, fontSize: 14, margin: '0 0 10px', color: 'var(--sub)' }}>
          Already started an application? Resume with your Account ID:
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input
            type="text"
            className="input"
            style={{ maxWidth: 300 }}
            placeholder="e.g. ACC-20261130-1003"
            value={resumeId}
            onChange={(event) => setResumeId(event.target.value.trim().toUpperCase())}
          />
          <button
            type="button"
            className="btn btn-ghost"
            disabled={!resumeId || loading}
            onClick={() => onResume(resumeId)}
          >
            Load Application
          </button>
        </div>
      </div>
    </div>
  );
}
