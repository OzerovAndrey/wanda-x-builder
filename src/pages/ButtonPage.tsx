import { useState } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '../components/Button/Button';
import { IconPicker } from '../components/IconPicker/IconPicker';
import { Icon } from '../icons';
import { BRANDS, tokensOf } from '../lib/tokens';
import { Canvas, Section, TokenTable } from './parts';
import { t } from '../lib/i18n';

const VARIANTS: { id: ButtonVariant; use: [string, string] }[] = [
  { id: 'accent', use: ['Main action (CTA). One per block.', 'Головна дія (CTA). Одна на блок.'] },
  { id: 'primary', use: ['Secondary important action.', 'Вторинна важлива дія.'] },
  { id: 'secondary', use: ['Neutral action.', 'Нейтральна дія.'] },
  { id: 'text', use: ['Tertiary action without background.', 'Третинна дія без фону.'] },
  { id: 'link', use: ['Link-like action in the accent colour.', 'Дія-посилання, акцентний колір.'] },
  { id: 'static', use: ['On images and banners (white background).', 'На зображеннях і банерах (білий фон).'] },
];
const TABS = (): string[] => [t('Variants & states', 'Варіанти і стани'), t('Sizes', 'Розміри'), t('Brands', 'Бренди'), t('Properties', 'Властивості'), t('Usage', 'Використання'), t('Tokens', 'Токени')];
const SIZES: ButtonSize[] = ['sm', 'md', 'lg'];
const STATES = ['default', 'hover', 'active', 'disabled'] as const;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

type State = (typeof STATES)[number];
/** Sandbox config mirrors the Figma component properties, in Figma's order. */
interface Cfg {
  variant: ButtonVariant;
  size: ButtonSize;
  state: State;
  iconOnly: boolean;
  start: boolean;
  startIcon: string;
  showLabel: boolean;
  label: string;
  end: boolean;
  endIcon: string;
  arrow: boolean;
  showBadge: boolean;
  badge: number;
}

function code(c: Cfg) {
  const p: string[] = [];
  if (c.variant !== 'accent') p.push(`variant="${c.variant}"`);
  if (c.size !== 'md') p.push(`size="${c.size}"`);
  const startName = c.startIcon || 'plus';
  if (c.iconOnly) p.push('iconOnly', `aria-label="${c.label}"`);
  if (!c.iconOnly && c.start) p.push(`startIcon={<Icon name="${startName}" />}`);
  if (!c.iconOnly && c.end) p.push(`endIcon={<Icon name="${c.endIcon || 'plus'}" />}`);
  if (c.arrow && !c.iconOnly) p.push('arrow');
  if (c.showBadge && c.badge) p.push(`badge={${c.badge}}`);
  if (c.state === 'disabled') p.push('disabled');
  const inner = c.iconOnly ? `<Icon name="${startName}" />` : c.showLabel ? c.label : '';
  return `<Button${p.length ? ' ' + p.join(' ') : ''}>${inner}</Button>`;
}

/** Figma-style boolean property: label on the left, switch on the right. */
function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="tgl">
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

/** Sandbox state lives outside the component so switching brand, theme or language
 *  (which remounts the page to re-read token values) keeps the user's settings. */
const kept: { c: Cfg; info: boolean; tab: number } = {
  c: { variant: 'accent', size: 'md', state: 'default', iconOnly: false, start: false, startIcon: 'plus', showLabel: true, label: 'Deposit', end: false, endIcon: 'plus', arrow: false, showBadge: false, badge: 5 },
  info: false,
  tab: 0,
};

