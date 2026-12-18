import { useId } from 'react';
import type { Values } from '../Live/model';
import './progress.css';

export function Progress({ part, v }: { part: string; v: Values }) {
  const gradient = useId();
  const primary = v.Variant === 'Primary';
  const size = v.Size === 'sm' ? 'sm' : 'md';
  const pct = Math.max(
    0,
    Math.min(100, Number(v.Percent ?? (part.endsWith('Circle') ? 40 : 61))),
  );
  const aria = {
    role: 'progressbar',
    'aria-label': v.Caption || 'Progress',
    'aria-valuenow': pct,
  };
  if (part.endsWith('Circle')) {
    const d = size === 'sm' ? 36 : 48;
    const circle = { cx: d / 2, cy: d / 2, r: d / 2 - 1, fill: 'none' };
    return (
      <div
        className="wx-circle"
        style={{ width: 'var(--progress-circle-' + size + ')' }}
        {...aria}
      >
        <svg viewBox={'0 0 ' + d + ' ' + d}>
          <defs>
            <linearGradient id={gradient} x1="0%" x2="0%" y1="100%" y2="0%">
              <stop stopColor="var(--progress-indicator-primary-start)" />
              <stop
                offset="1"
                stopColor="var(--progress-indicator-primary-end)"
              />
            </linearGradient>
          </defs>
          <circle {...circle} stroke="var(--progress-track)" />
          <circle
            {...circle}
            stroke={
              primary
                ? 'url(#' + gradient + ')'
                : 'var(--progress-indicator-secondary)'
            }
            strokeWidth="2"
            strokeLinecap={pct ? 'round' : 'butt'}
            pathLength="100"
            strokeDasharray={pct + ' 100'}
            transform={'rotate(-90 ' + d / 2 + ' ' + d / 2 + ')'}
          />
        </svg>
        {v.Slot === 'true' ? (
          <b>{v.Initials ?? 'WX'}</b>
        ) : (
          v.Label === 'true' && (v.Percent === undefined ? '00%' : pct + '%')
        )}
      </div>
    );
  }
  const fill = primary
    ? 'var(--progress-indicator-primary)'
    : 'var(--progress-indicator-secondary)';
  const bar = {
    height: 'var(--progress-height-' + size + ')',
    borderRadius: 'var(--progress-border-radius)',
    background: 'var(--progress-track)',
  };
  if (part.endsWith('/Item'))
    return (
      <span
        style={{
          ...bar,
          width: 'var(--progress-segmented-min-width-' + size + ')',
          background: v.Variant === 'Track' ? bar.background : fill,
        }}
      />
    );
  if (part.endsWith('Segmented')) {
    const items = (v.Items || 'Primary, Track').split(',').slice(0, 20);
    return (
      <div style={{ display: 'flex', gap: 'var(--progress-step-gap)' }}>
        {items.map((item, i) => (
          <span
            key={i}
            style={{
              ...bar,
              width:
                v.Inline === 'True'
                  ? 'var(--progress-segmented-min-width-md)'
                  : '18px',
              background: /^primary$/i.test(item.trim())
                ? 'var(--progress-indicator-primary)'
                : /^secondary$/i.test(item.trim())
                  ? 'var(--progress-indicator-secondary)'
                  : bar.background,
            }}
          />
        ))}
      </div>
    );
  }
  return (
    <div
      className="wx-progress"
      style={{
        font: size === 'sm' ? 'var(--text-xs-strong)' : 'var(--text-md-strong)',
      }}
      {...aria}
    >
      {v.Label === 'true' && <span>{v.Caption ?? 'Label'}</span>}
      <span style={{ ...bar, flex: 1 }}>
        <span
          style={{
            ...bar,
            display: 'block',
            width:
              v.Percent === undefined ? 'max(0px, 100% - 48px)' : pct + '%',
            background: fill,
          }}
        />
      </span>
      {v.Value === 'true' && (
        <span>{v.Amount ?? (v.Percent === undefined ? '0/0' : pct + '%')}</span>
      )}
    </div>
  );
}
