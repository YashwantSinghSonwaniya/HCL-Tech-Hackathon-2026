import React from 'react';
import StatusBadge from './StatusBadge.jsx';

export default function ComparisonTable({ fields = [] }) {
  if (!fields.length) {
    return (
      <div className="card card-p muted" style={{ textAlign: 'center', padding: 32 }}>
        No field-level Gemini comparison has been run for this application yet.
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Field</th>
            <th>Customer Entered</th>
            <th>Gemini Extracted</th>
            <th>Source Doc</th>
            <th>Result</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((item) => (
            <tr key={item.field}>
              <td>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{item.label}</div>
                {item.detail && (
                  <div className="muted" style={{ fontSize: 12 }}>{item.detail}</div>
                )}
              </td>
              <td style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13 }}>
                {item.enteredValue || <span className="muted">—</span>}
              </td>
              <td style={{ fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13 }}>
                {item.extractedValue || <span className="muted">—</span>}
              </td>
              <td className="muted" style={{ fontSize: 13 }}>{item.sourceDocument || '—'}</td>
              <td>
                <StatusBadge status={item.status} />
                {typeof item.similarity === 'number' && (
                  <div className="muted" style={{ fontSize: 11.5, marginTop: 4 }}>
                    {item.similarity}% match
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
