import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge.jsx';
import { StageCard } from '../../components/VerificationStages.jsx';
import ComparisonTable from '../../components/ComparisonTable.jsx';
import ImprovementReview from '../../components/ImprovementReview.jsx';

export default function VerificationResultStep({
  account,
  verifying,
  onRunVerification,
  onBackToDetails,
  onBackToDocuments,
}) {
  const entered       = account?.entered_data || {};
  const docs          = account?.documents || [];
  const fieldResults  = account?.field_results;
  const hasComparison = Boolean(fieldResults?.fields?.length || fieldResults?.stages?.length);
  const improvements  = fieldResults?.improvements || [];

  const verdictCls = (() => {
    const s = String(account?.status || 'DRAFT');
    if (s === 'APPROVED') return 'v-approved';
    if (s === 'ACTION_REQUIRED' || s === 'MORE_INFO_REQUESTED') return 'v-action';
    return 'v-review';
  })();

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 800, marginBottom: 4 }}>Review &amp; Gemini AI comparison</h2>
          <p className="muted" style={{ margin: 0, fontSize: 14 }}>
            Run Gemini AI to extract text from your uploaded documents and compare field-by-field against your form.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-cust"
          disabled={verifying || docs.length === 0}
          onClick={onRunVerification}
        >
          {verifying
            ? 'Analyzing with Gemini…'
            : hasComparison
              ? 'Re-run Gemini Comparison'
              : 'Compare with Gemini AI'}
        </button>
      </div>

      {/* Summary panels */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 14 }}>
        <div className="card card-p">
          <h3 style={{ fontSize: 13, color: 'var(--mut)', marginBottom: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Customer Form Input
          </h3>
          <dl style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 12px', margin: 0, fontSize: 13.5 }}>
            <div><dt className="muted" style={{ fontSize: 11 }}>Full Name</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.fullName || '—'}</dd></div>
            <div><dt className="muted" style={{ fontSize: 11 }}>Gender</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.gender || '—'}</dd></div>
            <div><dt className="muted" style={{ fontSize: 11 }}>DOB</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.dob || '—'}</dd></div>
            <div><dt className="muted" style={{ fontSize: 11 }}>PAN</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.panNumber || '—'}</dd></div>
            <div><dt className="muted" style={{ fontSize: 11 }}>Aadhaar</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.aadhaarNumber || '—'}</dd></div>
            <div><dt className="muted" style={{ fontSize: 11 }}>PIN Code</dt><dd style={{ margin: 0, fontWeight: 700 }}>{entered.pincode || '—'}</dd></div>
            <div style={{ gridColumn: '1 / -1' }}>
              <dt className="muted" style={{ fontSize: 11 }}>City / State / Address</dt>
              <dd style={{ margin: 0, fontWeight: 700 }}>
                {[entered.address, entered.city, entered.state].filter(Boolean).join(', ') || '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="card card-p">
          <h3 style={{ fontSize: 13, color: 'var(--mut)', marginBottom: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Uploaded Documents ({docs.length})
          </h3>
          <div style={{ display: 'grid', gap: 8 }}>
            {docs.map((doc) => (
              <div key={doc.storage_key || doc.type} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13.5 }}>
                <span>
                  <strong>{doc.type}</strong>{' '}
                  <span className="muted">({doc.original_name || doc.mime})</span>
                </span>
                <span className="badge badge-green">Ready</span>
              </div>
            ))}
            {docs.length === 0 && <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>No documents uploaded yet.</p>}
          </div>
        </div>
      </div>

      {verifying && (
        <div className="card card-p" style={{ background: 'var(--emp-bg)', borderColor: 'var(--emp-mid)', color: 'var(--emp)', fontWeight: 700 }}>
          Sending documents to Gemini API and comparing fields against your application…
        </div>
      )}

      {hasComparison && (
        <>
          <div className={`verdict ${verdictCls}`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
              <h3 style={{ fontSize: 18, margin: 0 }}>Verification Outcome</h3>
              <StatusBadge status={account.status} />
              {account.overall_result && <StatusBadge status={account.overall_result} />}
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 14.5 }}>
              {fieldResults.summary || account.decision_note}
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13.5, fontWeight: 700 }}>
              <Link to={`/employee/${account.account_id}`}>Open in Employee Audit View →</Link>
              <Link to="/employee">View Employee Dashboard →</Link>
            </div>
          </div>

          {/* Actionable Review: Where to Improve */}
          {improvements.length > 0 && (
            <ImprovementReview
              improvements={improvements}
              onEditDetails={onBackToDetails}
              onManageDocuments={onBackToDocuments}
            />
          )}

          {fieldResults.stages?.length > 0 && (
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12 }}>Verification Pipeline</h3>
              {fieldResults.stages.map((stage) => (
                <StageCard key={stage.stage} stage={stage} />
              ))}
            </div>
          )}

          <div>
            <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12 }}>
              Field-by-Field Comparison (Input vs Gemini Extraction)
            </h3>
            <ComparisonTable fields={fieldResults.fields || []} />
          </div>
        </>
      )}

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 6 }}>
        <button type="button" className="btn btn-ghost" onClick={onBackToDetails} disabled={verifying}>
          Edit Customer Details
        </button>
        <button type="button" className="btn btn-ghost" onClick={onBackToDocuments} disabled={verifying}>
          Manage Documents
        </button>
      </div>
    </div>
  );
}
