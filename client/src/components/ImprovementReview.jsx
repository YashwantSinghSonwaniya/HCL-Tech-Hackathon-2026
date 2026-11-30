import React from 'react';

const PRIORITY_BADGE = {
  HIGH: 'badge badge-red',
  MEDIUM: 'badge badge-yellow',
  LOW: 'badge badge-green',
};

const PRIORITY_LABEL = {
  HIGH: 'Action Required',
  MEDIUM: 'Attention Needed',
  LOW: 'Verified / OK',
};

export default function ImprovementReview({
  improvements = [],
  onEditDetails,
  onManageDocuments,
  isEmployeeView = false,
}) {
  if (!improvements || improvements.length === 0) return null;

  const hasIssues = improvements.some((item) => item.priority === 'HIGH' || item.priority === 'MEDIUM');

  return (
    <section className="card card-p" style={{
      border: hasIssues ? '2px solid #fecaca' : '2px solid #bbf7d0',
      background: hasIssues ? '#fffbfb' : '#f0fdf4',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 22 }}>{hasIssues ? '📋' : '🎉'}</span>
          <div>
            <h3 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>
              {hasIssues ? 'Actionable Review: Where to Improve' : 'Application Review: All Clear'}
            </h3>
            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
              {hasIssues
                ? 'Review the specific items below to align your application with banking KYC requirements.'
                : 'Every field matches the uploaded documents. No corrections are required.'}
            </p>
          </div>
        </div>
        <span className={hasIssues ? 'badge badge-red' : 'badge badge-green'}>
          {hasIssues ? `${improvements.filter((i) => i.priority === 'HIGH').length} Required Fix(es)` : 'Compliant'}
        </span>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        {improvements.map((item, index) => {
          const isHigh = item.priority === 'HIGH';
          const isMed = item.priority === 'MEDIUM';

          return (
            <div
              key={item.id || index}
              style={{
                background: '#fff',
                border: `1.5px solid ${isHigh ? '#fecdd3' : isMed ? '#fde68a' : '#bbf7d0'}`,
                borderRadius: 12,
                padding: '14px 16px',
                display: 'grid',
                gap: 8,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: isHigh ? 'var(--bad)' : isMed ? 'var(--warn)' : 'var(--ok)',
                    display: 'inline-block',
                  }} />
                  <strong style={{ fontSize: 14, color: 'var(--ink)' }}>{item.issue}</strong>
                </div>
                <span className={PRIORITY_BADGE[item.priority] || 'badge badge-gray'}>
                  {PRIORITY_LABEL[item.priority] || item.priority}
                </span>
              </div>

              <div style={{
                background: 'var(--bg)',
                padding: '10px 12px',
                borderRadius: 8,
                fontSize: 13,
                color: 'var(--sub)',
                lineHeight: 1.55,
              }}>
                <b style={{ color: 'var(--ink)', marginRight: 6 }}>💡 How to improve:</b>
                {item.howToImprove}
              </div>

              {!isEmployeeView && item.action !== 'NONE' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 4 }}>
                  {item.action === 'EDIT_DETAILS' && onEditDetails && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={onEditDetails}
                      style={{ fontSize: 12.5, padding: '5px 12px' }}
                    >
                      ✏️ Edit Customer Details →
                    </button>
                  )}
                  {item.action === 'REUPLOAD_DOC' && onManageDocuments && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={onManageDocuments}
                      style={{ fontSize: 12.5, padding: '5px 12px' }}
                    >
                      📄 Replace / Upload Document →
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
