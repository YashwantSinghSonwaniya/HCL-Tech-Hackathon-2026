import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge.jsx';
import HistoryTimeline from '../../components/HistoryTimeline.jsx';
import { fetchEmployeeDashboard } from './employeeApi.js';

const FILTERS = [
  { key: 'ALL',              label: 'All' },
  { key: 'APPROVED',         label: 'Approved' },
  { key: 'PENDING_REVIEW',   label: 'Pending Review' },
  { key: 'ACTION_REQUIRED',  label: 'Action Required' },
  { key: 'REJECTED',         label: 'Rejected' },
  { key: 'DRAFT',            label: 'Draft' },
];

const initials = (name) =>
  String(name || 'NA').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'NA';

const hue = (text) =>
  [...String(text || 'doc')].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 360;

function formatRelative(iso) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1)  return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24)   return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}

function exportCsv(rows) {
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const lines = [
    'account_id,applicant_name,service_type,status,overall_result,summary,created_at,updated_at',
    ...rows.map((app) => [
      app.account_id,
      app.entered_data?.fullName || 'Unnamed Applicant',
      app.service_type,
      app.status,
      app.overall_result || '',
      app.decision_note || app.field_results?.summary || '',
      app.created_at,
      app.updated_at,
    ].map(escape).join(',')),
  ].join('\n');

  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([lines], { type: 'text/csv' }));
  link.download = 'doccheck-application-history.csv';
  link.click();
}

