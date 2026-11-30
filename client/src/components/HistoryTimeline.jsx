import React from 'react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';

function formatActor(actor) {
  if (actor === 'gemini_ai') return 'Gemini AI';
  if (actor === 'customer')  return 'Customer';
  return actor || 'System';
}

function dotColor(actor) {
  if (actor === 'gemini_ai') return 'var(--cust)';
  if (actor === 'customer')  return 'var(--ok)';
  return 'var(--emp)';
}

export default function HistoryTimeline({ events = [], showAccountLink = false }) {
  if (!events.length) {
    return (
      <div className="card card-p" style={{ textAlign: 'center', color: 'var(--mut)', padding: 32 }}>
        No history events recorded yet.
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      {events.map((event, index) => (
        <div
          key={event.id || `${event.at}-${index}`}
          className="timeline-row"
        >
          <div
            className="timeline-dot"
            style={{ background: dotColor(event.actor) }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: 14 }}>{event.summary}</strong>
              {event.status && <StatusBadge status={event.status} />}
            </div>
            <div className="muted" style={{ fontSize: 12.5, marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <span>Actor: <b>{formatActor(event.actor)}</b></span>
              <span>•</span>
              <span title={new Date(event.at).toLocaleString()}>
                {new Date(event.at).toLocaleString()}
              </span>
              {showAccountLink && event.account_id && (
                <>
                  <span>•</span>
                  <Link to={`/employee/${event.account_id}`} style={{ fontWeight: 700 }}>
                    {event.applicant_name} ({event.account_id}) →
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
