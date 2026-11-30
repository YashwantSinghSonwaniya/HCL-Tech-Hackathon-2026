import React from 'react';

const ICON = { pass: '✓', warn: '!', fail: '✕' };
const RANK = { pass: 0, warn: 1, fail: 2 };

export function worstCheckStatus(checks = []) {
  return checks.reduce((worst, item) => (
    (RANK[item.status] ?? 0) > (RANK[worst] ?? 0) ? item.status : worst
  ), 'pass');
}

export function Stepper({ steps, currentStep, onSelect, isUnlocked }) {
  return (
    <div className="stepper">
      {steps.map((label, index) => {
        const isDone   = index < currentStep;
        const isActive = index === currentStep;
        const unlocked = isUnlocked ? isUnlocked(index) : true;
        return (
          <button
            type="button"
            key={label}
            className={`step-item${isActive ? ' step-active' : ''}${isDone ? ' step-done' : ''}`}
            disabled={!unlocked}
            style={{
              cursor: unlocked ? 'pointer' : 'not-allowed',
              opacity: unlocked ? 1 : 0.5,
            }}
            onClick={() => {
              if (unlocked) onSelect?.(index);
            }}
          >
            <span className="step-num">{isDone ? '✓' : unlocked ? index + 1 : '🔒'}</span>
            <span style={{ fontSize: 13.5, fontWeight: 700 }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function StageCard({ stage }) {
  const worst = worstCheckStatus(stage.checks);
  const cls = worst === 'pass' ? 's-pass' : worst === 'warn' ? 's-warn' : 's-fail';
  return (
    <section className={`stage-card ${cls}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0 }}>{stage.stage}</h3>
        <small style={{ fontSize: 12, color: 'var(--mut)', fontWeight: 600 }}>
          {stage.checks.length} check{stage.checks.length === 1 ? '' : 's'}
        </small>
      </div>
      {stage.checks.map((check) => {
        const checkCls = check.status === 'pass' ? 'pass' : check.status === 'warn' ? 'warn' : 'fail';
        return (
          <div key={check.id} className={`check-row ${checkCls}`}>
            <span className="check-ico">{ICON[check.status] || '•'}</span>
            <div>
              <strong style={{ fontSize: 13.5 }}>{check.label}</strong>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--sub)', marginTop: 2 }}>{check.detail}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
