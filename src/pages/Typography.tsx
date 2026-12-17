import { tokensOf } from '../lib/tokens';
import { Canvas, Section, TokenTable, useValues } from './parts';

const SAMPLE = 'Claim your welcome bonus — 100 free spins';

export function Typography() {
  const styles = [...tokensOf('heading'), ...tokensOf('text')];
  const vals = useValues(styles);
  const fam = useValues(tokensOf('fontFamily'));
  return (
    <>
      <h1>Типографіка</h1>
      <p className="lead">
        Заголовки йдуть через <code>fontFamily.heading</code> (стилі <code>heading/*</code>), текст через{' '}
        <code>fontFamily.default</code> (стилі <code>text/*</code>). Шрифт і вага заголовків залежать від бренду.
      </p>
      <div className="fonts">
        <div>
          <span className="muted">Текст</span>
          <b style={{ fontFamily: 'var(--font-family-default)' }}>{fam['font-family-default']}</b>
        </div>
        <div>
          <span className="muted">Заголовки</span>
          <b style={{ fontFamily: 'var(--font-family-heading)' }}>{fam['font-family-heading']}</b>
        </div>
      </div>
      <p className="note">
        Inter, Fira Sans і Open Sans підвантажуються з Google Fonts. Брендових шрифтів <b>MrBet</b> (MB) і <b>Xon_028</b> (XON) у
        репозиторіях немає, тому зараз замість них видно системний шрифт. Потрібні файли .woff2.
      </p>
      <Canvas className="canvas--pad">
        {styles.map((t) => (
          <div className="type-row" key={t.name}>
            <div className="type-row__meta">
              <code>{t.path}</code>
              <span className="muted mono">{vals[t.name]}</span>
            </div>
            <div style={{ font: `var(--${t.name})` }}>{SAMPLE}</div>
          </div>
        ))}
      </Canvas>
      <Section title="Примітиви">
        <TokenTable tokens={[...tokensOf('fontFamily'), ...tokensOf('fontWeight'), ...tokensOf('fontSize'), ...tokensOf('lineHeight')]} />
      </Section>
    </>
  );
}
