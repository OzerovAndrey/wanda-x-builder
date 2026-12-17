import { t } from '../lib/i18n';
import { useLayoutEffect, useState, type ReactNode } from 'react';
import { prettyRef, readVar, type TokenInfo } from '../lib/tokens';

/** A surface painted with the active brand/theme (layout bg + primary text). */
export function Canvas({ children, className = '', ...rest }: { children: ReactNode; className?: string } & Record<string, unknown>) {
  return (
    <div className={`canvas ${className}`} {...rest}>
      {children}
    </div>
  );
}

export function Section({ title, hint, children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="sec">
      <h2>{title}</h2>
      {hint && <p className="sec__hint">{hint}</p>}
      {children}
    </section>
  );
}

/** Resolves token values after mount (they depend on data-brand/data-theme). */
export function useValues(tokens: TokenInfo[]) {
  const [vals, setVals] = useState<Record<string, string>>({});
  const key = tokens.map((t) => t.name).join('|');
  useLayoutEffect(() => {
    setVals(Object.fromEntries(key.split('|').map((n) => [n, readVar(n)])));
  }, [key]);
  return vals;
}

export function DeprecatedNote() {
  return (
    <span className="tag tag--warn" title={t('Live token whose value still points to deprecated core.* / override.*', 'Токен живий, але його значення досі посилається на deprecated core.* / override.*')}>
      via deprecated
    </span>
  );
}

export function Swatches({ tokens }: { tokens: TokenInfo[] }) {
  const vals = useValues(tokens);
  return (
    <div className="swatches">
      {tokens.map((t) => (
        <div className="swatch" key={t.name}>
          <div className="swatch__chip" style={{ background: `var(--${t.name})` }} />
          <div className="swatch__meta">
            <code className="swatch__name">{t.path}</code>
            <span className="swatch__val">{vals[t.name]}</span>
            {t.ref && <span className="swatch__ref">→ {prettyRef(t.ref)}</span>}
            {t.viaDeprecated && <DeprecatedNote />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function TokenTable({ tokens }: { tokens: TokenInfo[] }) {
  const vals = useValues(tokens);
  return (
    <div className="table-wrap">
      <table className="ttable">
        <thead>
          <tr>
            <th>{t('Token (Tokens Studio)', 'Токен (Tokens Studio)')}</th>
            <th>{t('CSS variable', 'CSS-змінна')}</th>
            <th>{t('Reference', 'Посилання')}</th>
            <th>{t('Current value', 'Значення зараз')}</th>
          </tr>
        </thead>
        <tbody>
          {tokens.map((t) => (
            <tr key={t.name}>
              <td>
                <code>{t.path}</code> {t.viaDeprecated && <DeprecatedNote />}
              </td>
              <td>
                <code>--{t.name}</code>
              </td>
              <td className="muted">{prettyRef(t.ref)}</td>
              <td>
                {t.type === 'color' && <span className="dot" style={{ background: `var(--${t.name})` }} />}
                <span className="mono">{vals[t.name]}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
