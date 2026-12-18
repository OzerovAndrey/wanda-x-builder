import { useState } from 'react';
import { Icon } from '../../icons';
import { Button } from '../Button/Button';
import { t } from '../../lib/i18n';
import { sample } from './model';
import { yes, token, type Props } from './Live';

// Local demonstration data only. No account or payment requests.
export function Composite({ id, part, values: v, change }: Props) {
  const [active, select] = useState(id === 'datepicker' ? 14 : 0);
  const [closed, close] = useState(false);
  const [amount, setAmount] = useState('25');
  const flag = (key: string) => yes(v[key]);
  const title = v.Text ?? v.Title ?? sample[id] ?? part;
  const variantName = part.split('/').at(-1)?.trim();
  const extra = Object.entries(v).filter(
    ([k, val]) =>
      yes(val) &&
      [
        'Sale',
        'One click',
        'Show status',
        'Progress',
        'Bonus',
        'Prize',
        'Label',
        'Timer',
        'Description',
        'Subtitle / Discription / Labes',
      ].includes(k),
  );
  const labels = [t('Home', 'Головна'), t('Games', 'Ігри'), t('Offers', 'Акції')];
  const next = () => select((active + 1) % 3);
  const toggle = (key: string) => change?.(key, flag(key) ? 'False' : 'True');
  const more = t('More', 'Детальніше');
  const deposit = t('Deposit', 'Поповнити');
  const dismiss = (
    <button aria-label={t('Close', 'Закрити')} onClick={() => close(true)}>
      <Icon name="close" />
    </button>
  );
  const actions = (
    <div className="wx-inline">
      <Button size="sm" onClick={() => close(true)}>
        OK
      </Button>
    </div>
  );
  const art = (
    <div className="wx-art" style={{ background: token('card-special-' + (active + 1) + '-fill') }}>
      <Icon name={['gift', 'star', 'heart'][active]} />
    </div>
  );
  const links = (
    <div className="wx-inline">
      {labels.map((l, i) => (
        <button key={i} aria-pressed={i === active} onClick={() => select(i)}>
          {l}
        </button>
      ))}
    </div>
  );
  const heading = (
    <div
      className="wx-between"
      style={{ font: v.Variant === 'Secondary' ? 'var(--heading-xs)' : 'var(--heading-sm)' }}
    >
      {flag('⬅️ Icon') && <Icon name="star" />}
      {title}
      {flag('Counter') && ' (12)'}
      {flag('Info') && ' ⓘ'}
      {flag('Amount') && ' € 25'}
      {flag('Filter') && <Icon name="search" />}
      {flag('All') && (
        <Button variant="secondary" size="sm" onClick={next}>
          {t('All', 'Усі')}
        </Button>
      )}
      {flag('Arrows') && (
        <span>
          <button onClick={() => select((active + 2) % 3)}>‹</button> <button onClick={next}>›</button>
        </span>
      )}
    </div>
  );
  const login = flag('Authorized') ? '€ 250' : t('Log in', 'Увійти');
  const top = (
    <div className="wx-between" style={{ background: 'var(--header-bg)', padding: '1em' }}>
      <strong>{id === 'header' ? title : 'Wanda-X'}</strong>
      <Button size="sm" onClick={() => toggle('Authorized')}>
        {login}
      </Button>
    </div>
  );
  if (closed)
    return (
      <Button size="sm" onClick={() => close(false)}>
        {t('Show again', 'Показати знову')}
      </Button>
    );
  switch (id) {
    case 'empty':
      return (
        <div className="wx-empty" style={{ background: flag('Card') ? 'var(--empty-bg)' : undefined }}>
          {flag('Image') && <Icon name={v['↳ 💠'] || 'search'} />}
          {flag('Title') && <strong>{title}</strong>}
          {flag('Description') && <span>{t('Try another search', 'Спробуйте інший запит')}</span>}
          {flag('Button') && actions}
        </div>
      );
    case 'image':
    case 'thumb':
      return (
        <button
          className="wx-thumb"
          disabled={v.State === 'Unavailable'}
          onClick={next}
          style={{
            opacity: v.State === 'Unavailable' ? 0.45 : 1,
            filter: v.State === 'Hover' ? 'brightness(1.15)' : undefined,
          }}
        >
          {v.State !== 'Placeholder' && art}
          {flag('New') && 'NEW · '}
          {flag('Tournament') && '★ '}
          {flag('Slot') ? v['↳ Container'] || 'Slot' : title}
          {part.includes('Multi') && <Icon name="heart" />}
        </button>
      );
    case 'datepicker':
      return (
        <div className="wx-month">
          <strong>{t('June', 'Червень')} 2026</strong>
          <div>
            {t('M T W T F S S', 'Пн Вт Ср Чт Пт Сб Нд')
              .split(' ')
              .map((day, i) => (
                <small key={i}>{day}</small>
              ))}
            {v.Variant !== 'Week day' &&
              Array.from({ length: 30 }, (_, i) => (
                <button
                  key={i}
                  disabled={v.State === 'Disabled'}
                  aria-pressed={flag('Selected') && i === active}
                  onClick={() => {
                    select(i);
                    change?.('Selected', 'True');
                  }}
                >
                  {i + 1}
                </button>
              ))}
          </div>
        </div>
      );
    case 'quick-pay':
      return (
        <div className="wx-stack wx-pay">
          <strong>•••• 1234</strong>
          <div className="wx-inline">
            <span>€</span>
            <input
              type="number"
              aria-label="EUR"
              min="1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <Button
              size="sm"
              disabled={v.Variant === 'Processing'}
              onClick={() => change?.('Variant', +amount > 0 ? 'Success' : 'Error')}
            >
              {deposit}
            </Button>
          </div>
          <small role="status">
            {t('Demo only', 'Демо')} · {v.Variant}
          </small>
        </div>
      );
    case 'heading':
      return heading;
    case 'notification':
      return (
        <div className="wx-stack wx-notice" role="status">
          <div className="wx-between">
            <span style={{ color: token('tt-' + v.Variant?.toLowerCase(), 'currentColor') }}>●</span>
            <strong>{title}</strong>
            {flag('Close') && dismiss}
          </div>
          {flag('Description') && t('Your profile is up to date.', 'Ваш профіль оновлено.')}
          {flag('Actions') && actions}
        </div>
      );
    case 'modal':
      return (
        <div
          className="wx-stack wx-modal"
          style={{
            width: token('modal-size-' + v.Size, '22em'),
            textAlign: flag('Centered') ? 'center' : 'start',
          }}
        >
          {flag('Header') && (
            <div className="wx-between">
              <strong>{title}</strong>
              {flag('Closable') && dismiss}
            </div>
          )}
          {(flag('⬆️ Hero') || flag('⬆️ Banner / ⬅️ Banner')) && art}
          {v['💠 Body'] || t('Review your details before continuing.', 'Перевірте дані перед продовженням.')}
          {flag('Footer') && actions}
        </div>
      );
    case 'slider-and-banner':
      return (
        <div className="wx-stack wx-card" style={{ width: v.device === 'xs' ? '18em' : '30em' }}>
          {art}
          <div className="wx-between">
            <strong>{title}</strong>
            <button onClick={next}>{active + 1} / 3 ›</button>
          </div>
          {v.Discription}
        </div>
      );
    case 'table':
      if (part.endsWith('/Index'))
        return (
          <button
            onClick={() => toggle('Active')}
            style={{ color: flag('Active') ? 'var(--tt-link)' : undefined }}
          >
            01
          </button>
        );
      if (part.includes('Cell'))
        return (
          <div className="wx-card wx-between" style={{ padding: '1em' }}>
            <span>{variantName}</span>
            {flag('Status') ? '●' : '€ 250.00'}
          </div>
        );
      return (
        <table
          className="wx-table"
          style={{ background: v.Variant === 'Filled' ? 'var(--table-filled-fill)' : undefined }}
        >
          {flag('Show head') && (
            <thead>
              <tr>
                <th>#</th>
                <th>{t('Name', 'Ім’я')}</th>
                <th>
                  <button onClick={() => select(active ? 0 : 1)}>EUR {active ? '↑' : '↓'}</button>
                </th>
              </tr>
            </thead>
          )}
          <tbody>
            {(part.endsWith('/Row') ? ['Alex'] : active ? ['Alex', 'Mia', 'Leo'] : ['Leo', 'Mia', 'Alex']).map(
              (name, i) => (
                <tr key={name}>
                  <td>{i + 1}</td>
                  <td style={{ paddingBlock: token('table-row-padding-v-' + v.Size, '0.5em') }}>{name}</td>
                  <td>{(active ? i + 1 : 3 - i) * 25}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      );
    case 'account':
    case 'balance-details':
      if (part === 'Account/Balance')
        return (
          <div className="wx-stack wx-card">
            <button onClick={() => toggle('Open')}>€ 250.00 ⌄</button>
            {flag('Open') && <span>€ 200.00 + € 50.00</span>}
          </div>
        );
      if (part === 'Account/Notification')
        return (
          <div className="wx-stack wx-notice">
            {t('New message', 'Нове повідомлення')}
            {flag('Timer') && ' · 12:45'}
          </div>
        );
      if (part === 'Account/Loyalty program')
        return (
          <div className="wx-stack wx-card">
            VIP · 3<progress max="100" value="65" />
            {flag('Bonus') && '+ € 25'}
          </div>
        );
      return (
        <div className="wx-stack wx-card">
          <div className="wx-between">
            <Icon name="user" />
            <strong>{title}</strong>
            {dismiss}
          </div>
          {(id === 'account' || flag('Balance')) && <strong>€ 250.00</strong>}
          {id === 'account' && (v.Menu || links)}
          {flag('Withdraw') && (
            <Button size="sm" onClick={() => close(true)}>
              {t('Withdraw', 'Вивести')}
            </Button>
          )}
        </div>
      );
    case 'cards':
      return (
        <div
          className="wx-stack wx-card"
          style={{ outline: flag('Active') ? '1px solid var(--card-br-active)' : undefined }}
        >
          {(flag('Image/Bg') || v['Image/Bg'] === undefined) && art}
          <strong>{v.Title || v.Text || variantName}</strong>
          {v.Type && <span>{v.Type}</span>}
          {extra.map(([key]) => (
            <small key={key}>{key}</small>
          ))}
          {flag('Promocod') && <code>WANDA</code>}
          <Button size="sm" onClick={() => toggle('Active')}>
            {flag('Deposit') ? deposit : more}
          </Button>
        </div>
      );
    case 'footer':
      if (part.includes('banner'))
        return (
          <div className="wx-stack wx-card">
            {art}
            <strong>{variantName}</strong>
            {actions}
          </div>
        );
      return (
        <div
          className="wx-stack"
          style={{ background: 'var(--footer-bg)', color: 'var(--footer-color-primary)', padding: '1em' }}
        >
          {flag('Banner') && art}
          {links}
          <small>© Wanda-X</small>
        </div>
      );
    case 'header':
      if (part === 'Header/Balance')
        return (
          <Button size={v.Size === 'sm' ? 'sm' : 'md'} arrow onClick={next}>
            € {250 + active * 50}
          </Button>
        );
      if (part === 'Header/Welcome bonus')
        return (
          <Button size={v.Size === 'sm' ? 'sm' : 'md'} startIcon={<Icon name="gift" />}>
            {t('Welcome bonus', 'Вітальний бонус')}
          </Button>
        );
      return top;
    case 'layout':
      return (
        <div className="wx-stack" style={{ background: 'var(--layout-bg)' }}>
          {top}
          {v['Main Area'] || art}
          {flag('Footer') && <small>© Wanda-X</small>}
          {flag('TabBar') && links}
        </div>
      );
    case 'section':
      return (
        <div
          className="wx-stack"
          style={{
            background: flag('Back') ? 'var(--section-fill-primary)' : undefined,
            padding: token(v.Breakpoint === 'xl' ? 'section-padding-v-lg' : 'section-padding-v-xs'),
          }}
        >
          {heading}
          {v.Layout || art}
        </div>
      );
    case 'sidebar':
      if (part.includes('banner') || part.includes('Banner'))
        return (
          <button className="wx-thumb" onClick={() => toggle('Collapsed')}>
            {art}
            {!flag('Collapsed') && title}
          </button>
        );
      return (
        <div
          className="wx-stack"
          style={{
            width: flag('Collapsed') ? '4em' : '16em',
            background: 'var(--sidebar-bg)',
            color: 'var(--sidebar-color)',
            padding: '1em',
          }}
        >
          <button aria-label={t('Menu', 'Меню')} onClick={() => toggle('Collapsed')}>
            ☰
          </button>
          {!flag('Collapsed') && art}
          {(v.Menu ? v.Menu.split(',') : labels).map((l, i) => (
            <button key={l} aria-label={l} aria-pressed={active === i} onClick={() => select(i)}>
              <Icon name={['home', 'star', 'gift'][i % 3]} />
              {!flag('Collapsed') && ' ' + l}
            </button>
          ))}
          {!flag('Collapsed') && <button onClick={() => toggle('Authorized')}>{login}</button>}
        </div>
      );
    default:
      return null;
  }
}
