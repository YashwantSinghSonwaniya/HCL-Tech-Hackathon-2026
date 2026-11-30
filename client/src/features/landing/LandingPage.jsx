import React from 'react';
import { Link } from 'react-router-dom';

const STEPS = [
  { icon: '📝', title: 'Fill KYC Form', desc: 'Enter your personal details — name, DOB, PAN, Aadhaar, and address.' },
  { icon: '📄', title: 'Upload Documents', desc: 'Upload PAN Card, Aadhaar, and Address Proof (PDF, PNG, or JPG).' },
  { icon: '🤖', title: 'Gemini AI Analysis', desc: 'Google Gemini extracts text from every document page by page.' },
  { icon: '✅', title: 'Instant Verdict', desc: 'Get a field-by-field comparison — Match, Review, or Action Required.' },
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', background: 'var(--bg)' }}>

      {/* ── Hero headline ── */}
      <div style={{ textAlign: 'center', padding: '56px 24px 36px' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          background: '#fff', border: '1.5px solid var(--line)',
          borderRadius: 99, padding: '5px 14px 5px 8px',
          fontSize: 13, fontWeight: 700, color: 'var(--mut)',
          marginBottom: 20, boxShadow: 'var(--shadow-sm)',
        }}>
          <span style={{ width: 20, height: 20, borderRadius: '50%', background: 'linear-gradient(135deg,var(--cust),var(--emp))', display: 'inline-block' }} />
          Powered by Google Gemini API &amp; libSQL
        </div>
        <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 900, letterSpacing: '-0.03em', margin: '0 auto 14px', maxWidth: 680 }}>
          AI-Powered KYC <span style={{ color: 'var(--cust)' }}>Document</span>{' '}
          <span style={{ color: 'var(--emp)' }}>Verification</span>
        </h1>
        <p style={{ fontSize: 17, color: 'var(--sub)', margin: '0 auto', maxWidth: 520, lineHeight: 1.65 }}>
          Customers submit KYC forms and upload documents. Gemini AI extracts every field
          and flags mismatches in seconds — giving your team a full audit trail.
        </p>
      </div>

      {/* ── Two large portal cards ── */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
        gap: 24,
        maxWidth: 960,
        margin: '0 auto',
        padding: '0 24px 56px',
      }}>

        {/* Customer card */}
        <div style={{
          background: '#fff',
          border: '2px solid var(--cust-mid)',
          borderRadius: 20,
          padding: '36px 32px',
          boxShadow: '0 8px 32px rgba(14,165,233,0.10)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'var(--cust-bg)',
              display: 'grid', placeItems: 'center',
              fontSize: 28, border: '1.5px solid var(--cust-mid)',
            }}>
              👤
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--cust)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
                Customer Portal
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>Apply for KYC</h2>
            </div>
          </div>

          <p style={{ color: 'var(--sub)', fontSize: 15, lineHeight: 1.65, margin: 0 }}>
            Fill in your personal details, upload your identity and address documents,
            then let Gemini AI verify everything automatically.
          </p>

          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {[
              'Choose Savings or Current Account',
              'Enter name, DOB, PAN & Aadhaar',
              'Upload PAN Card, Aadhaar & Address Proof',
              'Get real-time Gemini AI field comparison',
            ].map((item) => (
              <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--sub)' }}>
                <span style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'var(--cust-bg)', border: '1.5px solid var(--cust-mid)',
                  display: 'grid', placeItems: 'center',
                  fontSize: 11, color: 'var(--cust)', fontWeight: 900, flexShrink: 0, marginTop: 1,
                }}>✓</span>
                {item}
              </li>
            ))}
          </ul>

          <div style={{ marginTop: 'auto', paddingTop: 8 }}>
            <Link to="/customer" className="btn btn-cust btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              Start KYC Application →
            </Link>
            <p style={{ fontSize: 12.5, color: 'var(--mut)', textAlign: 'center', marginTop: 10 }}>
              Resume existing application with your Account ID
            </p>
          </div>
        </div>

        {/* Employee card */}
        <div style={{
          background: '#fff',
          border: '2px solid var(--emp-mid)',
          borderRadius: 20,
          padding: '36px 32px',
          boxShadow: '0 8px 32px rgba(79,70,229,0.10)',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: 'var(--emp-bg)',
              display: 'grid', placeItems: 'center',
              fontSize: 28, border: '1.5px solid var(--emp-mid)',
            }}>
              🛡️
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--emp)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 4 }}>
                Employee Dashboard
              </div>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>Review Applications</h2>
            </div>
          </div>

          <p style={{ color: 'var(--sub)', fontSize: 15, lineHeight: 1.65, margin: 0 }}>
            See every KYC application, Gemini AI comparison results, verification pipeline
            stages, and the complete audit history. Approve, reject, or request more info.
          </p>

          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 10 }}>
            {[
              'Live KPI stats — total, approved, pending, rejected',
              'Filter & search across all applications',
              'View full Gemini AI field-comparison results',
              'Record employee decisions with permanent audit log',
            ].map((item) => (
              <li key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 14, color: 'var(--sub)' }}>
                <span style={{
                  width: 20, height: 20, borderRadius: '50%',
                  background: 'var(--emp-bg)', border: '1.5px solid var(--emp-mid)',
                  display: 'grid', placeItems: 'center',
                  fontSize: 11, color: 'var(--emp)', fontWeight: 900, flexShrink: 0, marginTop: 1,
                }}>✓</span>
                {item}
              </li>
            ))}
          </ul>

          <div style={{ marginTop: 'auto', paddingTop: 8 }}>
            <Link to="/employee" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}>
              Open Employee Dashboard →
            </Link>
            <p style={{ fontSize: 12.5, color: 'var(--mut)', textAlign: 'center', marginTop: 10 }}>
              Full history, Gemini AI audit trail &amp; decision controls
            </p>
          </div>
        </div>
      </div>

      {/* ── How it works ── */}
      <div style={{ background: '#fff', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)', padding: '44px 24px' }}>
        <div style={{ maxWidth: 960, margin: '0 auto' }}>
          <h2 style={{ fontSize: 20, fontWeight: 800, textAlign: 'center', marginBottom: 32 }}>
            How it works
          </h2>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 24,
          }}>
            {STEPS.map((step, index) => (
              <div key={step.title} style={{ textAlign: 'center' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: index < 2 ? 'var(--cust-bg)' : 'var(--emp-bg)',
                  border: `1.5px solid ${index < 2 ? 'var(--cust-mid)' : 'var(--emp-mid)'}`,
                  display: 'grid', placeItems: 'center',
                  fontSize: 24, margin: '0 auto 12px',
                }}>
                  {step.icon}
                </div>
                <div style={{
                  fontSize: 11, fontWeight: 800, letterSpacing: '0.08em',
                  color: index < 2 ? 'var(--cust)' : 'var(--emp)',
                  textTransform: 'uppercase', marginBottom: 6,
                }}>
                  Step {index + 1}
                </div>
                <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 6 }}>{step.title}</div>
                <p style={{ fontSize: 13.5, color: 'var(--mut)', margin: 0, lineHeight: 1.55 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Footer note ── */}
      <div style={{ textAlign: 'center', padding: '28px 24px', color: 'var(--mut)', fontSize: 13 }}>
        DocCheck AI — HCL Tech Hackathon 2026 &nbsp;•&nbsp; Built with React, Express, Gemini API &amp; libSQL
      </div>
    </div>
  );
}
