import { Image, imageProps } from '../Image/Image';
import { useState, type ReactNode } from 'react';
import { Icon } from '../../icons';
import { Button } from '../Button/Button';
import { t } from '../../lib/i18n';
import { sample, type Values } from './model';
import { Composite } from './Composite';
import './live.css';

export interface Props {
  id: string;
  part: string;
  values: Values;
  change?: (key: string, value: string) => void;
}
export const token = (name: string, fallback = 'transparent') => 'var(--' + name + ', ' + fallback + ')';
export const yes = (s?: string) => s?.toLowerCase() === 'true';

export function Live({ id, part, values: v, change }: Props) {
  const [local, update] = useState<Values>({});
  const [hover, over] = useState(false);
  const [choice, pick] = useState(0);
  const [closed, hide] = useState(false);
  const get = (k: string) => (!change && local[k] !== undefined ? local[k] : v[k]);
  const set = change ?? ((key, value) => update((old) => ({ ...old, [key]: value })));
  const flag = (key: string) => yes(get(key));
  const size = v.Size || 'md';
  const variant = (v.Variant || 'Default').replaceAll(' ', '').toLowerCase();
  const disabled = get('State') === 'Disabled';
  const state =
    hover && (!get('State') || get('State') === 'Default') ? 'hover' : (get('State') || 'default').toLowerCase();
  const label = v.Text ?? sample[id] ?? part;
  const show = v.Label === undefined || flag('Label');
  const icon = <Icon name={v['↳ 💠'] || v['↳ 💠 Component'] || 'star'} />;
  const items = (v.Items || v['Body / Body2 / Body3'] || t('All, Games, Offers', 'Усі, Ігри, Акції'))
    .split(',')
    .map((s) => s.trim());
  const reset = (
    <Button size="sm" onClick={() => hide(false)}>
      {t('Show', 'Показати')}
    </Button>
  );
  function draw(): ReactNode {
    switch (id) {
      case 'image': return <Image {...imageProps(part,v)}/>;
      case 'switch':
      case 'radio':
      case 'checkbox': {
        const checked = flag('Checked');
        const base = (suffix: string) => token(id + '-' + suffix);
        const color = (key: string) => base(key + '-' + state);
        const toggle = id === 'switch';
        return (
          <label
            className="wx-choice"
            style={{
              gap: base('gap'),
              color: disabled ? 'var(--tt-disabled)' : undefined,
              ...(part === 'Radio/Card'
                ? {
                    background: color('card-bg'),
                    borderRadius: base('card-border-radius'),
                    padding: base('card-padding-h'),
                    boxShadow: 'inset 0 0 0 1px ' + color('card-' + (checked ? 'checked-' : '') + 'br'),
                  }
                : {}),
            }}
          >
            <input
              type={id === 'radio' ? 'radio' : 'checkbox'}
              role={toggle ? 'switch' : undefined}
              aria-label={label}
              disabled={disabled}
              checked={checked}
              onChange={(e) => set('Checked', e.target.checked ? 'True' : 'False')}
            />
            <span
              style={{
                display: 'grid',
                placeItems: 'center',
                height: toggle ? 'calc(var(--switch-indicator-size) + 2 * var(--switch-padding))' : base('size'),
                width: toggle
                  ? 'calc(2 * var(--switch-indicator-size) + 2 * var(--switch-padding))'
                  : base('size'),
                borderRadius: base('border-radius'),
                background: color(checked ? 'checked-bg' : 'bg'),
                color: color('indicator'),
                boxShadow:
                  checked && state !== 'error'
                    ? 'none'
                    : 'inset 0 0 0 ' + base('border-width') + ' ' + color('br'),
              }}
            >
              {toggle ? (
                <i className="wx-knob" style={{ transform: checked ? 'translateX(50%)' : 'translateX(-50%)' }} />
              ) : (
                checked &&
                (id === 'radio' ? (
                  <i className="wx-dot" />
                ) : (
                  <svg width="16" height="16" viewBox="0 0 16 16">
                    <path d="M2 8l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="1.7" />
                  </svg>
                ))
              )}
            </span>
            {show && label}
          </label>
        );
      }
      case 'accordion': {
        const open = get('State') !== 'Closed';
        return (
          <div className="wx-accordion">
            <button aria-expanded={open} onClick={() => set('State', open ? 'Closed' : 'Opened')}>
              {flag('Image') && icon}
              <span style={{ font: flag('Heading') ? 'var(--heading-xs)' : 'var(--text-md-strong)' }}>
                {label}
              </span>
              {flag('Caption') && '+25%'}
              <span style={{ marginLeft: 'auto', transform: open ? 'rotate(180deg)' : '' }}>
                <Icon name="chevron-down" />
              </span>
            </button>
            {open && (
              <div>{v.Layout || t('Explore the available options.', 'Перегляньте доступні варіанти.')}</div>
            )}
          </div>
        );
      }
      case 'badge': {
        const counter = part.endsWith('Counter'),
          indicator = part.endsWith('Indicator');
        const h = token(
          indicator ? 'badge-indicator-size' : (counter ? 'badge-counter-size-' : 'badge-size-') + size,
        );
        const color = (counter ? 'badge-counter-' : 'badge-') + variant;
        return (
          <span
            className="wx-inline"
            style={{
              height: h,
              minWidth: h,
              borderRadius: v.Shape === 'Square' ? 'var(--checkbox-border-radius)' : 'var(--badge-border-radius)',
              background: token(indicator ? 'badge-indicator-bg-' + variant : color + '-bg'),
              color: token(color + '-color'),
              paddingInline: indicator
                ? 0
                : token((counter ? 'badge-counter-padding-h-' : 'badge-padding-h-') + size),
              font: counter ? 'var(--text-xs-strong)' : token('text-' + size + '-strong'),
            }}
          >
            {!indicator && (
              <>
                {(flag('Icon') || flag('Only Icon')) && icon}
                {show && !flag('Only Icon') && label}
                {flag('Counter') && ' 3'}
                {flag('Timer') && ' 12:45'}
              </>
            )}
          </span>
        );
      }
      case 'input': {
        const Field = part === 'TextArea' ? 'textarea' : 'input';
        return (
          <label className="wx-field">
            <span
              style={{
                boxShadow:
                  'inset 0 0 0 var(--input-border-width) ' + token('input-br-' + state, 'var(--input-br-default)'),
                background: token('input-bg-' + (disabled ? 'disabled' : 'default')),
              }}
            >
              {flag('Prefix') && icon}
              <span>
                {show && <small>{label}</small>}
                <Field
                  key={state === 'filled' ? 'filled' : 'plain'}
                  aria-label={label}
                  disabled={disabled}
                  defaultValue={state === 'filled' ? 'alex@example.com' : ''}
                  placeholder={flag('Placeholder') ? 'name@example.com' : ''}
                />
              </span>
              {flag('Chips') && <small>+2</small>}
              {flag('Suffix') && <Icon name="search" />}
            </span>
            {flag('Helper') && (
              <small style={{ color: token('input-helper-' + (state === 'error' ? 'error' : 'default')) }}>
                {state === 'error'
                  ? t('Check your email', 'Перевірте адресу')
                  : t('Enter your email', 'Введіть адресу')}
              </small>
            )}
          </label>
        );
      }
      case 'chip':
        return closed ? (
          reset
        ) : (
          <button
            className="wx-inline"
            disabled={disabled}
            aria-pressed={state === 'selected'}
            onClick={() =>
              flag('Close') ? hide(true) : set('State', state === 'selected' ? 'Default' : 'Selected')
            }
            style={{
              background: state === 'default' ? 'transparent' : token('chip-bg-' + state),
              color: token('chip-color-' + state),
              height: token('chip-size-' + size),
              paddingInline: token('chip-padding-h-' + size),
              borderRadius: 'var(--chip-border-radius)',
              boxShadow: 'inset 0 0 0 1px ' + token('chip-br-' + state),
            }}
          >
            {flag('⬅️ Icon') && icon}
            {flag('Object') && '●'}
            {show && label}
            {flag('Counter') && ' 5'}
            {flag('Timer') && ' 12:45'}
            {flag('Close') && <Icon name="close" />}
          </button>
        );
      case 'link':
        return (
          <a
            href="#components"
            style={{
              font: token('text-' + size + (flag('Strong') ? '-strong' : '')),
              color: token('link-' + variant + '-' + state),
            }}
          >
            {label}
          </a>
        );
      case 'list': {
        const List = flag('Ordered') ? 'ol' : 'ul';
        return (
          <List>
            {[label, ...items.slice(1)].map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </List>
        );
      }
      case 'navigator':
        return (
          <div className="wx-inline" style={{ gap: 'var(--navigator-gap)' }}>
            {Array.from({ length: 5 }, (_, i) => (
              <button
                key={i}
                aria-label={String(i + 1)}
                aria-pressed={choice === i}
                className="wx-nav-dot"
                onClick={() => pick(i)}
              />
            ))}
          </div>
        );
      case 'progress': {
        const pct = Number(v.Percent ?? 65);
        const fill = token('progress-indicator-' + variant, 'var(--progress-indicator-secondary)');
        if (part.endsWith('Circle'))
          return (
            <div
              className="wx-ring"
              style={{
                width: token('progress-circle-' + size),
                background:
                  'conic-gradient(var(--progress-indicator-secondary) ' + pct + '%, var(--progress-track) 0)',
              }}
            >
              <span>{show ? pct + '%' : v.Slot}</span>
            </div>
          );
        return (
          <div className="wx-progress" role="progressbar" aria-valuenow={pct}>
            {show && t('Progress', 'Прогрес')} {flag('Value') && pct + '%'}
            <div className="wx-inline">{repeatTrack(part.includes('Segmented') ? 5 : 1, pct, fill, size)}</div>
          </div>
        );
      }
      case 'spinner':
        return (
          <svg
            className="wx-spin"
            role="status"
            aria-label={t('Loading', 'Завантаження')}
            width={size}
            height={size}
            viewBox="0 0 24 24"
          >
            <path
              d="M12 22A10 10 0 0 1 4 6"
              fill="none"
              stroke="var(--spinner-thumb)"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'scrollbar':
        return (
          <div
            className="wx-scroll"
            style={{
              whiteSpace: flag('Horizontal') ? 'nowrap' : 'normal',
              scrollbarColor: token('scroll-fill-' + variant) + ' transparent',
            }}
          >
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} style={{ display: flag('Horizontal') ? 'inline' : 'block' }}>
                {i + 1}. {items.join(' · ')}　
              </span>
            ))}
          </div>
        );
      case 'status': {
        const style = v.Style === 'Text' ? 'default' : v.Style.toLowerCase();
        return (
          <span
            className="wx-inline"
            style={{
              height: token('status-size-' + size),
              paddingInline: token('status-padding-h-' + size),
              borderRadius: 'var(--status-border-radius)',
              background: token('status-' + variant + '-bg-' + style),
              color: token('status-' + variant + '-color-' + style),
              font: token('text-' + size + '-strong'),
            }}
          >
            {flag('Indicator') && '●'}
            {flag('Icon') && icon}
            {show && label}
          </span>
        );
      }
      case 'timer':
        return (
          <div
            className="wx-inline"
            style={{
              font: token('text-' + size + '-strong'),
              gap: 'var(--timer-gap)',
              color: flag('Highlighted') ? 'var(--tt-link)' : undefined,
            }}
          >
            {flag('Label') && t('Time', 'Час')}
            {(flag('Date') ? '18.12.2026' : label).split(':').map((x, i) => (
              <span
                key={i}
                style={{
                  background: flag('Background') ? 'var(--timer-bg)' : undefined,
                  paddingInline: 'var(--timer-padding-h)',
                  borderRadius: 'var(--timer-border-radius)',
                }}
              >
                {i && flag('Splitter') ? ': ' : ''}
                {x}
                {flag('Unit') && ['h', 'm', 's'][i]}
              </span>
            ))}
          </div>
        );
      case 'tooltip':
      case 'dropdown': {
        if (part === 'Dropdown/Item')
          return (
            <div className="wx-dropdown">
              <button
                aria-pressed={state === 'selected'}
                onClick={() => set('State', state === 'selected' ? 'Default' : 'Selected')}
              >
                {flag('⬅️ Icon / Icon ➡️') && icon} {v['↳ Container'] || label} {flag('Caption') && '+25%'}
              </button>
            </div>
          );
        const tip = id === 'tooltip';
        const visible = flag('Show') || (hover && tip);
        const pos = v.Position || 'Bottom';
        const align = pos.endsWith('Left') ? 'flex-start' : pos.endsWith('Right') ? 'flex-end' : 'center';
        return (
          <div
            className="wx-popup"
            style={{
              alignItems: align,
              flexDirection: pos.startsWith('Top')
                ? 'column-reverse'
                : pos.startsWith('Left')
                  ? 'row-reverse'
                  : pos.startsWith('Right')
                    ? 'row'
                    : 'column',
            }}
          >
            <Button size="sm" variant="secondary" arrow={!tip} onClick={() => set('Show', String(!flag('Show')))}>
              {v.Trigger || (tip ? 'Info' : label)}
            </Button>
            {visible &&
              (tip ? (
                <span role="tooltip" className="wx-tip">
                  {v.Layout || label}
                  {flag('Arrow') && ' ▾'}
                </span>
              ) : (
                <div className="wx-dropdown">
                  {flag('Header [sticky]') && <strong>{label}</strong>}
                  {items.map((s, i) => (
                    <button key={i} aria-pressed={choice === i} onClick={() => pick(i)}>
                      {s}
                    </button>
                  ))}
                </div>
              ))}
          </div>
        );
      }
      case 'menu':
      case 'segmented':
      case 'navigation':
      case 'tabs':
      case 'tabbar':
        return (
          <div
            className={'wx-options wx-' + id}
            data-variant={part.endsWith('/Navigation') ? 'navigation' : variant}
          >
            {(part.includes('/Item') || part.includes('/Subitem') ? [items[0]] : items).map((s, i) => (
              <button
                key={i}
                disabled={disabled}
                aria-pressed={
                  v.Active !== undefined
                    ? flag('Active')
                    : v.State !== undefined
                      ? ['selected', 'active', 'open'].includes(state)
                      : choice === i
                }
                onClick={() => {
                  if (v.Active !== undefined) set('Active', flag('Active') ? 'False' : 'True');
                  else if (v.State !== undefined) set('State', state === 'selected' ? 'Default' : 'Selected');
                  else pick(i);
                }}
              >
                {(flag('Icon') || flag('⬅️ Icon / Icon ➡️') || flag('⬅️ Icon') || id === 'tabbar') && (
                  <Icon name={['home', 'star', 'gift'][i % 3]} />
                )}
                {show && s}
                {flag('Counter') && ' 3'}
                {flag('Badge') && ' ●'}
                {flag('Icon ➡️') && ' ›'}
              </button>
            ))}
          </div>
        );
      default:
        return <Composite {...{ id, part, values: v, change: set }} />;
    }
  }
  return (
    <div className="wx-live" onMouseEnter={() => over(true)} onMouseLeave={() => over(false)}>
      {draw()}
    </div>
  );
}

function repeatTrack(count: number, pct: number, fill: string, size: string) {
  return Array.from({ length: count }, (_, i) => (
    <span
      key={i}
      style={{
        flex: 1,
        height: token('progress-height-' + size),
        background: 'var(--progress-track)',
        borderRadius: 'var(--progress-border-radius)',
        overflow: 'hidden',
      }}
    >
      <span
        style={{
          display: 'block',
          height: '100%',
          background: fill,
          width: Math.max(0, Math.min(100, pct * count - i * 100)) + '%',
        }}
      />
    </span>
  ));
}
