import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge.jsx';
import { StageCard } from '../../components/VerificationStages.jsx';
import ComparisonTable from '../../components/ComparisonTable.jsx';
import HistoryTimeline from '../../components/HistoryTimeline.jsx';
import ImprovementReview from '../../components/ImprovementReview.jsx';
import { fetchEmployeeApplication, submitEmployeeDecision } from './employeeApi.js';

export default function ApplicationDetailPage() {
  const { accountId } = useParams();
  const [detail, setDetail]           = useState(null);
  const [note, setNote]               = useState('');
  const [reviewerName, setReviewerName] = useState('Compliance Officer');
  const [submitting, setSubmitting]   = useState(false);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [notice, setNotice]           = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await fetchEmployeeApplication(accountId);
      setDetail(data);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load application details.');
    } finally { setLoading(false); }
  }, [accountId]);

  useEffect(() => { load(); }, [load]);

  const handleDecision = async (decision) => {
    if (note.trim().length < 3) {
      setError('Enter a brief review note (at least 3 characters) before recording your decision.');
      return;
    }
    setError(''); setNotice(''); setSubmitting(true);
    try {
      const updated = await submitEmployeeDecision(accountId, {
        decision,
        note: note.trim(),
        reviewerName: reviewerName.trim() || 'Compliance Officer',
      });
      setDetail((prev) => ({ ...prev, account: updated }));
      setNote('');
      setNotice(`Application marked as ${decision.replace(/_/g, ' ')}. History updated.`);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not save employee decision.');
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="app-main">
        <div className="card card-p muted">Loading application record…</div>
      </div>
    );
  }

  if (!detail?.account) {
    return (
      <div className="app-main">
        <div className="card card-p">
          <p style={{ color: 'var(--bad)', fontWeight: 700, marginBottom: 12 }}>{error || 'Application not found.'}</p>
          <Link to="/employee" className="btn btn-ghost">← Back to Employee Dashboard</Link>
        </div>
      </div>
    );
  }

  const { account, aadhaarReference } = detail;
  const entered      = account.entered_data || {};
  const fields       = account.field_results?.fields || [];
  const stages       = account.field_results?.stages || [];
  const improvements = account.field_results?.improvements || [];
  const history      = [...(account.review_history || [])].reverse();

  const verdictCls = (() => {
    const s = String(account.status || 'DRAFT');
    if (s === 'APPROVED') return 'v-approved';
    if (s === 'ACTION_REQUIRED' || s === 'MORE_INFO_REQUESTED') return 'v-action';
    return 'v-review';
  })();

  return (
    <div className="app-main" style={{ display: 'grid', gap: 20 }}>
      <div>
        <Link to="/employee" style={{ fontWeight: 700, fontSize: 14 }}>← Back to Employee Dashboard</Link>
      </div>

      {/* Verdict banner */}
      <div className={`verdict ${verdictCls}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
              <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>
                {entered.fullName || 'Unnamed Applicant'}
              </h1>
              <StatusBadge status={account.status} />
              {account.overall_result && <StatusBadge status={account.overall_result} />}
            </div>
            <p className="muted" style={{ margin: 0, fontSize: 14 }}>
              <strong>{account.account_id}</strong> • {account.service_type}{entered.gender ? ` • ${entered.gender}` : ''} • Created {new Date(account.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        {(account.decision_note || account.field_results?.summary) && (
          <p style={{ margin: '12px 0 0', fontWeight: 600, fontSize: 15 }}>
            {account.decision_note || account.field_results?.summary}
          </p>
        )}
      </div>

      {error && (
        <div className="card card-p" style={{ background: 'var(--bad-bg)', borderColor: '#fecdd3', color: 'var(--bad)', fontWeight: 600 }}>
          {error}
        </div>
      )}
      {notice && (
        <div className="card card-p" style={{ background: 'var(--ok-bg)', borderColor: '#a7f3d0', color: 'var(--ok)', fontWeight: 600 }}>
          {notice}
        </div>
      )}

      {/* Employee Decision Panel */}
      <section className="card card-p">
        <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12 }}>Employee Review Decision</h2>
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input
              type="text"
              className="input"
              style={{ maxWidth: 240 }}
              value={reviewerName}
              onChange={(event) => setReviewerName(event.target.value)}
              placeholder="Reviewer name"
              aria-label="Reviewer name"
            />
            <input
              type="text"
              className="input"
              style={{ flex: 1, minWidth: 240 }}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="Decision note (recorded permanently in audit history)…"
              aria-label="Decision note"
            />
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-ok" disabled={submitting} onClick={() => handleDecision('APPROVED')}>
              Approve Application
            </button>
            <button type="button" className="btn btn-warn" disabled={submitting} onClick={() => handleDecision('MORE_INFO_REQUESTED')}>
              Request More Info
            </button>
            <button type="button" className="btn btn-bad" disabled={submitting} onClick={() => handleDecision('REJECTED')}>
              Reject Application
            </button>
          </div>
        </div>
      </section>

      {/* Two-column layout: comparison + history */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)', gap: 20, alignItems: 'start' }}>
        <div style={{ display: 'grid', gap: 18 }}>
          {improvements.length > 0 && (
            <ImprovementReview improvements={improvements} isEmployeeView />
          )}

          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Customer Input vs Gemini Extraction</h2>
            <ComparisonTable fields={fields} />
          </div>
          {stages.length > 0 && (
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Verification Pipeline Checks</h2>
              {stages.map((stage) => (
                <StageCard key={stage.stage} stage={stage} />
              ))}
            </div>
          )}
        </div>

        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>Complete Application History</h2>
            <HistoryTimeline events={history} />
          </div>

          <div className="card card-p">
            <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 12 }}>
              Uploaded Documents ({account.documents?.length || 0})
            </h3>
            {account.documents?.length ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {account.documents.map((doc, idx) => (
                  <div key={doc.storage_key || idx} style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--emp-bg)', border: '1px solid var(--emp-mid)', fontSize: 13 }}>
                    <div style={{ fontWeight: 700 }}>{doc.type}</div>
                    <div className="muted">{doc.original_name || doc.storage_key} • {doc.mime}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>No documents uploaded yet.</p>
            )}
          </div>

          {aadhaarReference && (
            <div className="card card-p">
              <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Seeded Aadhaar Registry Match</h3>
              <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>
                {aadhaarReference.full_name} • DOB: {aadhaarReference.dob} • PAN: {aadhaarReference.pan_number}
              </p>
            </div>
          )}

          <div className="card card-p">
            <h3 style={{ fontSize: 15, fontWeight: 800, marginBottom: 8 }}>Raw Customer Submission</h3>
            <pre style={{ margin: 0, fontSize: 12.5, whiteSpace: 'pre-wrap', color: 'var(--mut)', background: 'var(--bg)', padding: 12, borderRadius: 8 }}>
              {JSON.stringify(entered, null, 2)}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