export default function EmployeeDashboardPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [counts, setCounts]             = useState({ total: 0, approved: 0, pendingReview: 0, actionRequired: 0, rejected: 0, draft: 0 });
  const [timeline, setTimeline]         = useState([]);
  const [view, setView]                 = useState('applications');
  const [query, setQuery]               = useState('');
  const [filter, setFilter]             = useState('ALL');
  const [oldestFirst, setOldestFirst]   = useState(false);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const data = await fetchEmployeeDashboard();
      setApplications(data.applications || []);
      setCounts(data.counts || {});
      setTimeline(data.timeline || []);
    } catch (requestError) {
      setError(requestError.response?.data?.error || 'Could not load employee dashboard.');
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const countForFilter = (key) => {
    if (key === 'ALL') return applications.length;
    if (key === 'ACTION_REQUIRED')
      return applications.filter((a) => a.status === 'ACTION_REQUIRED' || a.status === 'MORE_INFO_REQUESTED').length;
    return applications.filter((a) => a.status === key).length;
  };

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = applications.filter((app) => {
      const statusOk = filter === 'ALL'
        || app.status === filter
        || (filter === 'ACTION_REQUIRED' && app.status === 'MORE_INFO_REQUESTED');
      if (!statusOk) return false;
      if (!q) return true;
      const haystack = [
        app.account_id, app.service_type, app.status,
        app.entered_data?.fullName, app.entered_data?.panNumber,
        app.entered_data?.aadhaarNumber, app.decision_note,
      ].join(' ').toLowerCase();
      return haystack.includes(q);
    });
    return oldestFirst ? [...rows].reverse() : rows;
  }, [applications, query, filter, oldestFirst]);

  const filteredTimeline = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = !q ? timeline : timeline.filter((item) =>
      [item.account_id, item.applicant_name, item.summary, item.actor, item.action, item.status]
        .join(' ').toLowerCase().includes(q)
    );
    return oldestFirst ? [...items].reverse() : items;
  }, [timeline, query, oldestFirst]);

  const approvalRate = counts.total ? Math.round((counts.approved / counts.total) * 100) : 0;
  const pct = (value) => (counts.total ? (value / counts.total) * 100 : 0);

  const KPI_CARDS = [
    { label: 'Total Applications', value: counts.total || 0, accent: 'var(--emp)' },
    { label: 'Approved',           value: counts.approved || 0, accent: 'var(--ok)' },
    { label: 'Pending Review',     value: counts.pendingReview || 0, accent: 'var(--warn)' },
    { label: 'Action / Rejected',  value: (counts.actionRequired || 0) + (counts.rejected || 0), accent: 'var(--bad)' },
  ];

  return (
    <div className="app-main">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--emp)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>
            Employee Operations
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 900 }}>Dashboard &amp; Full History</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-ghost" onClick={load} disabled={loading}>
            {loading ? 'Refreshing…' : 'Refresh'}
          </button>
          <Link to="/customer" className="btn btn-primary">+ New Customer KYC</Link>
        </div>
      </div>

      {error && (
        <div className="card card-p" style={{ background: 'var(--bad-bg)', borderColor: '#fecdd3', color: 'var(--bad)', fontWeight: 600, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* KPI Stat Cards */}
      <div className="stat-grid" style={{ marginBottom: 16 }}>
        {KPI_CARDS.map(({ label, value, accent }) => (
          <div className="stat-card" key={label} style={{ '--accent': accent }}>
            <b>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Insight Bar */}
      <div className="insight-bar">
        <div style={{ flex: 1, minWidth: 220 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
            <strong>Verification Outcomes</strong>
            <span className="muted">{approvalRate}% approved across all onboarding history</span>
          </div>
          <div className="progress-bar" role="img" aria-label="Application outcome breakdown">
            <i style={{ width: `${pct(counts.approved || 0)}%`, background: 'var(--ok)' }} />
            <i style={{ width: `${pct(counts.pendingReview || 0)}%`, background: 'var(--warn)' }} />
            <i style={{ width: `${pct((counts.actionRequired || 0) + (counts.rejected || 0))}%`, background: 'var(--bad)' }} />
            <i style={{ width: `${pct(counts.draft || 0)}%`, background: 'var(--line)' }} />
          </div>
        </div>
        {(counts.pendingReview || 0) > 0 && (
          <button
            type="button"
            className="attn-btn"
            onClick={() => { setView('applications'); setFilter('PENDING_REVIEW'); }}
          >
            <b style={{ fontSize: 18, marginRight: 6 }}>{counts.pendingReview}</b>
            waiting for decision. <u>Review now</u>
          </button>
        )}
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="seg-tabs">
          <button type="button" className={view === 'applications' ? 'seg-on' : ''} onClick={() => setView('applications')}>
            Applications <span>{applications.length}</span>
          </button>
          <button type="button" className={view === 'timeline' ? 'seg-on' : ''} onClick={() => setView('timeline')}>
            Full Audit Log <span>{timeline.length}</span>
          </button>
        </div>
        <input
          className="search-box"
          type="search"
          placeholder="Search name, Account ID, PAN, or note…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Search application history"
        />
        <button type="button" className="chip" onClick={() => setOldestFirst((prev) => !prev)}>
          {oldestFirst ? 'Oldest first' : 'Newest first'}
        </button>
        {view === 'applications' && (
          <button type="button" className="chip" onClick={() => exportCsv(filteredApps)}>
            Export CSV
          </button>
        )}
      </div>

      {/* Status filter chips (applications view only) */}
      {view === 'applications' && (
        <div className="seg-tabs" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
          {FILTERS.map((item) => (
            <button
              type="button"
              key={item.key}
              className={filter === item.key ? 'seg-on' : ''}
              onClick={() => setFilter(item.key)}
            >
              {item.label} <span>{countForFilter(item.key)}</span>
            </button>
          ))}
        </div>
      )}

      {/* Table or Timeline */}
      {view === 'applications' ? (
        <div className="table-wrap">
          {filteredApps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔎</div>
              <h3>No applications match</h3>
              <p className="muted" style={{ margin: '6px 0 16px' }}>Try clearing your search or status filter.</p>
              <button type="button" className="btn btn-ghost" onClick={() => { setQuery(''); setFilter('ALL'); }}>
                Clear filters
              </button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Summary</th>
                  <th>Docs</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {filteredApps.map((app) => {
                  const name        = app.entered_data?.fullName || 'Unnamed Applicant';
                  const hasAi       = Boolean(app.field_results);
                  const manualEvent = (app.review_history || []).some((e) => String(e.action || '').startsWith('EMPLOYEE_'));
                  const summaryText = app.decision_note || app.field_results?.summary || 'Draft in progress';
                  const h           = hue(name);

                  return (
                    <tr
                      key={app.account_id}
                      className="row-click"
                      tabIndex={0}
                      onClick={() => navigate(`/employee/${app.account_id}`)}
                      onKeyDown={(event) => event.key === 'Enter' && navigate(`/employee/${app.account_id}`)}
                    >
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span style={{
                            width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                            background: `linear-gradient(135deg, hsl(${h} 85% 58%), hsl(${(h + 50) % 360} 85% 62%))`,
                            display: 'grid', placeItems: 'center',
                            color: '#fff', fontSize: 13, fontWeight: 800,
                          }}>
                            {initials(name)}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700 }}>{name}</div>
                            <div className="muted" style={{ fontSize: 12 }}>{app.account_id}</div>
                            <div style={{ display: 'flex', gap: 5, marginTop: 3, flexWrap: 'wrap' }}>
                              {hasAi && <span className="badge badge-blue" style={{ fontSize: 11 }}>Gemini AI</span>}
                              {manualEvent && <span className="badge badge-indigo" style={{ fontSize: 11 }}>Reviewed</span>}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 600, fontSize: 13.5 }}>{app.service_type}</td>
                      <td><StatusBadge status={app.status} /></td>
                      <td className="muted" style={{ maxWidth: 300, fontSize: 13.5 }}>{summaryText}</td>
                      <td style={{ fontWeight: 700 }}>{app.documents?.length || 0}</td>
                      <td className="muted" title={new Date(app.updated_at).toLocaleString()} style={{ whiteSpace: 'nowrap', fontSize: 13 }}>
                        {formatRelative(app.updated_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <HistoryTimeline events={filteredTimeline} showAccountLink />
      )}
    </div>
  );
}