export function ButtonPage() {
  const [c, setCState] = useState<Cfg>(() => kept.c);
  const [info, setInfoState] = useState(() => kept.info);
  const [tab, setTabState] = useState(() => kept.tab);
  const setC = (f: (o: Cfg) => Cfg) => setCState((o) => (kept.c = f(o)));
  const setInfo = (v: boolean) => setInfoState((kept.info = v));
  const setTab = (v: number) => setTabState((kept.tab = v));
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setC((o) => ({ ...o, [k]: v }));
  const ico = (n: string) => (n ? <Icon name={n} /> : undefined);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs">{t('Components · Atom', 'Компоненти · Atom')}</div>
          <h1>Button</h1>
        </div>
        <button className="info-btn" onClick={() => setInfo(true)}>
          <span aria-hidden>ⓘ</span> {t('Component info', 'Інформація про компонент')}
        </button>
      </div>

      <section className="sec">
        <div className="play">
          <Canvas className="play__stage">
            <Button
              variant={c.variant}
              size={c.size}
              data-state={c.state === 'hover' || c.state === 'active' ? c.state : undefined}
              disabled={c.state === 'disabled'}
              iconOnly={c.iconOnly}
              aria-label={c.iconOnly || !c.showLabel ? c.label : undefined}
              startIcon={c.start ? ico(c.startIcon || 'plus') : undefined}
              endIcon={c.end ? ico(c.endIcon || 'plus') : undefined}
              arrow={c.arrow}
              badge={c.showBadge ? c.badge : 0}
            >
              {c.iconOnly ? ico(c.startIcon || 'plus') : c.showLabel ? c.label : null}
            </Button>
          </Canvas>
          <form className="play__controls" onSubmit={(e) => e.preventDefault()}>
            <label>
              Variant
              <select value={c.variant} onChange={(e) => set('variant', e.target.value as ButtonVariant)}>
                {VARIANTS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {cap(v.id)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Size
              <select value={c.size} onChange={(e) => set('size', e.target.value as ButtonSize)}>
                {SIZES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              State
              <select value={c.state} onChange={(e) => set('state', e.target.value as State)}>
                {STATES.map((s) => (
                  <option key={s} value={s}>
                    {cap(s)}
                  </option>
                ))}
              </select>
            </label>
            <Toggle label="Only Icon" on={c.iconOnly} onChange={(v) => set('iconOnly', v)} />
            <Toggle label="⬅️ Icon" on={c.start} onChange={(v) => set('start', v)} />
            {(c.start || c.iconOnly) && <IconPicker label="⬅️ Icon" allowNone={false} value={c.startIcon} onChange={(v) => set('startIcon', v)} />}
            <Toggle label="Label" on={c.showLabel} onChange={(v) => set('showLabel', v)} />
            {c.showLabel && <input aria-label="Label" value={c.label} onChange={(e) => set('label', e.target.value)} />}
            <Toggle label="Icon ➡️" on={c.end} onChange={(v) => set('end', v)} />
            {c.end && <IconPicker label="Icon ➡️" allowNone={false} value={c.endIcon} onChange={(v) => set('endIcon', v)} />}
            <Toggle label="Arrow" on={c.arrow} onChange={(v) => set('arrow', v)} />
            <Toggle label="Badge" on={c.showBadge} onChange={(v) => set('showBadge', v)} />
            {c.showBadge && <input aria-label="Badge" type="number" min={0} max={999} value={c.badge} onChange={(e) => set('badge', Number(e.target.value) || 0)} />}
          </form>
        </div>
        <pre className="code">{code(c)}</pre>
      </section>

      {info && (
        <div className="drawer" role="dialog" aria-modal="true" aria-label={t('Button info', 'Інформація про Button')} onKeyDown={(e) => e.key === 'Escape' && setInfo(false)}>
          <div className="drawer__backdrop" onClick={() => setInfo(false)} />
          <div className="drawer__panel">
            <div className="drawer__head">
              <h2>Button</h2>
              <button className="icon-btn" onClick={() => setInfo(false)} aria-label={t('Close', 'Закрити')} autoFocus>
                ✕
              </button>
            </div>
            <div className="tabs" role="tablist">
              {TABS().map((t, i) => (
                <button key={t} role="tab" aria-selected={tab === i} className={tab === i ? 'is-on' : ''} onClick={() => setTab(i)}>
                  {t}
                </button>
              ))}
            </div>
            <div className="drawer__body">
              {tab === 0 && (
                <>
                <Section title={t('Variants × states', 'Варіанти × стани')} hint={t('Hover and Active are forced here. On a live button they are regular CSS states: hover or press it.', 'Hover і Active тут показані примусово. У живій кнопці це звичайні CSS-стани: наведіть або натисніть.')}>
                  <Canvas className="matrix-wrap">
                    <table className="matrix">
                      <thead>
                        <tr>
                          <th />
                          {STATES.map((s) => (
                            <th key={s}>{cap(s)}</th>
                          ))}
                          <th>Only Icon</th>
                        </tr>
                      </thead>
                      <tbody>
                        {VARIANTS.map((v) => (
                          <tr key={v.id}>
                            <th>{cap(v.id)}</th>
                            {STATES.map((s) => (
                              <td key={s}>
                                <Button variant={v.id} data-state={s === 'disabled' ? undefined : s} disabled={s === 'disabled'} tabIndex={-1}>
                                  Label
                                </Button>
                              </td>
                            ))}
                            <td>
                              <Button variant={v.id} iconOnly aria-label="Add" tabIndex={-1}>
                                <Icon name="plus" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Canvas>
                </Section>

                </>
              )}
              {tab === 1 && (
                <>
                <Section title={t('Sizes', 'Розміри')}>
                  <Canvas className="canvas--pad row">
                    {SIZES.map((s) => (
                      <Button key={s} size={s} startIcon={<Icon name="plus" />}>
                        Size {s}
                      </Button>
                    ))}
                    {SIZES.map((s) => (
                      <Button key={'i' + s} size={s} iconOnly aria-label="Add">
                        <Icon name="plus" />
                      </Button>
                    ))}
                  </Canvas>
                </Section>

                </>
              )}
              {tab === 2 && (
                <>
                <Section title={t('All brands side by side', 'Усі бренди поруч')} hint={t('Same code, different tokens.', 'Той самий код, різні токени.')}>
                  <div className="brands">
                    {BRANDS.map((b) =>
                      (['default', 'inverse'] as const).map((t) => (
                        <Canvas key={b.id + t} className="canvas--pad brand-card" data-brand={b.id} data-theme={t}>
                          <div className="brand-card__title">
                            {b.code} · {b.name} · <span>{t}</span>
                          </div>
                          <div className="row">
                            {VARIANTS.map((v) => (
                              <Button key={v.id} variant={v.id} size="sm">
                                {cap(v.id)}
                              </Button>
                            ))}
                          </div>
                        </Canvas>
                      )),
                    )}
                  </div>
                </Section>

                </>
              )}
              {tab === 3 && (
                <>
                <Section title={t('Properties (Figma → code)', 'Властивості (Figma → код)')}>
                  <table className="ttable">
                    <thead>
                      <tr>
                        <th>Figma</th>
                        <th>{t('Prop', 'Пропс')}</th>
                        <th>{t('Values', 'Значення')}</th>
                        <th>{t('Default', 'За замовч.')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr><td>Variant</td><td><code>variant</code></td><td>accent · primary · secondary · text · link · static</td><td>accent</td></tr>
                      <tr><td>Size</td><td><code>size</code></td><td>sm · md · lg</td><td>md</td></tr>
                      <tr><td>State</td><td>CSS</td><td>:hover · :active · <code>disabled</code></td><td>—</td></tr>
                      <tr><td>Only Icon</td><td><code>iconOnly</code></td><td>{t('boolean, icon in children + aria-label', 'boolean, іконка в children + aria-label')}</td><td>false</td></tr>
                      <tr><td>⬅️ Icon + ↳ 💠</td><td><code>startIcon</code></td><td>ReactNode</td><td>—</td></tr>
                      <tr><td>Icon ➡️</td><td><code>endIcon</code></td><td>ReactNode</td><td>—</td></tr>
                      <tr><td>Arrow</td><td><code>arrow</code></td><td>{t('boolean (chevron-down for menus)', 'boolean (chevron-down для меню)')}</td><td>false</td></tr>
                      <tr><td>Badge</td><td><code>badge</code></td><td>{t('number, 0 is hidden, >99 → 99+', 'number, 0 не показується, >99 → 99+')}</td><td>—</td></tr>
                      <tr><td>Label</td><td><code>children</code></td><td>{t('action text', 'текст дії')}</td><td>—</td></tr>
                    </tbody>
                  </table>
                </Section>

                </>
              )}
              {tab === 4 && (
                <>
                <Section title={t('When to use what', 'Коли що використовувати')}>
                  <table className="ttable">
                    <tbody>
                      {VARIANTS.map((v) => (
                        <tr key={v.id}>
                          <td style={{ width: 160 }}>
                            <Canvas className="mini">
                              <Button variant={v.id} size="sm">
                                {cap(v.id)}
                              </Button>
                            </Canvas>
                          </td>
                          <td>{t(...v.use)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <ul className="list">
                    <li>{t('One Accent CTA per block.', 'Один Accent CTA на блок.')}</li>
                    <li>{t('The label describes the action: “Deposit”, “Play now”, “Claim bonus”. Not “Submit” or “OK”.', 'Текст кнопки описує дію: «Deposit», «Play now», «Claim bonus». Не «Submit» і не «OK».')}</li>
                    <li>{t('Never show a badge with zero.', 'Бейдж з нулем не показуємо.')}</li>
                    <li>{t('An icon-only button always gets an aria-label.', 'Кнопку з однією іконкою завжди підписуємо через aria-label.')}</li>
                    <li>{t('Used in: Header, Modal, Empty, Notification, cards, banners, Quick pay, Datepicker.', 'Де живе: Header, Modal, Empty, Notification, картки, банери, Quick pay, Datepicker.')}</li>
                  </ul>
                </Section>

                </>
              )}
              {tab === 5 && (
                <>
                <Section
                  title={t('btn/* tokens', 'Токени btn/*')}
                  hint={
                    <>
                      {t('Values for the current brand and theme. “via deprecated” marks a live token whose value still points to override.* or core.* (e.g. button radius and Static background). This is debt in GitLab; the component itself never references deprecated tokens.', 'Значення для поточного бренду й теми. «via deprecated» означає, що живий токен досі посилається на override.* або core.* (наприклад, радіус кнопки і фон Static). Це борг у GitLab, сам компонент на deprecated не посилається.')}
                    </>
                  }
                >
                  <TokenTable tokens={tokensOf('btn')} />
                </Section>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
